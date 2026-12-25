import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/dashboardService';
import StatCard from '../components/StatCard';
import BugCard from '../components/BugCard';
import Loader from '../components/Loader';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const STATUS_COLORS = {
  'Open': '#f59e0b',
  'In Progress': '#3b82f6',
  'Resolved': '#10b981',
  'Closed': '#6b7280',
  'Reopened': '#ef4444',
};

const PRIORITY_COLORS = {
  'Critical': '#dc2626',
  'High': '#ea580c',
  'Medium': '#d97706',
  'Low': '#16a34a',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Loader message="Loading dashboard..." />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return null;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Overview of your projects and bugs</p>
        </div>
        <Link to="/projects" className="btn btn-primary">View Projects</Link>
      </div>

      <div className="stats-grid">
        <StatCard icon="📁" label="Total Projects" value={stats.totalProjects} color="#6366f1" />
        <StatCard icon="🐛" label="Total Bugs" value={stats.totalBugs} color="#8b5cf6" />
        <StatCard icon="🔓" label="Open Bugs" value={stats.openBugs} color="#f59e0b" sub="Needs attention" />
        <StatCard icon="⚙️" label="In Progress" value={stats.inProgressBugs} color="#3b82f6" />
        <StatCard icon="✅" label="Resolved" value={stats.resolvedBugs} color="#10b981" />
        <StatCard icon="🔒" label="Closed" value={stats.closedBugs} color="#6b7280" />
        <StatCard icon="🔥" label="Critical Bugs" value={stats.criticalBugs} color="#dc2626" sub="High priority" />
        <StatCard icon="🎯" label="Assigned to Me" value={stats.myAssignedBugs} color="#0ea5e9" />
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <h3>Bug Status Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.statusDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {stats.statusDistribution.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Priority Breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stats.priorityDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={45}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {stats.priorityDistribution.map((entry) => (
                  <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="recent-section">
        <div className="section-header">
          <h3>Recent Bugs</h3>
          <Link to="/projects" className="btn-link">View all →</Link>
        </div>
        {stats.recentBugs.length === 0 ? (
          <div className="empty-inline">No bugs reported yet.</div>
        ) : (
          <div className="bug-list">
            {stats.recentBugs.map((bug) => (
              <BugCard key={bug._id} bug={bug} showProject />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
