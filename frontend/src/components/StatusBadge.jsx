const statusColors = {
  'Open': 'badge-open',
  'In Progress': 'badge-progress',
  'Resolved': 'badge-resolved',
  'Closed': 'badge-closed',
  'Reopened': 'badge-reopened',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${statusColors[status] || 'badge-open'}`}>{status}</span>;
}
