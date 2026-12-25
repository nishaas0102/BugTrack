const priorityColors = {
  'Critical': 'prio-critical',
  'High': 'prio-high',
  'Medium': 'prio-medium',
  'Low': 'prio-low',
};

export default function PriorityBadge({ priority }) {
  return <span className={`badge ${priorityColors[priority] || 'prio-medium'}`}>{priority}</span>;
}
