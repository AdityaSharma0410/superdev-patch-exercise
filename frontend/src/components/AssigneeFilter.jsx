export default function AssigneeFilter({ value, onChange, assignees }) {
  return (
    <select
      className="filter-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by assignee"
    >
      <option value="">All assignees</option>
      {assignees.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
