import artwork from '../../assets/merchant/tft-royal-pengu.png'
import qr from '../../assets/merchant/qr-demo.svg'

// View-model fixture only. Not a deployment manifest, API contract or chain data.
export const merchantMock = Object.freeze({
  product: Object.freeze({ code: 'TFT-01', name: 'Cánh cụt hoàng gia', game: 'TFT',
    quantity: '1', unitPrice: '29.00', artwork }),
  invoice: Object.freeze({ id: '1', displayId: 'invoice-01-DEMO', orderId: 'order-01-DEMO',
    original: '29.00', actualPaid: '29.00', discount: '0.00', transactionHash: null,
    confirmedAt: null, paymentLink: 'gamevault-demo://sepolia/gateway-01/invoice/1', qr }),
  context: Object.freeze({ network: 'Sepolia', gateway: 'Gateway 01',
    merchant: 'Ví Merchant mẫu 0x…M001', customer: 'Ví Customer mẫu 0x…C001' }),
  profile: Object.freeze({ name: 'GameVault Demo', policy: 'Nội dung chính sách minh họa.' }),
})

export const newDraft = () => ({ orderId: merchantMock.invoice.orderId,
  items: [{ id: 'item-1', name: merchantMock.product.name,
    quantity: merchantMock.product.quantity, unitPrice: merchantMock.product.unitPrice }] })
