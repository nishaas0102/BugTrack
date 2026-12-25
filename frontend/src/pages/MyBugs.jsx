import { useState, useEffect } from 'react';
import { getMyBugs } from '../services/bugService';
import BugCard from '../components/BugCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function MyBugs() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyBugs = async () => {
      try {
        const { data } = await getMyBugs();
        setBugs(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your bugs');
      } finally {
        setLoading(false);
      }
    };
    fetchMyBugs();
  }, []);

  if (loading) return <Loader message="Loading your bugs..." />;

  const openBugs = bugs.filter((b) => ['Open', 'Reopened', 'In Progress'].includes(b.status));
  const resolvedBugs = bugs.filter((b) => ['Resolved', 'Closed'].includes(b.status));

  return (
    <div className="my-bugs-page">
      <div className="page-header">
        <div>
          <h1>My Bugs</h1>
          <p className="page-subtitle">Bugs assigned to you</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bugs.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="No bugs assigned"
          message="You don't have any bugs assigned to you yet."
        />
      ) : (
        <>
          <div className="my-bugs-summary">
            <div className="summary-chip active">🔥 {openBugs.length} Active</div>
            <div className="summary-chip done">✅ {resolvedBugs.length} Resolved/Closed</div>
            <div className="summary-chip total">📊 {bugs.length} Total</div>
          </div>

          <h3 className="section-title">Active Bugs</h3>
          {openBugs.length === 0 ? (
            <p className="text-muted">No active bugs. Great job! 🎉</p>
          ) : (
            <div className="bug-list">
              {openBugs.map((bug) => (
                <BugCard key={bug._id} bug={bug} showProject />
              ))}
            </div>
          )}

          {resolvedBugs.length > 0 && (
            <>
              <h3 className="section-title" style={{ marginTop: '2rem' }}>Resolved & Closed</h3>
              <div className="bug-list">
                {resolvedBugs.map((bug) => (
                  <BugCard key={bug._id} bug={bug} showProject />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
