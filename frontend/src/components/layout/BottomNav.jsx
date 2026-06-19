const NAV_ITEMS = [
  { view: 'dashboard', icon: 'fa-gauge-high' },
  { view: 'devices', icon: 'fa-microchip' },
  { view: 'schedule', icon: 'fa-clock' },
  { view: 'chart', icon: 'fa-chart-line' },
  { view: 'stats', icon: 'fa-chart-pie' },
  { view: 'settings', icon: 'fa-user-gear' },
];

export default function BottomNav({ currentView, onViewChange }) {
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.view}
          className={`menu-item${currentView === item.view ? ' active' : ''}`}
          onClick={() => onViewChange(item.view)}
        >
          <i className={`fa-solid ${item.icon}`} />
        </button>
      ))}
    </nav>
  );
}
