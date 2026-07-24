export default function TaskStats({ stats, loading }) {
  if (loading || !stats) {
    return (
      <div className="stats-bar stats-loading">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="stat-card skeleton" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: 'Total', value: stats.total, tone: 'neutral' },
    { label: 'Open', value: stats.open, tone: 'open' },
    { label: 'In progress', value: stats.inProgress, tone: 'progress' },
    { label: 'Done', value: stats.done, tone: 'done' },
    { label: 'High priority', value: stats.highPriority, tone: 'high' },
  ];

  return (
    <div className="stats-bar">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card stat-${card.tone}`}>
          <span className="stat-value">{card.value}</span>
          <span className="stat-label">{card.label}</span>
        </div>
      ))}
    </div>
  );
}
