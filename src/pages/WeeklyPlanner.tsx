import { useState } from 'react';
import type { FC } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Plus, Check, Trash2, Trophy,
  Calendar, CheckCircle2, Copy, Sparkles, BookOpen, AlertCircle
} from 'lucide-react';
import { format, parseISO, addDays, startOfWeek, toDateStr, todayStr } from '../utils/date';
import { useStore } from '../store';
import TaskForm from '../components/ui/TaskForm';
import Modal from '../components/ui/Modal';
import type { Task } from '../types';

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

const WeeklyPlanner: FC<Props> = ({ onToast }) => {
  const [weekOffset, setWeekOffset] = useState(0);
  const [addTaskDate, setAddTaskDate] = useState<string|null>(null);
  const [editTask, setEditTask] = useState<Task|null>(null);
  const [newGoal, setNewGoal] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [showPlanningAssistant, setShowPlanningAssistant] = useState(false);

  const tasks = useStore(s => s.tasks);
  const addTask = useStore(s => s.addTask);
  const updateTask = useStore(s => s.updateTask);
  const deleteTask = useStore(s => s.deleteTask);
  const completeTask = useStore(s => s.completeTask);
  const rescheduleTask = useStore(s => s.rescheduleTask);
  const duplicateTask = useStore(s => s.duplicateTask);
  const weeklyGoals = useStore(s => s.weeklyGoals);
  const addWeeklyGoal = useStore(s => s.addWeeklyGoal);
  const toggleWeeklyGoal = useStore(s => s.toggleWeeklyGoal);
  const deleteWeeklyGoal = useStore(s => s.deleteWeeklyGoal);
  const generateWeeklyReview = useStore(s => s.generateWeeklyReview);
  const weeklyReviews = useStore(s => s.weeklyReviews);
  const subjects = useStore(s => s.subjects);
  const settings = useStore(s => s.settings);

  // Calculate week dates
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + weekOffset * 7);
  const weekStart = startOfWeek(baseDate, { weekStartsOn: settings.weekStartsOn ?? 1 });

  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekStartStr = weekDates[0].toISOString().slice(0, 10);
  const weekEndStr = weekDates[6].toISOString().slice(0, 10);
  const today = todayStr();

  const weekTasks = tasks.filter(t => t.date >= weekStartStr && t.date <= weekEndStr);
  const goals = weeklyGoals.filter(g => g.weekStart === weekStartStr);
  const completedGoals = goals.filter(g => g.completed).length;
  const goalPct = goals.length === 0 ? 0 : Math.round((completedGoals / goals.length) * 100);

  const review = weeklyReviews.find(r => r.weekStart === weekStartStr);

  const CAT_COLORS: Record<string, string> = {
    study: 'var(--cat-study)', college: 'var(--cat-college)',
    personal: 'var(--cat-personal)', health: 'var(--cat-health)',
    work: 'var(--cat-work)', other: 'var(--cat-other)',
  };

  const carriedTasks = tasks.filter(t => t.status === 'carried' || (t.status === 'pending' && t.date < weekStartStr));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)' }}>Smart Weekly Planner</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Week of {format(weekDates[0], 'MMMM d')} – {format(weekDates[6], 'MMMM d, yyyy')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 4, background: 'var(--bg-secondary)', padding: 3, borderRadius: 10, border: '1px solid var(--border)' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setWeekOffset(w => w - 1)} title="Previous week">
              <ChevronLeft size={14} />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setWeekOffset(0)}>
              Current Week
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setWeekOffset(w => w + 1)} title="Next week">
              <ChevronRight size={14} />
            </button>
          </div>

          <button
            className="btn btn-glass btn-sm"
            onClick={() => setShowPlanningAssistant(true)}
          >
            <Sparkles size={14} color="var(--primary)" /> Planning Assistant
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              generateWeeklyReview(weekStartStr);
              setShowReview(true);
            }}
          >
            <Trophy size={14} /> Weekly Review
          </button>
        </div>
      </div>

      {/* Weekly Goals Card */}
      <div className="glass" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <h4 style={{ color: 'var(--text-primary)' }}>Weekly Focus & Objectives</h4>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
              {completedGoals} of {goals.length} goals achieved · {goalPct}% completion
            </span>
          </div>
          <div style={{ width: 140 }}>
            <div className="progress-bar" style={{ height: 6 }}>
              <div className="progress-fill" style={{ width: `${goalPct}%` }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {goals.map(g => (
            <div key={g.id} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 12px',
              background: g.completed ? 'var(--success-light)' : 'var(--bg-secondary)',
              border: `1px solid ${g.completed ? 'var(--success)' : 'var(--border)'}`,
              borderRadius: 9, fontSize: 13,
              color: g.completed ? 'var(--success)' : 'var(--text-primary)',
              textDecoration: g.completed ? 'line-through' : 'none',
              opacity: g.completed ? 0.8 : 1,
            }}>
              <button onClick={() => toggleWeeklyGoal(g.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'inherit', display: 'flex' }}>
                {g.completed ? <Check size={14} strokeWidth={2.5} /> : <div style={{ width: 14, height: 14, borderRadius: '50%', border: '1.5px solid currentColor' }} />}
              </button>
              <span style={{ fontWeight: 500 }}>{g.title}</span>
              <button onClick={() => deleteWeeklyGoal(g.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--text-tertiary)', marginLeft: 4 }}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" placeholder="Add an objective for this week (e.g. Master DP, Finish assignment)..."
            value={newGoal}
            style={{ flex: 1, fontSize: 13 }}
            onChange={e => setNewGoal(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && newGoal.trim()) {
                addWeeklyGoal({ weekStart: weekStartStr, title: newGoal.trim(), completed: false });
                setNewGoal('');
                onToast('Weekly goal added!', 'success');
              }
            }}
          />
          <button className="btn btn-primary btn-sm"
            onClick={() => {
              if (newGoal.trim()) {
                addWeeklyGoal({ weekStart: weekStartStr, title: newGoal.trim(), completed: false });
                setNewGoal('');
                onToast('Weekly goal added!', 'success');
              }
            }}>
            <Plus size={15} /> Add Goal
          </button>
        </div>
      </div>

      {/* 7-Day Weekly Calendar Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, minHeight: 440 }}>
        {weekDates.map((day, idx) => {
          const dateStr = day.toISOString().slice(0, 10);
          const dayTasks = weekTasks.filter(t => t.date === dateStr);
          const isToday = dateStr === today;
          const isPast = dateStr < today;

          return (
            <div key={dateStr} className="glass" style={{
              background: isToday ? 'var(--primary-light)' : 'var(--glass-bg)',
              border: `1px solid ${isToday ? 'var(--primary)' : 'var(--glass-border)'}`,
              borderRadius: 14,
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              opacity: isPast && !isToday ? 0.8 : 1,
              minHeight: 220,
            }}>
              {/* Day column header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: isToday ? 'var(--primary)' : 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {DAYS[idx]}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: isToday ? 'var(--primary)' : 'var(--text-primary)', lineHeight: 1.1 }}>
                    {format(day, 'd')}
                  </div>
                </div>
                <button
                  className="btn btn-icon btn-ghost btn-sm"
                  style={{ width: 24, height: 24 }}
                  onClick={() => setAddTaskDate(dateStr)}
                  title={`Add task for ${DAYS[idx]}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Day tasks cards */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto' }}>
                {dayTasks.map(task => {
                  const catColor = CAT_COLORS[task.category] || 'var(--primary)';
                  const isDone = task.status === 'completed';

                  return (
                    <motion.div
                      key={task.id}
                      layout
                      style={{
                        padding: '6px 8px',
                        background: 'var(--bg-secondary)',
                        borderLeft: `3px solid ${catColor}`,
                        border: '1px solid var(--border)',
                        borderLeftWidth: 3,
                        borderRadius: 7,
                        fontSize: 12,
                        color: 'var(--text-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                        opacity: isDone ? 0.6 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                        <span
                          style={{
                            fontWeight: 600,
                            textDecoration: isDone ? 'line-through' : 'none',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            flex: 1
                          }}
                          onClick={() => setEditTask(task)}
                          title={task.title}
                        >
                          {task.title}
                        </span>
                        <button
                          onClick={() => {
                            if (!isDone) {
                              completeTask(task.id);
                              onToast('Completed! +XP', 'success');
                            }
                          }}
                          style={{
                            background: 'none', border: 'none', cursor: isDone ? 'default' : 'pointer',
                            padding: 0, color: isDone ? 'var(--success)' : 'var(--text-tertiary)', flexShrink: 0
                          }}
                          title={isDone ? 'Done' : 'Mark done'}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : <div style={{ width: 12, height: 12, borderRadius: '50%', border: '1.5px solid currentColor' }} />}
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-tertiary)' }}>
                        <span>{task.startTime || task.category}</span>
                        <div style={{ display: 'flex', gap: 2 }}>
                          {/* Quick move forward 1 day */}
                          <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px', color: 'var(--text-tertiary)' }}
                            title="Move to next day"
                            onClick={() => {
                              const nextDate = toDateStr(addDays(parseISO(task.date), 1));
                              rescheduleTask(task.id, nextDate);
                              onToast(`Moved to ${format(parseISO(nextDate), 'EEE, MMM d')}`, 'info');
                            }}
                          >
                            →
                          </button>
                          <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px', color: 'var(--text-tertiary)' }}
                            title="Duplicate"
                            onClick={() => {
                              duplicateTask(task.id);
                              onToast('Task duplicated', 'success');
                            }}
                          >
                            <Copy size={10} />
                          </button>
                          <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px', color: 'var(--danger)' }}
                            title="Delete"
                            onClick={() => {
                              deleteTask(task.id);
                              onToast('Task removed', 'info');
                            }}
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {dayTasks.length === 0 && (
                  <div style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--text-tertiary)', fontSize: 11, fontStyle: 'italic', minHeight: 60
                  }}>
                    No tasks
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Planning Assistant Modal */}
      <Modal open={showPlanningAssistant} onClose={() => setShowPlanningAssistant(false)} title="Weekly Planning Assistant" maxWidth={620}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Take 2 minutes to review what you want to achieve, upcoming commitments, and subjects to focus on for this week.
          </p>

          {/* 1. Carried tasks review */}
          <div style={{ padding: 14, background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <AlertCircle size={15} color="var(--warning)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                Tasks Carried Forward ({carriedTasks.length})
              </span>
            </div>
            {carriedTasks.length === 0 ? (
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No unfinished tasks carried forward. You're starting clean!</span>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {carriedTasks.slice(0, 4).map(ct => (
                  <div key={ct.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{ct.title}</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        rescheduleTask(ct.id, weekStartStr);
                        onToast('Moved to this week', 'info');
                      }}
                    >
                      Plan for this week →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Subjects to study */}
          <div style={{ padding: 14, background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <BookOpen size={15} color="var(--primary)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                Subjects To Study This Week
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {subjects.map(s => (
                <div key={s.id} style={{
                  padding: '6px 10px', background: `${s.color}15`, border: `1px solid ${s.color}40`,
                  borderRadius: 8, fontSize: 12, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6
                }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                  <span>{s.name}</span>
                  <span style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>({s.targetHoursPerWeek}h target)</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Key Focus Areas */}
          <div style={{ padding: 14, background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Calendar size={15} color="var(--accent)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                Weekly Readiness Checklist
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked /> Review upcoming college assignment deadlines
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked /> Schedule at least 3 deep study sessions
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" /> Block personal commitments & rest schedule
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-primary" onClick={() => setShowPlanningAssistant(false)}>
              Done Reviewing
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Task Modal */}
      <Modal open={!!addTaskDate} onClose={() => setAddTaskDate(null)} title={`Schedule Task — ${addTaskDate ? format(parseISO(addTaskDate), 'EEEE, MMM d') : ''}`}>
        {addTaskDate && (
          <TaskForm
            initial={{ date: addTaskDate }}
            onSubmit={(data) => {
              addTask(data);
              setAddTaskDate(null);
              onToast('Task added to week!', 'success');
            }}
            onCancel={() => setAddTaskDate(null)}
          />
        )}
      </Modal>

      {/* Edit Task Modal */}
      <Modal open={!!editTask} onClose={() => setEditTask(null)} title="Edit Task">
        {editTask && (
          <TaskForm
            initial={editTask}
            onSubmit={(data) => {
              updateTask(editTask.id, data);
              setEditTask(null);
              onToast('Task updated!', 'success');
            }}
            onCancel={() => setEditTask(null)}
          />
        )}
      </Modal>

      {/* Weekly Review Modal */}
      <Modal open={showReview} onClose={() => setShowReview(false)} title="Comprehensive Weekly Review" maxWidth={580}>
        {review && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Performance summary for {format(parseISO(weekStartStr), 'MMM d')} – {format(addDays(parseISO(weekStartStr), 6), 'MMM d, yyyy')}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Tasks Planned', value: review.tasksPlanned, color: 'var(--info)' },
                { label: 'Tasks Completed', value: review.tasksCompleted, color: 'var(--success)' },
                { label: 'Tasks Missed', value: review.tasksMissed, color: 'var(--danger)' },
                { label: 'Rescheduled', value: review.tasksRescheduled, color: 'var(--warning)' },
                { label: 'Study Hours', value: `${Math.round(review.studyMinutes / 60)}h`, color: 'var(--primary)' },
                { label: 'Task Attendance', value: `${Math.round(review.avgAttendance)}%`, color: 'var(--accent)' },
                { label: 'Habit Consistency', value: `${Math.round(review.habitConsistency)}%`, color: 'var(--success)' },
                { label: 'Goals Achieved', value: `${review.goalsAchieved}/${review.goalsTotal}`, color: 'var(--warning)' },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                  borderRadius: 12, padding: '12px 16px',
                }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2, fontWeight: 500 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{
              padding: '14px 18px',
              background: 'var(--success-light)',
              border: '1px solid var(--success)',
              borderRadius: 12,
              fontSize: 13,
              color: 'var(--success)',
              fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <span>Great effort</span>
              <span>
                {review.tasksCompleted > 0
                  ? `Great effort! You finished ${review.tasksCompleted} planned tasks and logged ${Math.round(review.studyMinutes/60)} focused hours.`
                  : 'Start adding and finishing tasks to see your accomplishments here!'}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WeeklyPlanner;
