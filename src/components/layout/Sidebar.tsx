import type { FC } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Calendar, Sun, BookOpen, ClipboardCheck,
  BarChart2, FileText, Settings, PanelLeftClose,
  Flame, Zap, CalendarDays, Target
} from 'lucide-react';
import { useStore } from '../../store';
import { calculateLevel, getLevelTitle, xpProgressPercent } from '../../utils/gamification';

export const SIDEBAR_EXPANDED_WIDTH = 280;
export const SIDEBAR_COLLAPSED_WIDTH = 72;

const NAV_GROUPS = [
  {
    title: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'my-day', label: 'My Day', icon: Sun },
      { id: 'my-week', label: 'My Week', icon: CalendarDays },
    ],
  },
  {
    title: 'Learning',
    items: [
      { id: 'study', label: 'Study Planner', icon: BookOpen },
      { id: 'attendance', label: 'Daily Attendance', icon: ClipboardCheck },
      { id: 'habits', label: 'Habits', icon: Target },
    ],
  },
  {
    title: 'Life',
    items: [
      { id: 'calendar', label: 'Calendar', icon: Calendar },
      { id: 'analytics', label: 'Analytics', icon: BarChart2 },
      { id: 'notes', label: 'Notes', icon: FileText },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  isMobile?: boolean;
  onClose?: () => void;
}

const Sidebar: FC<SidebarProps> = ({ isMobile, onClose }) => {
  const activePage = useStore(s => s.activePage);
  const setActivePage = useStore(s => s.setActivePage);
  const sidebarOpen = useStore(s => s.sidebarOpen);
  const setSidebarOpen = useStore(s => s.setSidebarOpen);
  const settings = useStore(s => s.settings);
  const gamification = useStore(s => s.gamification);

  const level = calculateLevel(gamification.xp);
  const levelTitle = getLevelTitle(level);
  const xpPct = xpProgressPercent(gamification.xp);
  const collapsed = !isMobile && !sidebarOpen;

  const handleNav = (id: string) => {
    setActivePage(id);
    if (isMobile && onClose) onClose();
  };

  return (
    <motion.aside
      className="sidebar"
      onMouseEnter={() => {
        if (!isMobile && collapsed) setSidebarOpen(true);
      }}
      onMouseLeave={() => {
        if (!isMobile && !collapsed) setSidebarOpen(false);
      }}
      style={{
        width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH,
        position: isMobile ? 'relative' : 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--sidebar-bg)',
        backdropFilter: 'var(--glass-blur)',
        WebkitBackdropFilter: 'var(--glass-blur)',
        borderRight: '1px solid transparent',
        boxShadow: 'var(--glass-shadow)',
        overflow: 'hidden',
        transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}
    >
      {/* Header */}
      <div style={{
        height: 61,
        minHeight: 61,
        boxSizing: 'border-box',
        padding: collapsed ? '8px 12px' : '8px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: '1px solid transparent',
      }}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}
          >
            <button
              type="button"
              onClick={() => handleNav('overview')}
              aria-label="Go to GoWithPlan dashboard"
              title="Go to dashboard"
              style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, padding: 0, border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer' }}
            >
              <img
                src="/gowithplan-mark.png"
                alt=""
                style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 12, background: '#FDFBD4', boxShadow: '0 3px 10px rgba(0,0,0,0.12)', flexShrink: 0 }}
              />
              <span>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  GoWithPlan
                </span>
                <span style={{ display: 'block', fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
                  Your planning workspace
                </span>
              </span>
            </button>
          </motion.div>
        )}

        {collapsed && (
          <button
            type="button"
            onClick={() => handleNav('overview')}
            aria-label="Go to GoWithPlan dashboard"
            title="Go to dashboard"
            style={{ display: 'flex', padding: 0, border: 'none', borderRadius: 10, background: 'none', cursor: 'pointer' }}
          >
            <img
              src="/gowithplan-mark.png"
              alt=""
              style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 12, background: '#FDFBD4', boxShadow: '0 3px 10px rgba(0,0,0,0.12)' }}
            />
          </button>
        )}

        {!isMobile && !collapsed && (
          <button
            className="btn btn-icon btn-ghost btn-sm"
            onClick={() => setSidebarOpen(false)}
            style={{ color: 'var(--text-tertiary)', flexShrink: 0 }}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose size={16} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV_GROUPS.map(group => (
          <div key={group.title} style={{ marginBottom: collapsed ? 10 : 12 }}>
            {!collapsed && (
              <div style={{
                padding: '0 12px 8px',
                fontSize: 10,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--text-tertiary)',
                fontWeight: 700,
              }}>
                {group.title}
              </div>
            )}

            {group.items.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  title={collapsed ? item.label : undefined}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: collapsed ? '14px 0' : '12px 16px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    borderRadius: 10,
                    border: 'none',
                    cursor: 'pointer',
                    marginBottom: 2,
                    fontFamily: 'inherit',
                    fontSize: 15,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                    background: isActive ? 'var(--primary-light)' : 'transparent',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseEnter={e => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background = 'var(--bg-secondary)';
                      (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                    }
                  }}
                >
                  <Icon size={20} style={{ flexShrink: 0, position: 'relative', zIndex: 1 }} />
                  {!collapsed && (
                    <span style={{ position: 'relative', zIndex: 1, whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* XP & Profile */}
      {!collapsed && (
        <div style={{
          padding: '12px 14px 16px',
          borderTop: '1px solid var(--border)',
        }}>
          {/* XP Bar */}
          <div style={{
            padding: '9px 11px',
            background: 'var(--bg-secondary)',
            borderRadius: 10,
            border: '1px solid var(--border)',
            marginBottom: 10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Zap size={13} color="var(--warning)" fill="var(--warning)" />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)' }}>
                  Lv.{level} · {levelTitle}
                </span>
              </div>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 500 }}>
                {gamification.xp} XP
              </span>
            </div>
            <div style={{
              height: 4, background: 'var(--border)',
              borderRadius: 99, overflow: 'hidden',
            }}>
              <motion.div
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--primary), var(--accent))',
                  borderRadius: 99,
                }}
                animate={{ width: `${xpPct}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0,
            }}>
              {settings.avatarInitials || settings.userName?.[0]?.toUpperCase() || 'A'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {settings.userName || 'User'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Flame size={11} color="var(--danger)" fill="var(--danger)" />
                {gamification.taskStreak}d task streak
              </div>
            </div>
          </div>
        </div>
      )}

    </motion.aside>
  );
};

export default Sidebar;
