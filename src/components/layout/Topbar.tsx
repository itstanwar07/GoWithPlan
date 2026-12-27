import type { FC } from 'react';
import { Menu, Sun, Moon, Bell, BellOff, AlertTriangle, LogOut } from 'lucide-react';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { useClock } from '../../hooks/useClock';

const PAGE_TITLES: Record<string, string> = {
  'overview':   'Overview',
  'my-day':     'My Day',
  'my-week':    'My Week',
  'study':      'Study Planner',
  'attendance': 'Daily Attendance',
  'habits':     'Habit Tracker',
  'calendar':   'Interactive Calendar',
  'analytics':  'Analytics & Reports',
  'notes':      'Notes & Knowledge',
  'settings':   'Settings & Preferences',
};

interface TopbarProps {
  onMenuClick?: () => void;
  onSignOut: () => void;
}

const Topbar: FC<TopbarProps> = ({ onMenuClick, onSignOut }) => {
  const { theme, toggleTheme } = useTheme();
  const { time, shortDate } = useClock();
  const activePage = useStore(s => s.activePage);
  const setActivePage = useStore(s => s.setActivePage);
  const notificationsEnabled = useStore(s => s.settings.notifications.enabled);
  const updateSettings = useStore(s => s.updateSettings);
  const notifications = useStore(s => s.settings.notifications);
  const missedCount = useStore(s => s.getMissedTasks()).length;

  return (
    <header style={{
      height: 60,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      background: 'var(--glass-bg)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      borderBottom: '1px solid transparent',
    }}>
      {/* Left: mobile menu + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          className="btn btn-icon btn-ghost"
          onClick={onMenuClick}
          style={{ display: 'none' }}
          id="mobile-menu-btn"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <style>{`
          @media (max-width: 768px) {
            #mobile-menu-btn { display: flex !important; }
          }
          @media (max-width: 480px) {
            #topbar-clock { display: none !important; }
          }
        `}</style>

        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
          {PAGE_TITLES[activePage] || 'GoWithPlan'}
        </span>

        {missedCount > 0 && (
          <button
            className="badge badge-danger"
            style={{ cursor: 'pointer', border: 'none', transition: 'transform 0.15s ease', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => setActivePage('my-day')}
            title="Review missed tasks from yesterday"
          >
            <AlertTriangle size={12} />
            {missedCount} overdue
          </button>
        )}
      </div>

      {/* Right: clock + actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div id="topbar-clock" style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '4px 10px', fontSize: 12, color: 'var(--text-secondary)'
        }}>
          <span>{shortDate}</span>
          <span style={{ opacity: 0.4 }}>•</span>
          <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {time}
          </span>
        </div>

        <button
          className="btn btn-icon btn-ghost"
          onClick={() => updateSettings({ notifications: { ...notifications, enabled: !notificationsEnabled } })}
          title={notificationsEnabled ? 'Notifications active (Click to disable)' : 'Notifications disabled (Click to enable)'}
          style={{ color: notificationsEnabled ? 'var(--primary)' : 'var(--text-tertiary)' }}
        >
          {notificationsEnabled ? <Bell size={18} /> : <BellOff size={18} />}
        </button>

        <button
          className="btn btn-icon btn-ghost"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button
          className="btn btn-icon btn-ghost"
          onClick={onSignOut}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
