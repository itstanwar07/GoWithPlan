import { useEffect, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { Bell, Sun, Moon, User, Clock, Database, Trash2, Download, CheckCircle, XCircle, AlertTriangle, LogOut } from 'lucide-react';
import { useStore } from '../store';
import { useTheme } from '../hooks/useTheme';
import { requestNotificationPermission, sendNotification } from '../utils/notifications';
import { supabase } from '../lib/supabase';

interface Props {
  onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void;
  onSignOut: () => void;
}

const Section: FC<{ title: string; icon: ReactNode; children: ReactNode }> = ({ title, icon, children }) => (
  <div className="glass" style={{ padding: 22 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
      {icon}
      <h4 style={{ color: 'var(--text-primary)' }}>{title}</h4>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {children}
    </div>
  </div>
);

const ToggleRow: FC<{ label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, sub, checked, onChange }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{sub}</div>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
        background: checked ? 'var(--primary)' : 'var(--border-strong)',
        position: 'relative', transition: 'background 0.2s', flexShrink: 0,
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: 'white',
        position: 'absolute', top: 3, left: checked ? 23 : 3,
        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
      }} />
    </button>
  </div>
);

const Settings: FC<Props> = ({ onToast, onSignOut }) => {
  const { theme, setTheme } = useTheme();
  const settings = useStore(s => s.settings);
  const updateSettings = useStore(s => s.updateSettings);
  const [name, setName] = useState(settings.userName);
  const [initials, setInitials] = useState(settings.avatarInitials);
  const [pomo, setPomo] = useState(settings.pomodoroConfig);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'default'>(
    'Notification' in window ? Notification.permission : 'denied'
  );
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
    }).catch(() => setUserEmail(null));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setNotifPerm(perm);
    updateSettings({ notifications: { ...settings.notifications, permission: perm } });
    if (perm === 'granted') {
      sendNotification('Notifications enabled', 'You will now receive scheduled reminders from GoWithPlan.');
      onToast('Browser notifications enabled!', 'success');
    } else {
      onToast('Notification permission denied. Check your browser settings.', 'warning');
    }
  };

  const handleSaveProfile = () => {
    if (!name.trim()) {
      onToast('Your name is required.', 'warning');
      return;
    }

    updateSettings({
      userName: name.trim(),
      avatarInitials: initials.trim() || name.trim()[0].toUpperCase(),
    });
    onToast('Profile updated!', 'success');
  };

  const handleSavePomodoro = () => {
    updateSettings({ pomodoroConfig: pomo });
    onToast('Timer settings saved!', 'success');
  };

  const handleSignOut = () => {
    onSignOut();
  };

  const handleExportData = () => {
    const state = useStore.getState();
    const data = {
      tasks: state.tasks,
      routineBlocks: state.routineBlocks,
      subjects: state.subjects,
      studySessions: state.studySessions,
      habits: state.habits,
      attendanceSubjects: state.attendanceSubjects,
      attendanceRecords: state.attendanceRecords,
      notes: state.notes,
      weeklyGoals: state.weeklyGoals,
      gamification: state.gamification,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gowithplan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Backup exported as JSON!', 'success');
  };

  const handleClearData = () => {
    if (window.confirm('This will reset your data back to initial workspace state. Are you sure?')) {
      localStorage.removeItem('planner-storage-v2');
      onToast('Data reset. Reloading...', 'info');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const permColor = notifPerm === 'granted' ? 'var(--success)' : notifPerm === 'denied' ? 'var(--danger)' : 'var(--warning)';
  const permBg = notifPerm === 'granted' ? 'var(--success-light)' : notifPerm === 'denied' ? 'var(--danger-light)' : 'var(--warning-light)';
  const PermIcon = notifPerm === 'granted' ? CheckCircle : notifPerm === 'denied' ? XCircle : AlertTriangle;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 680 }}>
      <div>
        <h2 style={{ color: 'var(--text-primary)' }}>Settings & Configuration</h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Manage your account profile, notification permissions, theme, and data backup.
        </p>
      </div>

      {/* Profile */}
      <Section title="User Profile" icon={<User size={18} color="var(--primary)" />}>
        <div className="form-row">
          <div className="form-group">
            <label className="label">Display Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="form-group">
            <label className="label">Avatar Initials</label>
            <input className="input" value={initials} onChange={e => setInitials(e.target.value.slice(0, 2).toUpperCase())} placeholder="e.g. AL" maxLength={2} />
          </div>
        </div>
        <button className="btn btn-primary" style={{ width: 'fit-content' }} onClick={handleSaveProfile}>
          Save Profile
        </button>
      </Section>

      {/* Appearance & Themes */}
      <Section title="Appearance & Glassmorphism" icon={<Sun size={18} color="var(--warning)" />}>
        <div>
          <label className="label">Theme Mode</label>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-glass'}`}
              onClick={() => setTheme('light')}
            >
              <Sun size={15} /> Light (Soft Ivory Glass)
            </button>
            <button
              className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-glass'}`}
              onClick={() => setTheme('dark')}
            >
              <Moon size={15} /> Dark (Deep Midnight Glass)
            </button>
          </div>
        </div>
        <ToggleRow
          label="Compact Density"
          sub="Tighter card padding and smaller metrics for large screens"
          checked={settings.compactMode}
          onChange={v => updateSettings({ compactMode: v })}
        />
        <ToggleRow
          label="Reduce Motion"
          sub="Disables floating background orbs and complex transitions"
          checked={settings.reducedMotion}
          onChange={v => updateSettings({ reducedMotion: v })}
        />
      </Section>

      {/* Browser Notifications & Reminders */}
      <Section title="Smart Reminders & Notifications" icon={<Bell size={18} color="var(--success)" />}>
        <div style={{
          padding: '12px 16px', borderRadius: 12,
          background: permBg, border: `1px solid ${permColor}`,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <PermIcon size={18} color={permColor} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: permColor }}>
              {notifPerm === 'granted' ? 'Browser notifications are authorized' : notifPerm === 'denied' ? 'Notifications blocked by browser' : 'Notification permission not yet requested'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              {notifPerm === 'denied'
                ? 'To enable reminders, unlock notifications in your browser address bar permissions.'
                : 'Enables native desktop alerts at scheduled reminder intervals.'}
            </div>
          </div>
          {notifPerm !== 'granted' && notifPerm !== 'denied' && (
            <button className="btn btn-primary btn-sm" onClick={handleRequestPermission}>Grant Permission</button>
          )}
          {notifPerm === 'granted' && (
            <button className="btn btn-ghost btn-sm" onClick={() => sendNotification('GoWithPlan reminder test', 'Notifications are working properly!')}>
              Send Test
            </button>
          )}
        </div>

        <ToggleRow label="Enable All Reminders" sub="Master switch for scheduled browser notifications"
          checked={settings.notifications.enabled}
          onChange={v => updateSettings({ notifications: { ...settings.notifications, enabled: v } })} />
        <ToggleRow label="Daily Planning Prompt" sub={`Notifies at ${settings.notifications.dailyPlanningTime} to structure your day`}
          checked={settings.notifications.dailyPlanningReminder}
          onChange={v => updateSettings({ notifications: { ...settings.notifications, dailyPlanningReminder: v } })} />
        <ToggleRow label="End-of-Day Review Notification" sub={`Notifies at ${settings.notifications.endOfDayTime} to review accomplishments`}
          checked={settings.notifications.endOfDayReview}
          onChange={v => updateSettings({ notifications: { ...settings.notifications, endOfDayReview: v } })} />
        <ToggleRow label="Habit Reminders" sub="Notifies to keep daily habit streaks active"
          checked={settings.notifications.habitReminders}
          onChange={v => updateSettings({ notifications: { ...settings.notifications, habitReminders: v } })} />
        <ToggleRow label="Study & Focus Session Reminders" sub="Alerts prior to scheduled study sessions"
          checked={settings.notifications.studyReminders}
          onChange={v => updateSettings({ notifications: { ...settings.notifications, studyReminders: v } })} />
      </Section>

      {/* Pomodoro Timer Configuration */}
      <Section title="Pomodoro Intervals" icon={<Clock size={18} color="var(--danger)" />}>
        <div className="form-row">
          <div className="form-group">
            <label className="label">Work Sprint (Minutes)</label>
            <input className="input" type="number" min={5} max={120} value={pomo.workMinutes}
              onChange={e => setPomo(p => ({ ...p, workMinutes: Number(e.target.value) }))} />
          </div>
          <div className="form-group">
            <label className="label">Short Break (Minutes)</label>
            <input className="input" type="number" min={1} max={30} value={pomo.shortBreakMinutes}
              onChange={e => setPomo(p => ({ ...p, shortBreakMinutes: Number(e.target.value) }))} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="label">Long Break (Minutes)</label>
            <input className="input" type="number" min={5} max={60} value={pomo.longBreakMinutes}
              onChange={e => setPomo(p => ({ ...p, longBreakMinutes: Number(e.target.value) }))} />
          </div>
          <div className="form-group">
            <label className="label">Cycles Before Long Break</label>
            <input className="input" type="number" min={2} max={8} value={pomo.cyclesBeforeLongBreak}
              onChange={e => setPomo(p => ({ ...p, cyclesBeforeLongBreak: Number(e.target.value) }))} />
          </div>
        </div>
        <button className="btn btn-primary" style={{ width: 'fit-content' }} onClick={handleSavePomodoro}>
          Save Timer Intervals
        </button>
      </Section>

      {userEmail && (
        <Section title="Account" icon={<User size={18} color="var(--primary)" />}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Signed in</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>{userEmail}</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleSignOut}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </Section>
      )}

      {/* Data & Export */}
      <Section title="Data & Local Storage" icon={<Database size={18} color="var(--accent)" />}>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Your data is stored locally in your browser storage. You can export complete backups anytime or reset to initial workspace state.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-glass" onClick={handleExportData}>
            <Download size={15} /> Export Backup (JSON)
          </button>
          <button className="btn btn-ghost" style={{ color: 'var(--danger)' }} onClick={handleClearData}>
            <Trash2 size={15} /> Reset Data
          </button>
        </div>
      </Section>
    </div>
  );
};

export default Settings;
