import type { FC, ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { BookOpen, ClipboardCheck, Target, TrendingUp, Zap, Flame, ChevronRight, Award, Sparkles, AlertTriangle, GraduationCap, ShieldCheck, Trophy } from 'lucide-react';
import { useStore } from '../store';
import { useClock } from '../hooks/useClock';
import { todayStr, getGreeting } from '../utils/date';
import { calculateLevel, getLevelTitle, xpProgressPercent } from '../utils/gamification';
import { getDailyTaskAttendance } from '../utils/attendance';

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

const BADGE_ICONS: Record<string, LucideIcon> = {
  focus: Target,
  tasks: ClipboardCheck,
  boost: Zap,
  century: Award,
  book: BookOpen,
  depth: BookOpen,
  cap: GraduationCap,
  flame: Flame,
  sword: ShieldCheck,
  trophy: Trophy,
  star: Sparkles,
  crown: Award,
};

const StatCard: FC<{
  icon: ReactNode; label: string; value: string; sub?: ReactNode; color: string; onClick?: () => void;
}> = ({ icon, label, value, sub, color, onClick }) => (
  <motion.div
    whileHover={{ y: -3, boxShadow: 'var(--glass-shadow-lg)' }}
    className="glass"
    style={{ padding: 20, cursor: onClick ? 'pointer' : 'default', transition: 'all 0.2s ease' }}
    onClick={onClick}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div style={{
        width: 42, height: 42, borderRadius: 12,
        background: `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 12,
      }}>
        {icon}
      </div>
      {onClick && <ChevronRight size={16} color="var(--text-tertiary)" />}
    </div>
    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: 'var(--font-mono)' }}>
      {value}
    </div>
    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginTop: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 3 }}>{sub}</div>}
  </motion.div>
);

const Overview: FC<Props> = () => {
  const { time, date } = useClock();
  const settings = useStore(s => s.settings);
  const gamification = useStore(s => s.gamification);
  const tasks = useStore(s => s.tasks);
  const subjects = useStore(s => s.subjects);
  const studySessions = useStore(s => s.studySessions);
  const habits = useStore(s => s.habits);
  const setActivePage = useStore(s => s.setActivePage);

  const today = todayStr();
  const todayTasks = tasks.filter(t => t.date === today);
  const completedToday = todayTasks.filter(t => t.status === 'completed');
  const missedTasks = tasks.filter(t => t.status === 'pending' && t.date < today);

  const thisWeekStart = (() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff)).toISOString().slice(0, 10);
  })();

  const weekSessions = studySessions.filter(s => s.date >= thisWeekStart && s.date <= today);
  const weekStudyMinutes = weekSessions.reduce((sum, s) => sum + (s.actualMinutes || 0), 0);

  const level = calculateLevel(gamification.xp);
  const xpPct = xpProgressPercent(gamification.xp);

  const attendanceDays = getDailyTaskAttendance(tasks, today);
  const recordedAttendanceDays = attendanceDays.filter(day => day.status === 'present' || day.status === 'missed');
  const presentAttendanceDays = recordedAttendanceDays.filter(day => day.status === 'present').length;
  const attendanceRate = recordedAttendanceDays.length
    ? `${Math.round((presentAttendanceDays / recordedAttendanceDays.length) * 100)}%`
    : '—';

  // Habit consistency this week
  const habitDaysThisWeek = 7;
  const habitCompletions = habits.flatMap(h =>
    h.completions.filter(c => c.date >= thisWeekStart && c.date <= today && c.completed)
  ).length;
  const habitConsistency = habits.length === 0 ? 0 : Math.min(100, (habitCompletions / (habits.length * habitDaysThisWeek)) * 100);

  const earnedBadges = gamification.badges.filter(b => b.earnedAt);
  const isEmptyState = tasks.length === 0 && habits.length === 0 && subjects.length === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {isEmptyState && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass"
          style={{
            padding: 28,
            background: 'linear-gradient(135deg, rgba(192, 88, 0, 0.12), rgba(113, 54, 0, 0.08))',
            border: '1px solid rgba(113, 54, 0, 0.15)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-tertiary)', fontWeight: 700 }}>
                Ready to start
              </div>
              <h3 style={{ marginTop: 8, color: 'var(--text-primary)' }}>Your workspace is clean and ready for real progress.</h3>
              <p style={{ marginTop: 8, maxWidth: 560, color: 'var(--text-secondary)' }}>
                Add your first task, set a study goal, or personalize your workspace.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => setActivePage('my-day')}>Add your first task</button>
              <button className="btn btn-ghost" onClick={() => setActivePage('settings')}>Personalize settings</button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Greeting Banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{getGreeting()}, {settings.userName}</span>
            <Sparkles size={20} color="var(--warning)" />
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {date} · <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{time}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" onClick={() => setActivePage('my-day')}>
            Go to My Day →
          </button>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        <StatCard
          icon={<Zap size={20} color="var(--warning)" fill="var(--warning)" />}
          label="Productivity Level"
          value={`Lv.${level}`}
          sub={getLevelTitle(level)}
          color="var(--warning)"
        />
        <StatCard
          icon={<Flame size={20} color="var(--danger)" fill="var(--danger)" />}
          label="Current Streak"
          value={`${gamification.taskStreak}d`}
          sub={`Longest: ${gamification.longestTaskStreak}d`}
          color="var(--danger)"
        />
        <StatCard
          icon={<BookOpen size={20} color="var(--primary)" />}
          label="Study This Week"
          value={`${Math.round(weekStudyMinutes/60)}h`}
          sub={`${weekStudyMinutes}m focused time`}
          color="var(--primary)"
          onClick={() => setActivePage('study')}
        />
        <StatCard
          icon={<ClipboardCheck size={20} color="var(--info)" />}
          label="Daily Attendance"
          value={attendanceRate}
          sub={`${presentAttendanceDays} present · ${recordedAttendanceDays.length - presentAttendanceDays} missed`}
          color="var(--info)"
          onClick={() => setActivePage('attendance')}
        />
        <StatCard
          icon={<Target size={20} color="var(--success)" />}
          label="Habit Consistency"
          value={`${Math.round(habitConsistency)}%`}
          sub={`${habits.length} habits active`}
          color="var(--success)"
          onClick={() => setActivePage('habits')}
        />
        <StatCard
          icon={<TrendingUp size={20} color="var(--accent)" />}
          label="Tasks Today"
          value={`${completedToday.length}/${todayTasks.length}`}
          sub={missedTasks.length > 0 ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={12} />
              {missedTasks.length} overdue
            </span>
          ) : 'All tasks up to date!'}
          color="var(--accent)"
          onClick={() => setActivePage('my-day')}
        />
      </div>

      {/* Level & XP Progression Card */}
      <div className="glass" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)' }}>Level Progression & XP Rewards</h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {gamification.xp} Total XP · {gamification.xpToNextLevel} XP needed for Level {level + 1}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em', fontFamily: 'var(--font-mono)' }}>
              Lv.{level}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 600 }}>{getLevelTitle(level)}</div>
          </div>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${xpPct}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-tertiary)', marginTop: 8 }}>
          <span>Level {level}</span>
          <span style={{ fontWeight: 600 }}>{Math.round(xpPct)}%</span>
          <span>Level {level + 1}</span>
        </div>
      </div>

      {/* Badges & Subjects Split Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>

        {/* Milestone Badges */}
        <div className="glass" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} color="var(--warning)" />
              <h4 style={{ color: 'var(--text-primary)' }}>Achievement Badges</h4>
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 600 }}>
              {earnedBadges.length} of {gamification.badges.length} unlocked
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 10 }}>
            {gamification.badges.map(b => {
              const Icon = BADGE_ICONS[b.icon] ?? Award;
              return (
                <div key={b.id} style={{
                  borderRadius: 12, padding: '10px 6px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
                  background: b.earnedAt ? 'var(--primary-light)' : 'var(--bg-secondary)',
                  opacity: b.earnedAt ? 1 : 0.35,
                  border: `1px solid ${b.earnedAt ? 'var(--primary-glow)' : 'var(--border)'}`,
                  textAlign: 'center'
                }} title={`${b.name}: ${b.description}`}>
                  <Icon size={22} color={b.earnedAt ? 'var(--primary)' : 'var(--text-tertiary)'} />
                  <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                    {b.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subjects Snapshot */}
        <div className="glass" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h4 style={{ color: 'var(--text-primary)' }}>Study Targets</h4>
            <button className="btn btn-ghost btn-sm" onClick={() => setActivePage('study')}>
              View Planner →
            </button>
          </div>
          {subjects.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>No subjects added yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {subjects.slice(0, 4).map(s => {
                const target = s.targetHoursPerWeek;
                const actual = weekSessions.filter(ss => ss.subjectId === s.id).reduce((sum, ss) => sum + (ss.actualMinutes || 0), 0) / 60;
                const pct = target === 0 ? 0 : Math.min(100, (actual / target) * 100);
                return (
                  <div key={s.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{s.name}</span>
                      <span style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{actual.toFixed(1)}/{target}h</span>
                    </div>
                    <div className="progress-bar" style={{ height: 5 }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: s.color || 'var(--primary)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;
