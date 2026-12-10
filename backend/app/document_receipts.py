"""Generate and recover canonical Receipts from committed payment evidence."""

import argparse
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP, localcontext
from io import BytesIO
from math import isfinite
import sys
from textwrap import wrap
from time import sleep

from dotenv import load_dotenv
import psycopg
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas

from .document_contracts import InvoiceIdentity, ReceiptDocument
from .document_crypto import DocumentEncryptionError, encrypt_document
from .document_ipfs import IPFSTimeout, IPFSUnavailable, PinataJSONClient
from .document_reads import load_invoice_document
from .document_store import DocumentCIDMapping, DocumentMappingConflict, DocumentStore


class ReceiptSourceUnavailable(ValueError):
    pass


@dataclass(frozen=True)
class ReceiptCompletion:
    receipt_id: int
    identity: InvoiceIdentity
    cid: str


def render_receipt(receipt: ReceiptDocument) -> bytes:
    rate = Decimal(receipt.r_snapshot_vnd_per_myusd)
    paid = Decimal(receipt.actual_paid_myusd)
    with localcontext() as context:
        context.prec = len(rate.as_tuple().digits) + len(paid.as_tuple().digits) + 2
        reference_vnd = (rate * paid).to_integral_value(rounding=ROUND_HALF_UP)

    rows = (
        ("Invoice ID", receipt.identity.invoice_id),
        ("Chain ID", str(receipt.identity.chain_id)),
        ("Gateway", receipt.identity.gateway_address),
        ("Merchant", receipt.merchant_address),
        ("Customer", receipt.customer_address),
        ("Original (MyUSD)", receipt.original_myusd),
        ("Discount (MyUSD)", receipt.discount_myusd),
        ("Paid (MyUSD)", receipt.actual_paid_myusd),
        ("Rate snapshot (VND/MyUSD)", format(rate, "f")),
        ("Paid (VND, reference)", str(reference_vnd)),
        ("Paid at", receipt.paid_at.isoformat()),
        ("Transaction Hash", receipt.transaction_hash),
    )

    output = BytesIO()
    pdf = Canvas(output, pagesize=A4)
    pdf.setTitle("Payment Receipt")
    lines = pdf.beginText(48, A4[1] - 55)
    lines.setFont("Courier", 10, leading=16)
    lines.textLine("Payment Receipt")
    lines.textLine()
    for label, value in rows:
        lines.textLine(f"{label}:")
        for line in wrap(value, width=77):
            if lines.getY() < 55:
                pdf.drawText(lines)
                pdf.showPage()
                lines = pdf.beginText(48, A4[1] - 55)
                lines.setFont("Courier", 10, leading=16)
            lines.textLine(line)
    pdf.drawText(lines)
    pdf.save()
    return output.getvalue()


class ReceiptService:
    def __init__(self, store, ipfs):
        self.store = store
        self.ipfs = ipfs

    @staticmethod
    def _key(identity):
        return identity.chain_id, identity.gateway_address, identity.invoice_id

    def lookup(self, identity: InvoiceIdentity) -> ReceiptCompletion | None:
        mapping = self.store.get_invoice_mapping(*self._key(identity), "receipt")
        if mapping is None:
            return None
        return ReceiptCompletion(mapping[0], identity, mapping[4])

    def complete(self, identity: InvoiceIdentity) -> ReceiptCompletion:
        key = self._key(identity)
        with self.store.lock_receipt(*key):
            completed = self.lookup(identity)
            if completed is not None:
                return completed
            payment = self.store.get_receipt_payment(*key)
            invoice_mapping = self.store.get_invoice_mapping(*key, "invoice")
            if payment is None or invoice_mapping is None:
                raise ReceiptSourceUnavailable("Verified payment and Invoice snapshot are required.")

            tx_hash, history, original, discount, paid = payment
            if any(amount is None for amount in (original, discount, paid)):
                raise ReceiptSourceUnavailable("Verified payment amounts are incomplete.")
            invoice = load_invoice_document(self.ipfs, invoice_mapping[4], identity)
            receipt = ReceiptDocument(
                identity=identity, transaction_hash=tx_hash,
                merchant_address=(history or {}).get("merchant"),
                customer_address=(history or {}).get("customer"),
                paid_at=(history or {}).get("paid_at"),
                original_myusd=format(original, ".2f"), discount_myusd=format(discount, ".2f"),
                actual_paid_myusd=format(paid, ".2f"),
                r_snapshot_vnd_per_myusd=invoice.r_snapshot_vnd_per_myusd,
            )
            if (
                invoice.merchant_address != receipt.merchant_address
                or invoice_mapping[1] != receipt.merchant_address
                or invoice.total_myusd != receipt.original_myusd
            ):
                raise ReceiptSourceUnavailable("Invoice snapshot does not match the verified payment.")

            context = {"document_type": "receipt", **identity.model_dump()}
            envelope = encrypt_document(render_receipt(receipt), context)
            cid = self.ipfs.pin_json(envelope.model_dump(mode="json"))
            receipt_id = self.store.record_mapping(DocumentCIDMapping(
                document_type="receipt", chain_id=identity.chain_id,
                gateway_address=identity.gateway_address, invoice_id=identity.invoice_id,
                merchant_address=receipt.merchant_address, customer_address=receipt.customer_address,
                source_tx_hash=receipt.transaction_hash, cid=cid,
            ))
            return ReceiptCompletion(receipt_id, identity, cid)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--once", action="store_true", help="Process the current backlog and exit")
    parser.add_argument("--interval", type=float, default=10, help="Seconds between scans")
    args = parser.parse_args()
    if not isfinite(args.interval) or args.interval <= 0:
        parser.error("Expected a positive interval.")

    load_dotenv()
    try:
        store = DocumentStore.from_config()
        service = ReceiptService(store, PinataJSONClient.from_config())
    except ValueError as error:
        parser.exit(1, f"Receipt worker configuration is unavailable ({type(error).__name__}).\n")

    while True:
        failed = False
        try:
            for chain_id, gateway, invoice_id in store.pending_receipt_identities():
                try:
                    service.complete(InvoiceIdentity(
                        chain_id=chain_id, gateway_address=gateway, invoice_id=invoice_id,
                    ))
                except (ValueError, DocumentEncryptionError, DocumentMappingConflict,
                        IPFSTimeout, IPFSUnavailable, psycopg.Error) as error:
                    print(f"Receipt remains pending ({type(error).__name__}).", file=sys.stderr)
                    failed = True
        except psycopg.Error as error:
            print(f"Receipt backlog is unavailable ({type(error).__name__}).", file=sys.stderr)
            failed = True
        if args.once:
            return int(failed)
        sleep(args.interval)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        pass
