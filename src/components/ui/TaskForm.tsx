import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Plus, Bell } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import type { Task, Category, Priority, RepeatType, Reminder } from '../../types';
import { todayStr } from '../../utils/date';

interface TaskFormProps {
  initial?: Partial<Task>;
  onSubmit: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'daysOverdue'>) => void;
  onCancel: () => void;
}

const CATEGORIES: Category[] = ['study', 'college', 'personal', 'health', 'work', 'other'];
const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];
const REPEATS: { value: RepeatType; label: string }[] = [
  { value: 'none', label: 'No repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekends', label: 'Weekends' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];
const REMINDER_OPTIONS = [
  { value: 0,  label: 'At event time' },
  { value: 5,  label: '5 min before' },
  { value: 15, label: '15 min before' },
  { value: 30, label: '30 min before' },
  { value: 60, label: '1 hour before' },
];

const TaskForm: FC<TaskFormProps> = ({ initial, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    date: initial?.date || todayStr(),
    startTime: initial?.startTime || '',
    endTime: initial?.endTime || '',
    category: initial?.category || 'study' as Category,
    priority: initial?.priority || 'medium' as Priority,
    status: initial?.status || 'pending' as Task['status'],
    repeat: initial?.repeat || 'none' as RepeatType,
    tags: initial?.tags?.join(', ') || '',
    xpReward: initial?.xpReward || 25,
    reminders: initial?.reminders || [] as Reminder[],
  });

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const addReminder = (mins: number) => {
    if (form.reminders.some(r => r.minutesBefore === mins)) return;
    set('reminders', [...form.reminders, { id: uuid(), minutesBefore: mins, sent: false }]);
  };

  const removeReminder = (id: string) =>
    set('reminders', form.reminders.filter((r: Reminder) => r.id !== id));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      date: form.date,
      startTime: form.startTime || undefined,
      endTime: form.endTime || undefined,
      category: form.category,
      priority: form.priority,
      status: form.status,
      repeat: form.repeat,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      xpReward: form.xpReward,
      reminders: form.reminders,
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="form-group">
        <label className="label">Task Title *</label>
        <input className="input" value={form.title} onChange={e => set('title', e.target.value)}
          placeholder="e.g. Java DSA practice, College assignment..." required autoFocus />
      </div>

      <div className="form-group">
        <label className="label">Description / Notes</label>
        <textarea className="textarea" value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Specific topics, problem numbers, or guidelines..." rows={2} />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="label">Date</label>
          <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="label">Priority</label>
          <select className="select" value={form.priority} onChange={e => set('priority', e.target.value as Priority)}>
            {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="label">Start Time</label>
          <input className="input" type="time" value={form.startTime} onChange={e => set('startTime', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="label">End Time</label>
          <input className="input" type="time" value={form.endTime} onChange={e => set('endTime', e.target.value)} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="label">Category</label>
          <select className="select" value={form.category} onChange={e => set('category', e.target.value as Category)}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="label">Recurring Schedule</label>
          <select className="select" value={form.repeat} onChange={e => set('repeat', e.target.value as RepeatType)}>
            {REPEATS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
      </div>

      {/* Smart Reminders */}
      <div className="form-group">
        <label className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Bell size={13} color="var(--primary)" /> Smart Reminders
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: form.reminders.length ? 8 : 0 }}>
          {REMINDER_OPTIONS.map(opt => (
            <button key={opt.value} type="button" className="btn btn-ghost btn-sm"
              style={{ fontSize: 11 }}
              onClick={() => addReminder(opt.value)}>
              + {opt.label}
            </button>
          ))}
        </div>
        {form.reminders.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {form.reminders.map((r: Reminder) => (
              <div key={r.id} style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'var(--primary-light)', color: 'var(--primary)',
                border: '1px solid var(--primary-glow)',
                borderRadius: 7, padding: '3px 9px', fontSize: 11, fontWeight: 600,
              }}>
                {REMINDER_OPTIONS.find(o => o.value === r.minutesBefore)?.label || `${r.minutesBefore}m before`}
                <button type="button" onClick={() => removeReminder(r.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, fontSize: 13, fontWeight: 700 }}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="label">Tags (comma separated)</label>
        <input className="input" value={form.tags} onChange={e => set('tags', e.target.value)}
          placeholder="e.g. GATE, assignment, leetcode" />
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">
          <Plus size={15} /> {initial?.id ? 'Update Task' : 'Save Task'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
