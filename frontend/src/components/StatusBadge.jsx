export default function StatusBadge({ status }) {
  const style = { Submitted: 'badge-blue', 'In Review': 'badge-amber', 'In Progress': 'badge-purple', Resolved: 'badge-green', Rejected: 'badge-red' }[status] || 'badge-blue';
  return <span className={`status-badge ${style}`}><i />{status}</span>;
}
