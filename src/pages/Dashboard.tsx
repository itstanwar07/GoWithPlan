import { useState } from 'react';
import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Zap, Coffee, Sun, Moon, Sunrise, Check,
  Layers, Trash2, Calendar
} from 'lucide-react';
import { useStore } from '../store';
import { useClock } from '../hooks/useClock';
import { todayStr, getGreeting } from '../utils/date';
import CircularProgress from '../components/ui/CircularProgress';
import TaskCard from '../components/ui/TaskCard';
import TaskForm from '../components/ui/TaskForm';
import Modal from '../components/ui/Modal';
import MissedTasksPanel from '../components/dashboard/MissedTasksPanel';
import type { Task, Category, RoutineScheduleType } from '../types';

const CAT_COLORS: Record<string, string> = {
  study: 'var(--cat-study)', college: 'var(--cat-college)',
  personal: 'var(--cat-personal)', health: 'var(--cat-health)',
  work: 'var(--cat-work)', other: 'var(--cat-other)',
};

interface DashboardProps {
  onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void;
}

const Dashboard: FC<DashboardProps> = ({ onToast }) => {
  const { time, seconds, date, day, hour } = useClock();
  const settings = useStore(s => s.settings);
  const gamification = useStore(s => s.gamification);
  const getTasksForDate = useStore(s => s.getTasksForDate);
  const addTask = useStore(s => s.addTask);
  const updateTask = useStore(s => s.updateTask);
  const deleteTask = useStore(s => s.deleteTask);
  const completeTask = useStore(s => s.completeTask);
  const skipTask = useStore(s => s.skipTask);
  const rescheduleTask = useStore(s => s.rescheduleTask);
  const duplicateTask = useStore(s => s.duplicateTask);
  const habits = useStore(s => s.habits);
  const toggleHabitCompletion = useStore(s => s.toggleHabitCompletion);
  const routineBlocks = useStore(s => s.routineBlocks);
  const addRoutineBlock = useStore(s => s.addRoutineBlock);
  const deleteRoutineBlock = useStore(s => s.deleteRoutineBlock);
  const toggleRoutineCompletedToday = useStore(s => s.toggleRoutineCompletedToday);
  const studySessions = useStore(s => s.studySessions);

  const [activeTab, setActiveTab] = useState<'timeline' | 'routine'>('timeline');
  const [showAddTask, setShowAddTask] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  const [routineForm, setRoutineForm] = useState<{
    title: string;
    startTime: string;
    endTime: string;
    category: Category;
    color: string;
    scheduleType: RoutineScheduleType;
  }>({
    title: '',
    startTime: '08:00',
    endTime: '09:00',
    category: 'study',
    color: '#713600',
    scheduleType: 'all',
  });

  const today = todayStr();
  const tasks = getTasksForDate(today);
  const pending = tasks.filter(t => t.status === 'pending' || t.status === 'missed');
  const completed = tasks.filter(t => t.status === 'completed');
  const completionPct = tasks.length === 0 ? 0 : Math.round((completed.length / tasks.length) * 100);

  // Planned hours vs Focused hours
  const plannedHoursTotal = tasks.reduce((sum, t) => sum + (t.durationMinutes || 60), 0) / 60;
  const todayStudyMins = studySessions.filter(s => s.date === today).reduce((sum, s) => sum + (s.actualMinutes || 0), 0);
  const focusedHoursTotal = todayStudyMins / 60;

  // Habits today
  const todayHabits = habits.filter(h => {
    const dayOfWeek = new Date().getDay();
    return h.targetDays.includes(dayOfWeek);
  });
  const completedHabitsToday = todayHabits.filter(h =>
    h.completions.some(c => c.date === today && c.completed)
  ).length;

  // Routines applicable today
  const isWeekend = [0, 6].includes(new Date().getDay());
  const applicableRoutines = routineBlocks.filter(r =>
    r.scheduleType === 'all' || (isWeekend ? r.scheduleType === 'weekend' : r.scheduleType === 'weekday')
  ).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const completedRoutinesToday = applicableRoutines.filter(r => r.completedDates?.includes(today)).length;
  const routinePct = applicableRoutines.length === 0 ? 0 : Math.round((completedRoutinesToday / applicableRoutines.length) * 100);

  // Tasks timeline
  const timelineTasks = tasks
    .filter(t => t.startTime)
    .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

  const untimedTasks = tasks.filter(t => !t.startTime);

  const getTimeOfDayIcon = () => {
    if (hour < 6) return <Moon size={28} color="var(--accent)" />;
    if (hour < 12) return <Sunrise size={28} color="var(--primary)" />;
    if (hour < 17) return <Sun size={28} color="var(--primary)" />;
    if (hour < 21) return <Coffee size={28} color="var(--accent)" />;
    return <Moon size={28} color="var(--accent)" />;
  };

  const ROUTINE_PRESETS = [
    { title: 'Morning Wake-up & Stretch', startTime: '06:00', endTime: '06:45', category: 'health', color: '#617443' },
    { title: 'Deep Study / GATE Prep', startTime: '07:00', endTime: '09:00', category: 'study', color: '#713600' },
    { title: 'College Classes & Labs', startTime: '09:30', endTime: '15:30', category: 'college', color: '#c05800' },
    { title: 'Short Break & Nutrition', startTime: '15:30', endTime: '16:30', category: 'personal', color: '#9c6842' },
    { title: 'Workout / Exercise', startTime: '17:00', endTime: '18:00', category: 'health', color: '#617443' },
    { title: 'Evening Coding / Revision', startTime: '19:00', endTime: '21:00', category: 'work', color: '#c07a20' },
    { title: 'Sleep Schedule', startTime: '22:30', endTime: '06:00', category: 'personal', color: '#80502f' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass"
        style={{
          padding: 24,
          borderRadius: 26,
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(192, 88, 0, 0.12), rgba(113, 54, 0, 0.08), rgba(253, 251, 212, 0.7))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 20px rgba(113,54,0,0.18)' }}>
              {getTimeOfDayIcon()}
            </div>
            <div>
              <div style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 700 }}>Today</div>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
                {getGreeting()}, {settings.userName || 'Alex'}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', minWidth: 160 }}>
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.05em', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {time}<span style={{ fontSize: 18, color: 'var(--text-tertiary)' }}>:{seconds}</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 3 }}>
              {day} · {date}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
          {[
            { label: 'Tasks', value: `${completed.length}/${tasks.length}` },
            { label: 'Focused', value: `${focusedHoursTotal.toFixed(1)}h` },
            { label: 'Planned', value: `${plannedHoursTotal.toFixed(1)}h` },
            { label: 'Habits', value: `${completedHabitsToday}/${todayHabits.length}` },
            { label: 'Routines', value: `${completedRoutinesToday}/${applicableRoutines.length}` },
            { label: 'Level', value: `Lv.${gamification.level}` },
          ].map(item => (
            <div key={item.label} className="glass" style={{ padding: '12px 14px', borderRadius: 16 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', letterSpacing: '-0.04em' }}>{item.value}</div>
              <div style={{ fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      <MissedTasksPanel onToast={onToast} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 330px', gap: 24 }}>

        {/* Left Column: Timeline & Routine Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 6, background: 'var(--bg-secondary)', padding: 4, borderRadius: 14, border: '1px solid var(--border)' }}>
              <button
                className={`btn btn-sm ${activeTab === 'timeline' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('timeline')}
              >
                <Calendar size={14} /> Today • {tasks.length}
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'routine' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('routine')}
              >
                <Layers size={14} /> Routine • {applicableRoutines.length}
              </button>
            </div>

            {activeTab === 'timeline' ? (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddTask(true)}>
                <Plus size={14} /> Add task
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => setShowRoutineModal(true)}>
                <Plus size={14} /> New block
              </button>
            )}
          </div>

          {/* TAB 1: Today's Tasks Timeline */}
          {activeTab === 'timeline' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {timelineTasks.length > 0 ? (
                <div style={{ position: 'relative' }}>
                  {/* Vertical timeline guide */}
                  <div style={{
                    position: 'absolute', left: 44, top: 12, bottom: 12,
                    width: 2, background: 'var(--border)',
                  }} />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {timelineTasks.map((task, i) => (
                      <motion.div key={task.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}
                      >
                        {/* Time pill */}
                        <div style={{
                          width: 42, flexShrink: 0,
                          fontSize: 11, color: 'var(--text-tertiary)',
                          fontWeight: 600, textAlign: 'right',
                          paddingTop: 10, fontVariantNumeric: 'tabular-nums',
                          fontFamily: 'var(--font-mono)'
                        }}>
                          {task.startTime}
                        </div>

                        {/* Timeline dot */}
                        <div style={{
                          width: 12, height: 12, borderRadius: '50%', flexShrink: 0, marginTop: 10,
                          background: task.status === 'completed' ? 'var(--success)' : (CAT_COLORS[task.category] || 'var(--primary)'),
                          boxShadow: `0 0 0 4px ${task.status === 'completed' ? 'var(--success-light)' : 'var(--bg-secondary)'}`,
                          zIndex: 1,
                        }} />

                        {/* Task Card */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <TaskCard
                            task={task}
                            onComplete={() => { completeTask(task.id); onToast('Task completed! +XP earned.', 'success'); }}
                            onEdit={() => setEditTask(task)}
                            onDelete={() => { deleteTask(task.id); onToast('Task deleted', 'info'); }}
                            onSkip={() => { skipTask(task.id); onToast('Task skipped', 'info'); }}
                            onReschedule={(d) => { rescheduleTask(task.id, d); onToast('Task rescheduled', 'info'); }}
                            onDuplicate={() => { duplicateTask(task.id); onToast('Task duplicated', 'success'); }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Untimed tasks section */}
              {untimedTasks.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: timelineTasks.length ? 10 : 0 }}>
                  {timelineTasks.length > 0 && (
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                      Unscheduled Tasks
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <AnimatePresence>
                      {untimedTasks.map(task => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onComplete={() => { completeTask(task.id); onToast('Task completed! +XP earned.', 'success'); }}
                          onEdit={() => setEditTask(task)}
                          onDelete={() => { deleteTask(task.id); onToast('Task deleted', 'info'); }}
                          onSkip={() => { skipTask(task.id); onToast('Task skipped', 'info'); }}
                          onReschedule={(d) => { rescheduleTask(task.id, d); onToast('Task rescheduled', 'info'); }}
                          onDuplicate={() => { duplicateTask(task.id); onToast('Task duplicated', 'success'); }}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {tasks.length === 0 && (
                <div className="empty-state glass" style={{ padding: 48 }}>
                  <div style={{ fontSize: 36, marginBottom: 8, color: 'var(--warning)' }}>Sun</div>
                  <h4>No tasks planned for today</h4>
                  <p style={{ fontSize: 13 }}>Plan what needs to be done today to keep your streak going.</p>
                  <button className="btn btn-primary" onClick={() => setShowAddTask(true)}>
                    <Plus size={15} /> Add Today's First Task
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Smart Daily Routine */}
          {activeTab === 'routine' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                padding: '12px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {isWeekend ? 'Weekend routine active' : 'Weekday routine active'}
                  </span>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>
                    {completedRoutinesToday} of {applicableRoutines.length} routine blocks completed today
                  </div>
                </div>
                <div style={{ width: 100 }}>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${routinePct}%` }} />
                  </div>
                </div>
              </div>

              {applicableRoutines.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {applicableRoutines.map(rb => {
                    const isDoneToday = rb.completedDates?.includes(today);
                    return (
                      <motion.div key={rb.id} layout className="glass" style={{
                        display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px',
                        borderLeft: `4px solid ${rb.color || 'var(--primary)'}`,
                        opacity: isDoneToday ? 0.7 : 1
                      }}>
                        <button
                          onClick={() => {
                            toggleRoutineCompletedToday(rb.id, today);
                            if (!isDoneToday) onToast(`Checked off ${rb.title}`, 'success');
                          }}
                          style={{
                            width: 22, height: 22, borderRadius: 6,
                            border: `2px solid ${isDoneToday ? 'var(--success)' : 'var(--border-strong)'}`,
                            background: isDoneToday ? 'var(--success)' : 'transparent',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {isDoneToday && <Check size={13} color="white" strokeWidth={3} />}
                        </button>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 14, fontWeight: 600, color: 'var(--text-primary)',
                            textDecoration: isDoneToday ? 'line-through' : 'none'
                          }}>
                            {rb.title}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'flex', gap: 10, marginTop: 2 }}>
                            <span style={{ fontFamily: 'var(--font-mono)' }}>{rb.startTime} – {rb.endTime}</span>
                            <span style={{ textTransform: 'capitalize' }}>{rb.scheduleType} schedule</span>
                            <span>{rb.category}</span>
                          </div>
                        </div>

                        <button
                          className="btn btn-icon btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => { deleteRoutineBlock(rb.id); onToast('Routine removed', 'info'); }}
                          title="Delete routine block"
                        >
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state glass">
                  <h4>No routines configured</h4>
                  <p style={{ fontSize: 13 }}>Create customizable blocks for wake-up, study, college, exercise, and sleep.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Progress & Daily widgets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Daily Progress Circular Widget */}
          <div className="glass" style={{ padding: 22 }}>
            <h4 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>Today's Progress</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <CircularProgress value={completionPct} size={84} strokeWidth={7} color="var(--primary)">
                <span style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  {completionPct}%
                </span>
              </CircularProgress>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                  {completed.length} of {tasks.length} tasks done
                </div>
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 8 }}>
                  {pending.length} pending · {completed.length} completed
                </div>
              </div>
            </div>

            {/* Quick Habits Widget */}
            {todayHabits.length > 0 && (
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Daily Habits</span>
                  <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{completedHabitsToday}/{todayHabits.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {todayHabits.slice(0, 5).map(h => {
                    const done = h.completions.some(c => c.date === today && c.completed);
                    return (
                      <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          onClick={() => {
                            toggleHabitCompletion(h.id, today);
                            if (!done) onToast(`${h.name} completed.`, 'success');
                          }}
                          style={{
                            width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                            border: `2px solid ${done ? (h.color || 'var(--success)') : 'var(--border-strong)'}`,
                            background: done ? (h.color || 'var(--success)') : 'transparent',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          {done && <Check size={11} color="white" strokeWidth={3} />}
                        </button>
                        <span style={{
                          fontSize: 12, fontWeight: 500,
                          color: done ? 'var(--text-tertiary)' : 'var(--text-primary)',
                          textDecoration: done ? 'line-through' : 'none',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                        }}>
                          {h.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Daily Challenge Card */}
          {gamification.dailyChallenges.length > 0 && (() => {
            const ch = gamification.dailyChallenges.find(c => c.date === today);
            if (!ch) return null;
            return (
              <div className="glass" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Zap size={16} color="var(--warning)" fill="var(--warning)" />
                  <h4 style={{ color: 'var(--text-primary)' }}>Daily Challenge</h4>
                  {ch.completed && <span className="badge badge-success">Earned</span>}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {ch.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 }}>
                  {ch.description}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 700 }}>+{ch.xpReward} XP</span>
                  {!ch.completed && (
                    <button className="btn btn-primary btn-sm"
                      onClick={() => {
                        useStore.getState().completeDailyChallenge(ch.id);
                        onToast(`Daily challenge complete! +${ch.xpReward} XP`, 'success');
                      }}>
                      Claim Reward
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Next Up Events snippet */}
          {timelineTasks.filter(t => t.status === 'pending').slice(0, 3).length > 0 && (
            <div className="glass" style={{ padding: 20 }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: 12 }}>Upcoming Activities</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {timelineTasks.filter(t => t.status === 'pending').slice(0, 3).map(t => (
                  <div key={t.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{
                      width: 4, height: 32, borderRadius: 4,
                      background: CAT_COLORS[t.category] || 'var(--primary)',
                      flexShrink: 0,
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {t.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                        {t.startTime}{t.endTime ? ` – ${t.endTime}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Schedule New Task">
        <TaskForm
          onSubmit={(data) => {
            addTask(data);
            setShowAddTask(false);
            onToast('Task added to schedule!', 'success');
          }}
          onCancel={() => setShowAddTask(false)}
        />
      </Modal>

      {/* Edit Task Modal */}
      <Modal open={!!editTask} onClose={() => setEditTask(null)} title="Edit Task">
        {editTask && (
          <TaskForm
            initial={editTask}
            onSubmit={(data) => {
              updateTask(editTask.id, data);
              setEditTask(null);
              onToast('Task updated successfully!', 'success');
            }}
            onCancel={() => setEditTask(null)}
          />
        )}
      </Modal>

      {/* Routine Block Modal */}
      <Modal open={showRoutineModal} onClose={() => setShowRoutineModal(false)} title="Configure Daily Routine Block">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="label">Routine Title</label>
            <input
              className="input"
              value={routineForm.title}
              onChange={e => setRoutineForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Study hours, College timings, Exercise, Sleep..."
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', width: '100%', marginBottom: 2 }}>Quick templates:</span>
            {ROUTINE_PRESETS.map(p => (
              <button
                key={p.title}
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ fontSize: 11 }}
                onClick={() => setRoutineForm(f => ({ ...f, title: p.title, startTime: p.startTime, endTime: p.endTime, category: p.category as Category, color: p.color }))}
              >
                + {p.title}
              </button>
            ))}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="label">Start Time</label>
              <input
                className="input"
                type="time"
                value={routineForm.startTime}
                onChange={e => setRoutineForm(f => ({ ...f, startTime: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="label">End Time</label>
              <input
                className="input"
                type="time"
                value={routineForm.endTime}
                onChange={e => setRoutineForm(f => ({ ...f, endTime: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="label">Category</label>
              <select
                className="select"
                value={routineForm.category}
                onChange={e => setRoutineForm(f => ({ ...f, category: e.target.value as Category }))}
              >
                <option value="study">Study</option>
                <option value="college">College</option>
                <option value="health">Exercise / Health</option>
                <option value="work">Work / Coding</option>
                <option value="personal">Personal / Sleep</option>
                <option value="other">Break / Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Schedule Mode</label>
              <select
                className="select"
                value={routineForm.scheduleType}
                onChange={e => setRoutineForm(f => ({ ...f, scheduleType: e.target.value as RoutineScheduleType }))}
              >
                <option value="all">Every Day (Recurring)</option>
                <option value="weekday">Weekdays Only (Mon-Fri)</option>
                <option value="weekend">Weekends Only (Sat-Sun)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 10 }}>
            <button className="btn btn-ghost" onClick={() => setShowRoutineModal(false)}>Cancel</button>
            <button
              className="btn btn-primary"
              onClick={() => {
                if (!routineForm.title.trim()) return;
                addRoutineBlock(routineForm);
                setShowRoutineModal(false);
                onToast('Routine block added!', 'success');
              }}
            >
              <Plus size={15} /> Save Routine Block
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
