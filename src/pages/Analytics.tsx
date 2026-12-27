import { useState } from 'react';
import type { FC, ReactNode } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useStore } from '../store';
import { format, parseISO } from '../utils/date';

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

const ChartCard: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="glass" style={{ padding: 22 }}>
    <h4 style={{ color: 'var(--text-primary)', marginBottom: 18 }}>{title}</h4>
    {children}
  </div>
);

const Analytics: FC<Props> = () => {
  const tasks = useStore(s => s.tasks);
  const studySessions = useStore(s => s.studySessions);
  const subjects = useStore(s => s.subjects);
  const gamification = useStore(s => s.gamification);
  const [range, setRange] = useState<7|14|30>(7);

  const today = new Date();
  const days = Array.from({ length: range }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (range - 1 - i));
    return d.toISOString().slice(0, 10);
  });

  // Daily tasks completion chart
  const taskChart = days.map(d => {
    const dayTasks = tasks.filter(t => t.date === d);
    return {
      date: format(parseISO(d), 'MMM d'),
      planned: dayTasks.length,
      completed: dayTasks.filter(t => t.status === 'completed').length,
      missed: dayTasks.filter(t => t.status === 'missed').length,
    };
  });

  // Study hours chart
  const studyChart = days.map(d => {
    const mins = studySessions
      .filter(s => s.date === d)
      .reduce((sum, s) => sum + (s.actualMinutes || 0), 0);
    return {
      date: format(parseISO(d), 'MMM d'),
      hours: Math.round(mins / 6) / 10,
    };
  });

  // Category breakdown
  const catCounts: Record<string, number> = {};
  tasks.filter(t => t.status === 'completed').forEach(t => {
    catCounts[t.category] = (catCounts[t.category] || 0) + 1;
  });
  const catChart = Object.entries(catCounts).map(([name, value]) => ({ name, value }));

  const CAT_COLORS: Record<string, string> = {
    study: 'var(--cat-study)', college: 'var(--cat-college)', personal: 'var(--cat-personal)',
    health: 'var(--cat-health)', work: 'var(--cat-work)', other: 'var(--cat-other)',
  };

  // Summary stats
  const totalCompleted = tasks.filter(t => t.status === 'completed').length;
  const totalMissed = tasks.filter(t => t.status === 'missed').length;
  const totalStudyMins = studySessions.reduce((s, ss) => s + (ss.actualMinutes || 0), 0);
  const completionRate = tasks.length === 0 ? 0 : Math.round((totalCompleted / tasks.length) * 100);

  // Most productive day
  const dayTotals: Record<string, number> = {};
  days.forEach(d => {
    dayTotals[format(parseISO(d), 'EEE')] = (dayTotals[format(parseISO(d), 'EEE')] || 0) +
      tasks.filter(t => t.date === d && t.status === 'completed').length;
  });
  const mostProductiveDay = Object.entries(dayTotals).sort((a,b) => b[1]-a[1])[0]?.[0] || '—';

  const tooltipStyle = {
    background: 'var(--glass-bg)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    color: 'var(--text-primary)',
    fontSize: 12,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)' }}>Analytics & Weekly Reports</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Real metrics for task completion, focus hours, category distributions, and consistency.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-secondary)', padding: 3, borderRadius: 10, border: '1px solid var(--border)' }}>
          {([7, 14, 30] as const).map(r => (
            <button key={r} className={`btn btn-sm ${range === r ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setRange(r)}>
              Last {r} Days
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
        {[
          { label: 'Completion Rate', value: `${completionRate}%`, color: 'var(--success)' },
          { label: 'Tasks Finished', value: totalCompleted, color: 'var(--primary)' },
          { label: 'Unfinished / Missed', value: totalMissed, color: 'var(--danger)' },
          { label: 'Study Hours Logged', value: `${Math.round(totalStudyMins/60)}h`, color: 'var(--accent)' },
          { label: 'Active Streak', value: `${gamification.taskStreak}d`, color: 'var(--warning)' },
          { label: 'Most Productive Day', value: mostProductiveDay, color: 'var(--info)' },
        ].map(s => (
          <div key={s.label} className="glass" style={{ padding: '16px 18px' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color, letterSpacing: '-0.02em', fontFamily: 'var(--font-mono)' }}>
              {String(s.value)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Task Completion Area Chart */}
      <ChartCard title="Task Velocity & Completion Curve">
        <ResponsiveContainer width="100%" height={210}>
          <AreaChart data={taskChart} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.35}/>
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="mGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="completed" stroke="var(--primary)" strokeWidth={2.5} fill="url(#cGrad)" name="Completed" />
            <Area type="monotone" dataKey="missed" stroke="#ef4444" strokeWidth={1.5} fill="url(#mGrad)" name="Missed" strokeDasharray="4 2" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Study Hours Bar Chart */}
        <ChartCard title="Study Hours Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={studyChart} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="hours" fill="var(--accent)" radius={[4,4,0,0]} name="Focused Hours" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Category Breakdown Pie */}
        <ChartCard title="Activity Breakdown by Category">
          {catChart.length === 0 ? (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: 13, fontStyle: 'italic' }}>
              Complete tasks to see your category distribution
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={catChart} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={4} dataKey="value">
                  {catChart.map((entry, i) => (
                    <Cell key={i} fill={CAT_COLORS[entry.name] || 'var(--primary)'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Subject Study Progress */}
      {subjects.length > 0 && (
        <div className="glass" style={{ padding: 22 }}>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: 16 }}>Subject Focus Breakdown (This Week)</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {subjects.map(s => {
              const weekStart = (() => {
                const d = new Date();
                d.setDate(d.getDate() - d.getDay() + 1);
                return d.toISOString().slice(0, 10);
              })();
              const mins = studySessions
                .filter(ss => ss.subjectId === s.id && ss.date >= weekStart)
                .reduce((sum, ss) => sum + (ss.actualMinutes || 0), 0);
              const pct = s.targetHoursPerWeek === 0 ? 0 : Math.min(100, (mins / (s.targetHoursPerWeek * 60)) * 100);
              return (
                <div key={s.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</span>
                    <span>{Math.round(mins/60 * 10)/10}h of {s.targetHoursPerWeek}h weekly goal</span>
                  </div>
                  <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-fill" style={{ width: `${pct}%`, background: s.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
