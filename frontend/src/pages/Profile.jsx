import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p className="page-subtitle">Your account information</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-avatar-large">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <h2>{user?.name}</h2>
          <span className={`role-badge large role-${user?.role}`}>{user?.role}</span>
          <div className="profile-details">
            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{user?.email}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Role</span>
              <span className="detail-value" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Member since</span>
              <span className="detail-value">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="role-info-card">
        <h3>Your Role Permissions</h3>
        {user?.role === 'admin' && (
          <ul>
            <li>✅ Create, edit and delete projects</li>
            <li>✅ Add and remove project members</li>
            <li>✅ View all bugs across projects</li>
            <li>✅ Assign bugs to developers</li>
            <li>✅ Manage bug statuses and priorities</li>
            <li>✅ View project statistics</li>
          </ul>
        )}
        {user?.role === 'developer' && (
          <ul>
            <li>✅ View projects you belong to</li>
            <li>✅ View bugs assigned to you</li>
            <li>✅ Update bug status (In Progress, Resolved)</li>
            <li>✅ Add comments to bugs</li>
            <li>✅ Reopen bugs if not properly fixed</li>
          </ul>
        )}
        {user?.role === 'tester' && (
          <ul>
            <li>✅ View projects you belong to</li>
            <li>✅ Create bug reports</li>
            <li>✅ Verify resolved bugs</li>
            <li>✅ Close verified bugs</li>
            <li>✅ Reopen bugs if issues persist</li>
            <li>✅ Add comments to bugs</li>
          </ul>
        )}
      </div>
    </div>
  );
}
