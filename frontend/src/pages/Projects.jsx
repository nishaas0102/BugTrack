import { useState, useEffect } from 'react';
import { getProjects, createProject, getAllUsers } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', githubUrl: '', members: [] });
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
    if (user?.role === 'admin') fetchUsers();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.description.trim()) {
      setFormError('Project name and description are required');
      return;
    }
    setCreating(true);
    try {
      await createProject(form);
      setShowModal(false);
      setForm({ name: '', description: '', githubUrl: '', members: [] });
      fetchProjects();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const toggleMember = (userId) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(userId)
        ? prev.members.filter((id) => id !== userId)
        : [...prev.members, userId],
    }));
  };

  if (loading) return <Loader message="Loading projects..." />;

  return (
    <div className="projects-page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Project
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {projects.length === 0 ? (
        <EmptyState
          icon="📁"
          title="No projects yet"
          message={user?.role === 'admin' ? 'Create your first project to get started.' : 'You are not a member of any projects yet.'}
          action={user?.role === 'admin' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Project</button>
          )}
        />
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Project" wide>
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleCreate} className="form-grid">
          <div className="form-group">
            <label>Project Name *</label>
            <input
              type="text"
              placeholder="E-Commerce Website"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>GitHub Repository URL (optional)</label>
            <input
              type="url"
              placeholder="https://github.com/example/project"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
          </div>
          <div className="form-group full-width">
            <label>Description *</label>
            <textarea
              rows="3"
              placeholder="What is this project about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="form-group full-width">
            <label>Team Members</label>
            <div className="member-picker">
              {users.map((u) => (
                <button
                  key={u._id}
                  type="button"
                  className={`member-chip ${form.members.includes(u._id) ? 'selected' : ''}`}
                  onClick={() => toggleMember(u._id)}
                >
                  <span className="chip-avatar">{u.name.charAt(0)}</span>
                  {u.name}
                  <span className={`chip-role role-${u.role}`}>{u.role}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="modal-actions full-width">
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
