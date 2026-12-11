import { Card, Heading, Notice } from '../../../shared/ui/index.jsx'
import { usePayment } from '../../../app/providers/usePayment.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { matchesDeployment } from '../../transactions/model/recoveryContext.js'
import { InvoiceDocuments, MerchantProfileDocument, PaidInvoiceHistory } from '../components/DocumentViews.jsx'

export default function DocumentsPage({ route }) {
  const payment = usePayment()
  if (!matchesDeployment(manifest, route.hash)) return <Notice tone="error" title="Liên kết chứng từ không đúng mạng hoặc hợp đồng" />
  const wallet = payment.wallet?.address
  return <><Heading title={route.title} />
    {!payment.authenticated ? <Card className="stack"><p>Đăng nhập bằng ví sở hữu tài liệu để tiếp tục.</p><a href={`#/${route.role}/account`}>Mở tài khoản ví</a></Card>
      : route.page === 'profile' ? <MerchantProfileDocument key={wallet} wallet={wallet} withSession={payment.withDocumentSession} />
        : route.page === 'history' || !route.invoiceId ? <PaidInvoiceHistory key={wallet} readPrivate={payment.withDocumentSession} />
          : <InvoiceDocuments key={`${wallet}:${route.invoiceId}`} invoice={{ invoice_id: route.invoiceId, gateway_address: manifest.contracts.PaymentGateway.address }} readPrivate={payment.withDocumentSession} />}
  </>
}
