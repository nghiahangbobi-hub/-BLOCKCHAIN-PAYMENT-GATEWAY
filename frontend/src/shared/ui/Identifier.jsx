// The full identity remains available to assistive technology and on hover.
// Use only for presentation, never as an API key or authorization identity.
export default function Identifier({ value }) {
  return value ? <span title={value} aria-label={value}>{value.length > 24 ? `${value.slice(0, 10)}…${value.slice(-8)}` : value}</span> : 'Chưa có dữ liệu'
}
