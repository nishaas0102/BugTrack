import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  const stats = project.bugStats || { total: 0, open: 0, resolved: 0, closed: 0 };
  return (
    <Link to={`/projects/${project._id}`} className="project-card">
      <div className="project-card-top">
        <div className="project-icon">📦</div>
        <div className="project-card-title">
          <h3>{project.name}</h3>
          <span className="project-date">{new Date(project.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      <p className="project-desc">{project.description.slice(0, 120)}{project.description.length > 120 ? '...' : ''}</p>
      <div className="project-stats">
        <div className="p-stat"><span className="p-num total">{stats.total}</span><span className="p-label">Total</span></div>
        <div className="p-stat"><span className="p-num open">{stats.open}</span><span className="p-label">Open</span></div>
        <div className="p-stat"><span className="p-num resolved">{stats.resolved}</span><span className="p-label">Resolved</span></div>
        <div className="p-stat"><span className="p-num members">{project.members?.length || 0}</span><span className="p-label">Members</span></div>
      </div>
    </Link>
  );
}
