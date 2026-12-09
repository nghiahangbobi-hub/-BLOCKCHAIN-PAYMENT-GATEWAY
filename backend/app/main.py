from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from requests.exceptions import RequestException, Timeout
from web3.exceptions import Web3Exception

from .gateway import PaymentConfigurationError
from .invoice_read import InvalidInvoiceData, InvalidInvoiceId, InvoiceNotFound, InvoiceReader
from .payment_verification import NoMatchingPayment, PaymentVerifier
from .transaction_runtime import mount_transactions


load_dotenv()
app = FastAPI(title='Blockchain Payment Gateway API')

# Fail closed until EPIC-04 configures app.state.wallet_auth(Request)->Principal.
mount_transactions(app)


@app.get('/health')
def health():
    return {'status': 'ok'}


def payment_verifier():
    try:
        return PaymentVerifier.from_config()
    except (PaymentConfigurationError, Web3Exception) as error:
        raise HTTPException(503, 'Payment verification is not configured') from error


@app.get('/payments/verify')
def verify_payment(
    invoice_id: Annotated[str, Query(min_length=1)],
    tx_hash: Annotated[str, Query(pattern=r'^0x[0-9a-fA-F]{64}$')],
    verifier: Annotated[PaymentVerifier, Depends(payment_verifier)],
):
    try:
        return verifier.verify(tx_hash, invoice_id)
    except NoMatchingPayment as error:
        raise HTTPException(422, str(error)) from error
    except Timeout as error:
        raise HTTPException(504, 'Blockchain RPC timed out') from error
    except (PaymentConfigurationError, RequestException, Web3Exception) as error:
        raise HTTPException(503, 'Blockchain RPC or payment verification is unavailable') from error


def invoice_reader():
    try:
        return InvoiceReader.from_config()
    except PaymentConfigurationError as error:
        raise HTTPException(503, 'Invoice lookup is not configured') from error


@app.get('/invoices')
def get_invoice(
    invoice_id: Annotated[str, Query(min_length=1)],
    reader: Annotated[InvoiceReader, Depends(invoice_reader)],
):
    try:
        return reader.read(invoice_id)
    except InvalidInvoiceId as error:
        raise HTTPException(422, str(error)) from error
    except InvoiceNotFound as error:
        raise HTTPException(404, str(error)) from error
    except Timeout as error:
        raise HTTPException(504, 'Blockchain RPC timed out') from error
    except (InvalidInvoiceData, PaymentConfigurationError, RequestException, Web3Exception) as error:
        raise HTTPException(503, 'Blockchain RPC or invoice lookup is unavailable') from error
