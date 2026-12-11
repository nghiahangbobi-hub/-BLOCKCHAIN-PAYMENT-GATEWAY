import { useState } from 'react'
import { invoiceRoute } from '../../../app/routes/routes.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Field } from '../../../shared/ui/index.jsx'
export default function InvoiceLookup({ route, payment }) {
  const [value, setValue] = useState(route.invoiceId)
  return <Card className="stack"><Field label={route.role === 'merchant' ? 'Invoice ID gốc' : 'Invoice ID từ Merchant'} value={value} disabled={payment.busy} onChange={event => { setValue(event.target.value); payment.clearInvoice() }} />
    <Button variant="neutral" disabled={payment.busy || !value} onClick={() => {
      if (value === route.invoiceId) void payment.readInvoice(value)
      else window.location.hash = invoiceRoute(route.role, manifest, value)
    }}>{route.role === 'merchant' ? 'Đọc lại hóa đơn' : 'Đọc lại hóa đơn / quote'}</Button>
  </Card>
}
