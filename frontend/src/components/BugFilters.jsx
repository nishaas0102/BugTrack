export default function BugFilters({ filters, onChange, developers = [] }) {
  return (
    <div className="filters-bar">
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search bugs by title..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </div>
      <select value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })}>
        <option value="">All Statuses</option>
        <option value="Open">Open</option>
        <option value="In Progress">In Progress</option>
        <option value="Resolved">Resolved</option>
        <option value="Closed">Closed</option>
        <option value="Reopened">Reopened</option>
      </select>
      <select value={filters.priority} onChange={(e) => onChange({ ...filters, priority: e.target.value })}>
        <option value="">All Priorities</option>
        <option value="Critical">Critical</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <select value={filters.assignedTo} onChange={(e) => onChange({ ...filters, assignedTo: e.target.value })}>
        <option value="">All Developers</option>
        {developers.map((d) => (
          <option key={d._id} value={d._id}>{d.name}</option>
        ))}
      </select>
      {(filters.search || filters.status || filters.priority || filters.assignedTo) && (
        <button className="btn btn-secondary btn-sm" onClick={() => onChange({ search: '', status: '', priority: '', assignedTo: '' })}>
          Clear
        </button>
      )}
    </div>
  );
}
