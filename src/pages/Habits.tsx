import { useState } from 'react';
import type { FC } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Flame,
  Trash2,
  Edit2,
  Target,
  Check,
  BookOpenText,
  Droplets,
  Brain,
  Dumbbell,
  Apple,
  PenTool,
  Music4,
  MoonStar,
  Sparkles,
  Activity,
  HeartPulse,
  BadgeCheck,
  TimerReset,
  type LucideIcon,
} from 'lucide-react';
import { useStore } from '../store';
import { todayStr, format } from '../utils/date';
import Modal from '../components/ui/Modal';
import CircularProgress from '../components/ui/CircularProgress';
import type { Habit } from '../types';

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

const DAYS_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const HABIT_ICONS: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: 'focus', label: 'Focus', Icon: Target },
  { key: 'study', label: 'Study', Icon: BookOpenText },
  { key: 'water', label: 'Hydration', Icon: Droplets },
  { key: 'mind', label: 'Mindfulness', Icon: Brain },
  { key: 'fit', label: 'Fitness', Icon: Dumbbell },
  { key: 'health', label: 'Health', Icon: Apple },
  { key: 'write', label: 'Writing', Icon: PenTool },
  { key: 'music', label: 'Music', Icon: Music4 },
  { key: 'rest', label: 'Rest', Icon: MoonStar },
  { key: 'spark', label: 'Momentum', Icon: Sparkles },
  { key: 'move', label: 'Movement', Icon: Activity },
  { key: 'care', label: 'Care', Icon: HeartPulse },
  { key: 'check', label: 'Check-in', Icon: BadgeCheck },
  { key: 'timer', label: 'Timer', Icon: TimerReset },
];
const COLORS = ['#713600','#c05800','#9c6842','#617443','#c07a20','#80502f','#df8b43','#a65c12'];
const HABIT_ICON_MAP = Object.fromEntries(HABIT_ICONS.map(({ key, Icon }) => [key, Icon]));

const HabitForm: FC<{
  initial?: Partial<Habit>;
  onSubmit: (data: Omit<Habit,'id'|'completions'|'currentStreak'|'longestStreak'|'createdAt'>) => void;
  onCancel: () => void;
}> = ({ initial, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    icon: initial?.icon || 'focus',
    color: initial?.color || '#713600',
    frequency: initial?.frequency || 'daily' as Habit['frequency'],
    targetDays: initial?.targetDays || [0,1,2,3,4,5,6],
    xpPerCompletion: initial?.xpPerCompletion || 15,
  });

  const toggleDay = (d: number) =>
    setForm(f => ({ ...f, targetDays: f.targetDays.includes(d) ? f.targetDays.filter(x => x !== d) : [...f.targetDays, d].sort() }));

  return (
    <form onSubmit={e => { e.preventDefault(); if (!form.name.trim()) return; onSubmit(form); }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="form-group">
        <label className="label">Habit Name</label>
        <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Morning meditation, Java DSA Practice" required autoFocus />
      </div>
      <div className="form-group">
        <label className="label">Icon</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {HABIT_ICONS.map(({ key, Icon, label }) => (
            <button key={key} type="button" title={label} onClick={() => setForm(f => ({ ...f, icon: key }))}
              style={{
                width: 36, height: 36, borderRadius: 8,
                border: `2px solid ${form.icon === key ? 'var(--primary)' : 'var(--border)'}`,
                background: form.icon === key ? 'var(--primary-light)' : 'var(--glass-bg)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
              <Icon size={16} color={form.icon === key ? 'var(--primary)' : 'var(--text-secondary)'} />
            </button>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label className="label">Color Accent</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {COLORS.map(c => (
            <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
              style={{ width: 26, height: 26, borderRadius: '50%', background: c, border: 'none', cursor: 'pointer',
                outline: form.color === c ? '3px solid var(--text-primary)' : 'none', outlineOffset: 2 }} />
          ))}
        </div>
      </div>
      <div className="form-group">
        <label className="label">Active Days of Week</label>
        <div style={{ display: 'flex', gap: 6 }}>
          {DAYS_LABELS.map((d, i) => (
            <button key={i} type="button" onClick={() => toggleDay(i)}
              style={{
                width: 38, height: 38, borderRadius: 8, fontSize: 11, fontWeight: 700,
                border: `1.5px solid ${form.targetDays.includes(i) ? form.color : 'var(--border)'}`,
                background: form.targetDays.includes(i) ? `${form.color}20` : 'var(--glass-bg)',
                color: form.targetDays.includes(i) ? form.color : 'var(--text-secondary)',
                cursor: 'pointer',
              }}>
              {d[0]}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary"><Plus size={16} /> {initial?.id ? 'Update Habit' : 'Create Habit'}</button>
      </div>
    </form>
  );
};

const Habits: FC<Props> = ({ onToast }) => {
  const habits = useStore(s => s.habits);
  const addHabit = useStore(s => s.addHabit);
  const updateHabit = useStore(s => s.updateHabit);
  const deleteHabit = useStore(s => s.deleteHabit);
  const toggleHabitCompletion = useStore(s => s.toggleHabitCompletion);
  const [showAdd, setShowAdd] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const today = todayStr();

  // Last 7 days for the weekly habit grid
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d.toISOString().slice(0, 10);
  });

  const todayDow = new Date().getDay();
  const todayHabits = habits.filter(h => h.targetDays.includes(todayDow));
  const completedToday = todayHabits.filter(h => h.completions.some(c => c.date === today && c.completed)).length;
  const pct = todayHabits.length === 0 ? 0 : Math.round((completedToday / todayHabits.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)' }}>Daily Habits & Consistency Tracker</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Build continuous momentum through streaks and subtle milestone badges.
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> New Habit
        </button>
      </div>

      {/* Daily Progress Widget */}
      {habits.length > 0 && (
        <div className="glass" style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 20 }}>
          <CircularProgress value={pct} size={74} strokeWidth={7} color="var(--success)">
            <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {pct}%
            </span>
          </CircularProgress>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
              Today's Habits: {completedToday} of {todayHabits.length} completed
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {todayHabits.length - completedToday > 0
                ? `${todayHabits.length - completedToday} more to finish today's streak target`
                : 'All habits completed for today.'}
            </div>
          </div>
        </div>
      )}

      {/* Habit List with 7-Day Grid */}
      {habits.length === 0 ? (
        <div className="empty-state glass">
          <Target size={40} color="var(--border-strong)" />
          <h4>No habits tracked yet</h4>
          <p style={{ fontSize: 13 }}>Create recurring daily habits to build consistency over time.</p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={15} /> Add Habit
          </button>
        </div>
      ) : (
        <div className="glass" style={{ padding: 20, overflowX: 'auto' }}>
          {/* Header Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 80px', gap: 12, marginBottom: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Habit
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
              {last7.map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 600 }}>
                  <div>{format(new Date(d + 'T12:00:00'), 'EEE')}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: d === today ? 'var(--primary)' : 'inherit' }}>
                    {format(new Date(d + 'T12:00:00'), 'd')}
                  </div>
                </div>
              ))}
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
              Streak
            </span>
          </div>

          {/* Habit Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {habits.map(h => (
              <motion.div key={h.id} layout
                style={{
                  display: 'grid', gridTemplateColumns: '220px 1fr 80px',
                  gap: 12, alignItems: 'center', padding: '10px 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                {/* Habit Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: `${h.color}20`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `1.5px solid ${h.color}40`,
                  }}>
                    {(() => {
                      const Icon = HABIT_ICON_MAP[h.icon] ?? Target;
                      return <Icon size={16} color={h.color} />;
                    })()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {h.name}
                    </div>
                    {h.description && (
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.description}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button className="btn btn-icon btn-ghost btn-sm" onClick={() => setEditHabit(h)} title="Edit habit">
                      <Edit2 size={12} />
                    </button>
                    <button className="btn btn-icon btn-ghost btn-sm" style={{ color: 'var(--danger)' }}
                      onClick={() => { deleteHabit(h.id); onToast('Habit deleted', 'info'); }} title="Delete habit">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* 7-day Interactive Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
                  {last7.map(d => {
                    const isDayActive = h.targetDays.includes(new Date(d + 'T12:00:00').getDay());
                    const done = h.completions.some(c => c.date === d && c.completed);
                    const isCurrentDay = d === today;

                    return (
                      <motion.button
                        key={d}
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() => {
                          if (!isDayActive) return;
                          toggleHabitCompletion(h.id, d);
                          if (!done) onToast(`${h.name} completed! +${h.xpPerCompletion} XP`, 'success');
                        }}
                        style={{
                          height: 32, borderRadius: 8, border: 'none',
                          background: done ? (h.color || 'var(--success)') : isDayActive ? 'var(--bg-secondary)' : 'transparent',
                          cursor: isDayActive ? 'pointer' : 'default',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          outline: isCurrentDay ? `2px solid ${h.color}` : 'none',
                          outlineOffset: 1,
                          opacity: isDayActive ? 1 : 0.25,
                        }}
                        title={`${d} - ${done ? 'Completed' : 'Click to complete'}`}
                      >
                        {done && <Check size={13} color="white" strokeWidth={3} />}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Streak Counter */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'center' }}>
                  <Flame size={15} color={h.currentStreak > 0 ? 'var(--danger)' : 'var(--border-strong)'} fill={h.currentStreak > 0 ? 'var(--danger)' : 'none'} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: h.currentStreak > 0 ? 'var(--danger)' : 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                    {h.currentStreak}d
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Modals */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Create New Habit">
        <HabitForm
          onSubmit={(data) => { addHabit(data); setShowAdd(false); onToast('Habit tracking started!', 'success'); }}
          onCancel={() => setShowAdd(false)}
        />
      </Modal>
      <Modal open={!!editHabit} onClose={() => setEditHabit(null)} title="Edit Habit">
        {editHabit && (
          <HabitForm
            initial={editHabit}
            onSubmit={(data) => { updateHabit(editHabit.id, data); setEditHabit(null); onToast('Habit updated!', 'success'); }}
            onCancel={() => setEditHabit(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default Habits;
