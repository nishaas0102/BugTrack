import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

export default function BugCard({ bug, showProject = false }) {
  return (
    <Link to={`/bugs/${bug._id}`} className="bug-card">
      <div className="bug-card-header">
        <span className="bug-id">#{bug._id.slice(-6).toUpperCase()}</span>
        <div className="bug-badges">
          <PriorityBadge priority={bug.priority} />
          <StatusBadge status={bug.status} />
        </div>
      </div>
      <h3 className="bug-title">{bug.title}</h3>
      <p className="bug-desc">{bug.description.slice(0, 100)}{bug.description.length > 100 ? '...' : ''}</p>
      <div className="bug-meta">
        {showProject && bug.project && <span className="bug-project">📁 {bug.project.name}</span>}
        <span>👤 {bug.createdBy?.name}</span>
        <span>🎯 {bug.assignedTo?.name || 'Unassigned'}</span>
        <span>🕐 {new Date(bug.createdAt).toLocaleDateString()}</span>
      </div>
    </Link>
  );
}
