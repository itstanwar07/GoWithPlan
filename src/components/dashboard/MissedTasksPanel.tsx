import { useState } from 'react';
import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Check, Calendar, SkipForward, ChevronDown, ChevronUp, Clock, ArrowRight } from 'lucide-react';
import { useStore } from '../../store';
import { format, parseISO, todayStr } from '../../utils/date';

interface Props {
  onToast: (msg: string, type: 'success' | 'info') => void;
}

const MissedTasksPanel: FC<Props> = ({ onToast }) => {
  const missed = useStore(s => s.getMissedTasks());
  const completeTask = useStore(s => s.completeTask);
  const rescheduleTask = useStore(s => s.rescheduleTask);
  const skipTask = useStore(s => s.skipTask);
  const [expanded, setExpanded] = useState(true);
  const [rescheduling, setRescheduling] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('');

  if (missed.length === 0) return null;

  const high = missed.filter(t => t.priority === 'high' || t.priority === 'urgent');
  const others = missed.filter(t => t.priority !== 'high' && t.priority !== 'urgent');
  const sorted = [...high, ...others];

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'rgba(239, 68, 68, 0.05)',
        border: '1px solid rgba(239, 68, 68, 0.25)',
        backdropFilter: 'var(--glass-blur)',
        WebkitBackdropFilter: 'var(--glass-blur)',
        borderRadius: 16,
        marginBottom: 24,
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(239, 68, 68, 0.08)',
      }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 20px', background: 'none', border: 'none',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'rgba(239, 68, 68, 0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <AlertTriangle size={18} color="var(--danger)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Smart Missed Task Recovery</span>
            <span className="badge badge-danger" style={{ fontSize: 10 }}>
              {missed.length} Unfinished Task{missed.length > 1 ? 's' : ''}
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            You have unfinished tasks from yesterday. Select how to recover them below.
          </div>
        </div>
        {expanded ? <ChevronUp size={18} color="var(--text-tertiary)" /> : <ChevronDown size={18} color="var(--text-tertiary)" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '0 20px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sorted.map(task => {
                const isSeverelyOverdue = task.daysOverdue >= 2;
                return (
                  <div key={task.id} style={{
                    background: 'var(--glass-bg)',
                    border: `1px solid ${isSeverelyOverdue ? 'rgba(239, 68, 68, 0.35)' : 'var(--glass-border)'}`,
                    borderRadius: 12,
                    padding: '14px 16px',
                    transition: 'all 0.2s ease',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                            {task.title}
                          </span>
                          {(task.priority === 'high' || task.priority === 'urgent') && (
                            <span className="badge badge-danger" style={{ fontSize: 10 }}>
                              {task.priority} priority
                            </span>
                          )}
                          <span className="badge badge-warning" style={{ fontSize: 10 }}>
                            {task.category}
                          </span>
                        </div>

                        {task.description && (
                          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                            {task.description}
                          </p>
                        )}

                        <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text-tertiary)', flexWrap: 'wrap' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={11} />
                            Original date: {format(parseISO(task.date), 'MMM d, yyyy')}
                          </span>
                          <span style={{ color: 'var(--danger)', fontWeight: 600 }}>
                            {task.daysOverdue} {task.daysOverdue === 1 ? 'day' : 'days'} overdue
                          </span>
                          {isSeverelyOverdue && (
                            <span style={{ color: 'var(--warning)', fontWeight: 500 }}>
                                Consider breaking this into smaller realistic sessions.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {rescheduling === task.id ? (
                      <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          type="date"
                          className="input"
                          style={{ fontSize: 12, flex: 1, minWidth: 150 }}
                          value={newDate}
                          onChange={e => setNewDate(e.target.value)}
                        />
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            if (newDate) {
                              rescheduleTask(task.id, newDate);
                              setRescheduling(null);
                              setNewDate('');
                              onToast(`Rescheduled to ${format(parseISO(newDate), 'MMM d')}`, 'success');
                            }
                          }}
                        >
                          <ArrowRight size={13} /> Confirm Date
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setRescheduling(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                        {/* 1. Complete Now */}
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => {
                            completeTask(task.id);
                            onToast('Task completed! XP earned.', 'success');
                          }}
                        >
                          <Check size={13} /> Complete now
                        </button>

                        {/* 2. Schedule for Today */}
                        <button
                          className="btn btn-glass btn-sm"
                          onClick={() => {
                            const today = todayStr();
                            rescheduleTask(task.id, today);
                            onToast('Moved to today\'s schedule', 'info');
                          }}
                        >
                          <Calendar size={13} /> Schedule for today
                        </button>

                        {/* 3. Pick Another Date */}
                        <button
                          className="btn btn-glass btn-sm"
                          onClick={() => {
                            setRescheduling(task.id);
                            setNewDate('');
                          }}
                        >
                          <Calendar size={13} /> Pick date
                        </button>

                        {/* 4. Mark as Intentionally Skipped */}
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--text-tertiary)' }}
                          onClick={() => {
                            skipTask(task.id);
                            onToast('Marked as intentionally skipped', 'info');
                          }}
                        >
                          <SkipForward size={13} /> Intentionally skip
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MissedTasksPanel;
