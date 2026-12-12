import { Card } from './index.jsx'

const icons = { error: '!', warning: '!', pending: '…', success: '✓', empty: '–' }

// Full-page states and inline feedback share the same heading and live region.
export default function StatusPanel({ tone = 'error', label, title, children, actions, inline = false, className = '' }) {
  const Container = inline ? 'div' : Card
  return <Container className={`status-panel status-panel--${tone} ${inline ? 'status-panel--inline' : 'customer-document-state'} ${className}`}>
    <div className="status-panel-copy" role={tone === 'error' ? 'alert' : 'status'}>
      <span className="customer-tag"><span aria-hidden="true">{icons[tone]}</span> {label}</span>
      <h2>{title}</h2>
      {children && <p className="state-body">{children}</p>}
    </div>
    {actions && <div className="actions">{actions}</div>}
  </Container>
}
