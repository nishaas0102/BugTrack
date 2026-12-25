import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getProject, updateProject, deleteProject, addMember, removeMember, getAllUsers
} from '../services/projectService';
import { getProjectBugs, createBug } from '../services/bugService';
import { useAuth } from '../context/AuthContext';
import BugCard from '../components/BugCard';
import BugFilters from '../components/BugFilters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', assignedTo: '' });

  const [showEditModal, setShowEditModal] = useState(false);
  const [showBugModal, setShowBugModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', githubUrl: '' });
  const [bugForm, setBugForm] = useState({ title: '', description: '', priority: 'Medium', assignedTo: '' });
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = user?.role === 'admin';
  const developers = (project?.members || []).filter((m) => m.role === 'developer');

  useEffect(() => {
    fetchProject();
    if (isAdmin) fetchUsers();
  }, [id]);

  useEffect(() => {
    if (project) fetchBugs();
  }, [filters, project]);

  const fetchProject = async () => {
    try {
      const { data } = await getProject(id);
      setProject(data);
      setEditForm({ name: data.name, description: data.description, githubUrl: data.githubUrl || '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const fetchBugs = async () => {
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.assignedTo) params.assignedTo = filters.assignedTo;
      const { data } = await getProjectBugs(id, params);
      setBugs(data);
    } catch (err) {
      console.error('Failed to load bugs');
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

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!editForm.name.trim() || !editForm.description.trim()) {
      setModalError('Name and description are required');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await updateProject(id, editForm);
      setProject(data);
      setShowEditModal(false);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async () => {
    try {
      await deleteProject(id);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
      setShowDeleteDialog(false);
    }
  };

  const handleCreateBug = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!bugForm.title.trim() || !bugForm.description.trim()) {
      setModalError('Title and description are required');
      return;
    }
    setSubmitting(true);
    try {
      await createBug(id, bugForm);
      setShowBugModal(false);
      setBugForm({ title: '', description: '', priority: 'Medium', assignedTo: '' });
      fetchBugs();
      fetchProject();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to create bug');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMember = async (userId) => {
    try {
      const { data } = await addMember(id, userId);
      setProject(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const { data } = await removeMember(id, userId);
      setProject(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const nonMembers = users.filter((u) => !project?.members?.some((m) => m._id === u._id));

  if (loading) return <Loader message="Loading project..." />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!project) return null;

  return (
    <div className="project-details-page">
      <div className="breadcrumb">
        <Link to="/projects">Projects</Link>
        <span> / </span>
        <span>{project.name}</span>
      </div>

      <div className="project-hero">
        <div className="project-hero-info">
          <div className="project-hero-icon">📦</div>
          <div>
            <h1>{project.name}</h1>
            <p className="project-hero-desc">{project.description}</p>
            <div className="project-hero-meta">
              <span>👤 Created by {project.createdBy?.name}</span>
              <span>📅 {new Date(project.createdAt).toLocaleDateString()}</span>
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="github-link">
                  🔗 View Repository
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="project-hero-actions">
          {(isAdmin || user?.role === 'tester') && (
            <button className="btn btn-primary" onClick={() => setShowBugModal(true)}>+ Create Bug</button>
          )}
          {isAdmin && (
            <>
              <button className="btn btn-secondary" onClick={() => setShowEditModal(true)}>Edit</button>
              <button className="btn btn-danger" onClick={() => setShowDeleteDialog(true)}>Delete</button>
            </>
          )}
        </div>
      </div>

      <div className="project-members-bar">
        <div className="members-list">
          <span className="members-label">Members ({project.members?.length || 0}):</span>
          {project.members?.map((member) => (
            <div key={member._id} className="member-tag">
              <span className="member-avatar">{member.name.charAt(0)}</span>
              <span>{member.name}</span>
              <span className={`role-badge role-${member.role}`}>{member.role}</span>
              {isAdmin && member._id !== project.createdBy?._id && (
                <button className="member-remove" onClick={() => handleRemoveMember(member._id)} title="Remove">×</button>
              )}
            </div>
          ))}
        </div>
        {isAdmin && nonMembers.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={() => setShowMemberModal(true)}>
            + Add Member
          </button>
        )}
      </div>

      <div className="bugs-section">
        <div className="section-header">
          <h3>Bugs ({bugs.length})</h3>
        </div>
        <BugFilters filters={filters} onChange={setFilters} developers={developers} />

        {bugs.length === 0 ? (
          <EmptyState
            icon="🐛"
            title="No bugs found"
            message={
              filters.search || filters.status || filters.priority || filters.assignedTo
                ? 'No bugs match your current filters.'
                : 'No bugs reported for this project yet.'
            }
          />
        ) : (
          <div className="bug-list">
            {bugs.map((bug) => (
              <BugCard key={bug._id} bug={bug} />
            ))}
          </div>
        )}
      </div>

      {/* Edit Project Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Project">
        {modalError && <div className="alert alert-error">{modalError}</div>}
        <form onSubmit={handleUpdateProject}>
          <div className="form-group">
            <label>Project Name *</label>
            <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>GitHub URL</label>
            <input type="url" value={editForm.githubUrl} onChange={(e) => setEditForm({ ...editForm, githubUrl: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea rows="3" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>Save Changes</button>
          </div>
        </form>
      </Modal>

      {/* Create Bug Modal */}
      <Modal isOpen={showBugModal} onClose={() => setShowBugModal(false)} title="Report New Bug" wide>
        {modalError && <div className="alert alert-error">{modalError}</div>}
        <form onSubmit={handleCreateBug} className="form-grid">
          <div className="form-group full-width">
            <label>Bug Title *</label>
            <input
              type="text"
              placeholder="Short summary of the issue"
              value={bugForm.title}
              onChange={(e) => setBugForm({ ...bugForm, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Priority *</label>
            <select value={bugForm.priority} onChange={(e) => setBugForm({ ...bugForm, priority: e.target.value })}>
              <option value="Critical">🔴 Critical</option>
              <option value="High">🟠 High</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Low">🟢 Low</option>
            </select>
          </div>
          <div className="form-group">
            <label>Assign to Developer</label>
            <select value={bugForm.assignedTo} onChange={(e) => setBugForm({ ...bugForm, assignedTo: e.target.value })}>
              <option value="">Unassigned</option>
              {developers.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group full-width">
            <label>Description *</label>
            <textarea
              rows="4"
              placeholder="Describe the bug in detail - steps to reproduce, expected vs actual behavior..."
              value={bugForm.description}
              onChange={(e) => setBugForm({ ...bugForm, description: e.target.value })}
            />
          </div>
          <div className="modal-actions full-width">
            <button type="button" className="btn btn-secondary" onClick={() => setShowBugModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Bug'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add Team Member">
        {nonMembers.length === 0 ? (
          <p className="text-muted">All users are already members of this project.</p>
        ) : (
          <div className="member-picker vertical">
            {nonMembers.map((u) => (
              <button key={u._id} className="member-chip" onClick={() => { handleAddMember(u._id); setShowMemberModal(false); }}>
                <span className="chip-avatar">{u.name.charAt(0)}</span>
                {u.name}
                <span className="chip-email">{u.email}</span>
                <span className={`chip-role role-${u.role}`}>{u.role}</span>
              </button>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}"? All bugs and comments in this project will be permanently deleted. This action cannot be undone.`}
      />
    </div>
  );
}
