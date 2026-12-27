import { useState } from 'react';
import type { FC } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Edit2, Trash2, SkipForward, Calendar, Flag, Copy } from 'lucide-react';
import type { Task } from '../../types';

const CAT_COLORS: Record<string, string> = {
  study: 'var(--cat-study)', college: 'var(--cat-college)',
  personal: 'var(--cat-personal)', health: 'var(--cat-health)',
  work: 'var(--cat-work)', other: 'var(--cat-other)',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'var(--success)', medium: 'var(--warning)',
  high: 'var(--danger)', urgent: 'var(--danger)',
};

interface TaskCardProps {
  task: Task;
  onComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSkip?: () => void;
  onReschedule?: (date: string) => void;
  onDuplicate?: () => void;
  compact?: boolean;
}

const TaskCard: FC<TaskCardProps> = ({
  task,
  onComplete,
  onEdit,
  onDelete,
  onSkip,
  onReschedule,
  onDuplicate,
  compact
}) => {
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDate, setNewDate] = useState('');

  const isCompleted = task.status === 'completed';
  const isMissed = task.status === 'missed';
  const isSkipped = task.status === 'skipped';
  const catColor = CAT_COLORS[task.category] || 'var(--primary)';

  const handleReschedule = () => {
    if (newDate && onReschedule) {
      onReschedule(newDate);
      setShowReschedule(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="glass"
      style={{
        display: 'flex',
        alignItems: compact ? 'center' : 'flex-start',
        gap: 12,
        padding: compact ? '9px 12px' : '12px 14px',
        borderLeft: `4px solid ${catColor}`,
        opacity: isCompleted || isSkipped ? 0.65 : 1,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Complete button */}
      <button
        onClick={onComplete}
        disabled={isCompleted || isSkipped}
        title={isCompleted ? 'Task completed' : 'Mark as complete'}
        style={{
          width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
          border: `2px solid ${isCompleted ? 'var(--success)' : catColor}`,
          background: isCompleted ? 'var(--success)' : 'transparent',
          cursor: isCompleted || isSkipped ? 'default' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s ease',
          marginTop: compact ? 0 : 2,
        }}
      >
        {isCompleted && <Check size={12} color="white" strokeWidth={3} />}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: compact ? 0 : 3 }}>
          <span style={{
            fontSize: compact ? 13 : 14,
            fontWeight: 600,
            color: 'var(--text-primary)',
            textDecoration: isCompleted || isSkipped ? 'line-through' : 'none',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {task.title}
          </span>
          {task.priority !== 'low' && (
            <Flag size={12} color={PRIORITY_COLORS[task.priority]} fill={PRIORITY_COLORS[task.priority]} style={{ flexShrink: 0 }} />
          )}
          {isMissed && (
            <span className="badge badge-danger" style={{ fontSize: 9 }}>
              {task.daysOverdue}d overdue
            </span>
          )}
        </div>

        {!compact && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {task.startTime && (
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 3 }}>
                <Clock size={11} /> {task.startTime}{task.endTime ? ` – ${task.endTime}` : ''}
              </span>
            )}
            <span style={{ fontSize: 11, color: catColor, fontWeight: 600 }}>
              {task.category}
            </span>
            {task.tags.map(tag => (
              <span key={tag} style={{ fontSize: 10, color: 'var(--text-secondary)', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 4, padding: '1px 5px' }}>
                #{tag}
              </span>
            ))}
          </div>
        )}

        {showReschedule && (
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
            <input type="date" className="input" style={{ flex: 1, fontSize: 12 }}
              value={newDate} onChange={e => setNewDate(e.target.value)} />
            <button className="btn btn-primary btn-sm" onClick={handleReschedule}>Move</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowReschedule(false)}>Cancel</button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 2, flexShrink: 0 }} className="task-actions">
        {onDuplicate && !isCompleted && (
          <button className="btn btn-icon btn-ghost btn-sm" onClick={onDuplicate} title="Duplicate task">
            <Copy size={13} />
          </button>
        )}
        {onReschedule && !isCompleted && (
          <button className="btn btn-icon btn-ghost btn-sm"
            onClick={() => setShowReschedule(!showReschedule)}
            title="Reschedule task">
            <Calendar size={13} />
          </button>
        )}
        {onSkip && !isCompleted && !isSkipped && (
          <button className="btn btn-icon btn-ghost btn-sm" onClick={onSkip} title="Skip task">
            <SkipForward size={13} />
          </button>
        )}
        <button className="btn btn-icon btn-ghost btn-sm" onClick={onEdit} title="Edit task">
          <Edit2 size={13} />
        </button>
        <button className="btn btn-icon btn-ghost btn-sm" onClick={onDelete}
          style={{ color: 'var(--danger)' }} title="Delete task">
          <Trash2 size={13} />
        </button>
      </div>
    </motion.div>
  );
};

export default TaskCard;
