import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBug, updateBug, deleteBug } from '../services/bugService';
import { getComments, addComment } from '../services/commentService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import Loader from '../components/Loader';
import ConfirmDialog from '../components/ConfirmDialog';

const STATUS_FLOW = {
  developer: ['Open', 'In Progress', 'Resolved', 'Reopened'],
  tester: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
  admin: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
};

export default function BugDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bug, setBug] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetchBug();
    fetchComments();
  }, [id]);

  const fetchBug = async () => {
    try {
      const { data } = await getBug(id);
      setBug(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bug');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const { data } = await getComments(id);
      setComments(data);
    } catch (err) {
      console.error('Failed to load comments');
    }
  };

  const handleStatusChange = async (newStatus) => {
    setActionError('');
    setActionLoading(true);
    try {
      const { data } = await updateBug(id, { status: newStatus });
      setBug(data);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Status update failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePriorityChange = async (newPriority) => {
    setActionError('');
    setActionLoading(true);
    try {
      const { data } = await updateBug(id, { priority: newPriority });
      setBug(data);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Priority update failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const { data } = await addComment(id, commentText);
      setComments([...comments, data]);
      setCommentText('');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteBug(id);
      navigate(`/projects/${bug.project._id}`);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Delete failed');
      setShowDeleteDialog(false);
    }
  };

  if (loading) return <Loader message="Loading bug details..." />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!bug) return null;

  const allowedStatuses = STATUS_FLOW[user?.role] || [];
  const isAdmin = user?.role === 'admin';

  return (
    <div className="bug-details-page">
      <div className="breadcrumb">
        <Link to="/projects">Projects</Link>
        <span> / </span>
        <Link to={`/projects/${bug.project?._id}`}>{bug.project?.name}</Link>
        <span> / </span>
        <span>Bug #{bug._id.slice(-6).toUpperCase()}</span>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      <div className="bug-details-grid">
        <div className="bug-main-card">
          <div className="bug-main-header">
            <div className="bug-badges-large">
              <PriorityBadge priority={bug.priority} />
              <StatusBadge status={bug.status} />
            </div>
            <span className="bug-id-large">#{bug._id.slice(-6).toUpperCase()}</span>
          </div>
          <h1 className="bug-main-title">{bug.title}</h1>
          <p className="bug-main-description">{bug.description}</p>

          <div className="bug-timeline">
            <div className="timeline-item">
              <span className="timeline-label">Created</span>
              <span className="timeline-value">{new Date(bug.createdAt).toLocaleString()}</span>
            </div>
            <div className="timeline-item">
              <span className="timeline-label">Last Updated</span>
              <span className="timeline-value">{new Date(bug.updatedAt).toLocaleString()}</span>
            </div>
          </div>

          {/* Status Actions */}
          <div className="bug-actions-section">
            <h4>Update Status</h4>
            <div className="status-actions">
              {allowedStatuses.map((status) => (
                <button
                  key={status}
                  className={`status-btn ${bug.status === status ? 'current' : ''}`}
                  onClick={() => handleStatusChange(status)}
                  disabled={actionLoading || bug.status === status}
                >
                  {status}
                </button>
              ))}
            </div>
            <p className="status-hint">
              {user?.role === 'developer' && 'Developers can move bugs to In Progress, Resolved, or Reopened.'}
              {user?.role === 'tester' && 'Testers can verify resolved bugs, close them, or reopen if not fixed.'}
              {isAdmin && 'Admins can perform any status transition.'}
            </p>
          </div>

          {/* Priority Change */}
          <div className="bug-actions-section">
            <h4>Change Priority</h4>
            <div className="status-actions">
              {['Critical', 'High', 'Medium', 'Low'].map((p) => (
                <button
                  key={p}
                  className={`status-btn priority-${p.toLowerCase()} ${bug.priority === p ? 'current' : ''}`}
                  onClick={() => handlePriorityChange(p)}
                  disabled={actionLoading || bug.priority === p}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {isAdmin && (
            <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteDialog(true)}>
              Delete Bug
            </button>
          )}
        </div>

        <div className="bug-side-card">
          <h4>Details</h4>
          <div className="detail-rows">
            <div className="detail-row">
              <span className="detail-label">Project</span>
              <Link to={`/projects/${bug.project?._id}`} className="detail-value link">
                {bug.project?.name}
              </Link>
            </div>
            <div className="detail-row">
              <span className="detail-label">Reported by</span>
              <span className="detail-value">{bug.createdBy?.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Assigned to</span>
              <span className="detail-value">
                {bug.assignedTo ? (
                  <span className="assignee-tag">
                    <span className="member-avatar small">{bug.assignedTo.name.charAt(0)}</span>
                    {bug.assignedTo.name}
                  </span>
                ) : (
                  <span className="unassigned">Unassigned</span>
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Priority</span>
              <span className="detail-value"><PriorityBadge priority={bug.priority} /></span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="detail-value"><StatusBadge status={bug.status} /></span>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="comments-section">
        <h3>Comments ({comments.length})</h3>

        <form onSubmit={handleAddComment} className="comment-form">
          <div className="comment-input-row">
            <div className="user-avatar small">{user?.name?.charAt(0)}</div>
            <textarea
              rows="2"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>
          <div className="comment-form-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={commentLoading || !commentText.trim()}>
              {commentLoading ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>

        <div className="comments-list">
          {comments.length === 0 ? (
            <p className="text-muted">No comments yet. Be the first to comment.</p>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="comment">
                <div className="user-avatar small">{comment.user?.name?.charAt(0)}</div>
                <div className="comment-body">
                  <div className="comment-header">
                    <span className="comment-author">{comment.user?.name}</span>
                    <span className={`role-badge role-${comment.user?.role}`}>{comment.user?.role}</span>
                    <span className="comment-time">{new Date(comment.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="comment-message">{comment.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Bug"
        message={`Are you sure you want to delete "${bug.title}"? All comments will also be deleted.`}
      />
    </div>
  );
}
