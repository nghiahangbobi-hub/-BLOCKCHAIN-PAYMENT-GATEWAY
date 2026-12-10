"""Render a one-page receipt using only verified payment and invoice snapshot data."""

from io import BytesIO

from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen.canvas import Canvas


def render_receipt(receipt_id, identity, payment):
    output = BytesIO()
    pdf = Canvas(output, pagesize=A4, pageCompression=1)
    pdf.setTitle('GameVault Payment Receipt')
    pdf.setAuthor('GameVault')
    width, height = A4
    left = 44
    content = width - 2 * left
    ink = HexColor('#17243a')
    muted = HexColor('#4c5a6e')
    line = HexColor('#dde4ef')
    accent = HexColor('#125747')

    def text(value, x, y, *, font='Helvetica', size=11, color=ink, max_width=None, right=False):
        if max_width is not None:
            size *= min(1, max_width / stringWidth(value, font, size))
        pdf.setFillColor(color)
        pdf.setFont(font, size)
        draw = pdf.drawRightString if right else pdf.drawString
        draw(x, y, value)

    pdf.setFillColor(ink)
    pdf.roundRect(left, height - 150, content, 104, 10, stroke=0, fill=1)
    text('GAMEVAULT', left + 20, height - 73, color=HexColor('#bad4e9'), font='Helvetica-Bold', size=10)
    text('Payment receipt', left + 20, height - 109, font='Helvetica-Bold', color=white, size=28)
    text(str(receipt_id), left + 20, height - 130, font='Courier', color=HexColor('#dce8f5'), size=10)

    text('PAYMENT DETAILS', left, height - 186, font='Helvetica-Bold', color=muted, size=10)
    pdf.setStrokeColor(line)
    pdf.line(left, height - 197, width - left, height - 197)
    for index, (label, value) in enumerate((
        ('Invoice ID', identity.invoice_id),
        ('Chain ID', str(identity.chain_id)),
        ('Gateway contract', identity.gateway),
        ('Merchant wallet', payment['merchant']),
        ('Customer wallet', payment['customer']),
        ('Transaction hash', payment['tx_hash']),
        ('Verified payment time (UTC)', payment['paid_at']),
    )):
        y = height - 220 - index * 37
        text(label, left, y, font='Helvetica-Bold', color=muted, size=9)
        text(value, left, y - 16, font='Courier', size=10.5, max_width=content)

    text('AMOUNTS', left, height - 493, font='Helvetica-Bold', color=muted, size=10)
    pdf.line(left, height - 504, width - left, height - 504)
    for index, (label, value) in enumerate((
        ('Original amount', f"{payment['original']} MyUSD"),
        ('Discount', f"{payment['discount']} MyUSD"),
    )):
        y = height - 528 - index * 25
        text(label, left, y)
        text(value, width - left, y, font='Courier', max_width=content - 135, right=True)
    pdf.setFillColor(HexColor('#e8f4ef'))
    pdf.roundRect(left, height - 618, content, 47, 7, stroke=0, fill=1)
    text('Amount paid', left + 14, height - 598, font='Helvetica-Bold', color=accent)
    text(f"{payment['paid']} MyUSD", width - left - 14, height - 598, font='Courier-Bold',
         size=15, color=accent, max_width=content - 150, right=True)
    text('Reference amount', left, height - 646, color=muted, size=10)
    text(f"{payment['reference_vnd']} VND", width - left, height - 646, font='Courier',
         size=11, max_width=content - 130, right=True)
    text(f"Invoice exchange rate: {payment['rate']} VND per MyUSD", left, height - 665, color=muted, size=9)
    pdf.line(left, 70, width - left, 70)
    text('GameVault', left, 53, font='Helvetica-Bold', color=muted, size=9)
    pdf.showPage()
    pdf.save()
    return output.getvalue()
