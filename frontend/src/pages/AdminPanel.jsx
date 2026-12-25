import { useState, useEffect } from 'react';
import { getProjects, getAllUsers, deleteProject } from '../services/projectService';
import { getDashboardStats } from '../services/dashboardService';
import ProjectCard from '../components/ProjectCard';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';

export default function AdminPanel() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeTab, setActiveTab] = useState('projects');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, userRes, statsRes] = await Promise.all([
          getProjects(),
          getAllUsers(),
          getDashboardStats(),
        ]);
        setProjects(projRes.data);
        setUsers(userRes.data);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async () => {
    try {
      await deleteProject(deleteTarget._id);
      setProjects(projects.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Loader message="Loading admin panel..." />;

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Admin Panel</h1>
          <p className="page-subtitle">Manage projects and team members</p>
        </div>
      </div>

      {stats && (
        <div className="stats-grid compact">
          <div className="stat-card" style={{ '--accent': '#6366f1' }}>
            <div className="stat-icon">📁</div>
            <div className="stat-info"><span className="stat-label">Projects</span><span className="stat-value">{stats.totalProjects}</span></div>
          </div>
          <div className="stat-card" style={{ '--accent': '#8b5cf6' }}>
            <div className="stat-icon">🐛</div>
            <div className="stat-info"><span className="stat-label">Total Bugs</span><span className="stat-value">{stats.totalBugs}</span></div>
          </div>
          <div className="stat-card" style={{ '--accent': '#10b981' }}>
            <div className="stat-icon">👥</div>
            <div className="stat-info"><span className="stat-label">Team Members</span><span className="stat-value">{users.length}</span></div>
          </div>
        </div>
      )}

      <div className="admin-tabs">
        <button className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>
          Projects ({projects.length})
        </button>
        <button className={`tab-btn ${activeTab === 'members' ? 'active' : ''}`} onClick={() => setActiveTab('members')}>
          All Members ({users.length})
        </button>
      </div>

      {activeTab === 'projects' && (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project._id} className="admin-project-item">
              <ProjectCard project={project} />
              <button className="btn btn-danger btn-sm admin-delete-btn" onClick={() => setDeleteTarget(project)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'members' && (
        <div className="members-table-card">
          <table className="members-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="table-user">
                      <span className="member-avatar small">{u.name.charAt(0)}</span>
                      {u.name}
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Project"
        message={`Delete "${deleteTarget?.name}"? All its bugs and comments will be permanently removed.`}
      />
    </div>
  );
}
