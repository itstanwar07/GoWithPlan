import { useState } from 'react';
import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, X, Check, Calendar as CalIcon, Clock } from 'lucide-react';
import { useStore } from '../store';
import { format, getCalendarGrid, parseISO, toDateStr } from '../utils/date';
import { todayStr } from '../utils/date';
import Modal from '../components/ui/Modal';
import TaskForm from '../components/ui/TaskForm';
import type { Task } from '../types';

interface Props { onToast: (msg: string, type: 'success'|'error'|'info'|'warning') => void; }

type CalView = 'month' | 'week' | 'day';

const CAT_COLORS: Record<string, string> = {
  study: 'var(--cat-study)', college: 'var(--cat-college)', personal: 'var(--cat-personal)',
  health: 'var(--cat-health)', work: 'var(--cat-work)', other: 'var(--cat-other)',
};

const CalendarPage: FC<Props> = ({ onToast }) => {
  const [view, setView] = useState<CalView>('month');
  const [current, setCurrent] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Task | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [addDate, setAddDate] = useState<string | null>(null);

  const tasks = useStore(s => s.tasks);
  const addTask = useStore(s => s.addTask);
  const deleteTask = useStore(s => s.deleteTask);
  const completeTask = useStore(s => s.completeTask);
  const settings = useStore(s => s.settings);

  const today = todayStr();
  const year = current.getFullYear();
  const month = current.getMonth();

  const grid = getCalendarGrid(year, month, settings.weekStartsOn ?? 1);

  const getTasksForDate = (dateStr: string) => tasks.filter(t => t.date === dateStr);

  const prevMonth = () => setCurrent(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrent(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn btn-icon btn-ghost" onClick={prevMonth} title="Previous month"><ChevronLeft size={16} /></button>
          <h2 style={{ color: 'var(--text-primary)', minWidth: 180, textAlign: 'center' }}>
            {format(current, 'MMMM yyyy')}
          </h2>
          <button className="btn btn-icon btn-ghost" onClick={nextMonth} title="Next month"><ChevronRight size={16} /></button>
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrent(new Date())}>Today</button>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {(['month','week','day'] as CalView[]).map(v => (
            <button key={v} className={`btn btn-sm ${view === v ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setView(v)}>
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
          <button className="btn btn-primary btn-sm" onClick={() => { setAddDate(today); setShowAddTask(true); }}>
            <Plus size={14} /> Add Event
          </button>
        </div>
      </div>

      {/* Month View */}
      {view === 'month' && (
        <div className="glass" style={{ padding: 18, overflow: 'hidden' }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
            {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 700, padding: '4px 0', textTransform: 'uppercase' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {grid.map(day => {
              const dateStr = toDateStr(day);
              const isCurrentMonth = day.getMonth() === month;
              const isToday = dateStr === today;
              const isSelected = dateStr === selectedDate;
              const dayTasks = getTasksForDate(dateStr);

              return (
                <motion.div key={dateStr}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                  style={{
                    minHeight: 88,
                    padding: '8px 6px',
                    background: isSelected ? 'var(--primary-light)' : isToday ? 'rgba(99,102,241,0.06)' : 'transparent',
                    border: `1px solid ${isSelected ? 'var(--primary)' : isToday ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 10,
                    cursor: 'pointer',
                    opacity: isCurrentMonth ? 1 : 0.35,
                    display: 'flex', flexDirection: 'column',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', marginBottom: 4,
                    background: isToday ? 'var(--primary)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: isToday ? 800 : 500,
                    color: isToday ? 'white' : isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                  }}>
                    {format(day, 'd')}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, overflow: 'hidden' }}>
                    {dayTasks.slice(0, 3).map(t => (
                      <div key={t.id}
                        onClick={e => { e.stopPropagation(); setSelectedEvent(t); }}
                        style={{
                          fontSize: 10, padding: '2px 5px', borderRadius: 4,
                          background: `${CAT_COLORS[t.category] || 'var(--primary)'}22`,
                          borderLeft: `2.5px solid ${CAT_COLORS[t.category] || 'var(--primary)'}`,
                          color: 'var(--text-primary)', overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          textDecoration: t.status === 'completed' ? 'line-through' : 'none',
                          opacity: t.status === 'completed' ? 0.6 : 1,
                          fontWeight: 500,
                        }}>
                        {t.startTime && <span style={{ opacity: 0.7, marginRight: 2 }}>{t.startTime}</span>}
                        {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div style={{ fontSize: 9, color: 'var(--text-tertiary)', textAlign: 'center', fontWeight: 600 }}>
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week / Day View fallback */}
      {view !== 'month' && (
        <div className="glass" style={{ padding: 28, textAlign: 'center' }}>
          <CalIcon size={36} color="var(--primary)" style={{ margin: '0 auto 12px' }} />
          <h4 style={{ color: 'var(--text-primary)', marginBottom: 6 }}>
            {view === 'week' ? 'Weekly Timeline' : 'Daily Schedule View'}
          </h4>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
            You can manage daily and weekly routines seamlessly directly inside My Day and My Week.
          </p>
          <button className="btn btn-primary" onClick={() => setView('month')}>
            Return to Month View
          </button>
        </div>
      )}

      {/* Selected Day Panel */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass"
            style={{ padding: 20, overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h4 style={{ color: 'var(--text-primary)' }}>
                {format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy')}
              </h4>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm"
                  onClick={() => { setAddDate(selectedDate); setShowAddTask(true); }}>
                  <Plus size={13} /> Add Task
                </button>
                <button className="btn btn-icon btn-ghost btn-sm" onClick={() => setSelectedDate(null)}>
                  <X size={14} />
                </button>
              </div>
            </div>

            {selectedDateTasks.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                No tasks scheduled for this day yet. Click "+ Add Task" to plan activities.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedDateTasks.sort((a,b) => (a.startTime||'').localeCompare(b.startTime||'')).map(task => (
                  <div key={task.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 14px',
                    background: 'var(--bg-secondary)',
                    borderRadius: 10,
                    borderLeft: `4px solid ${CAT_COLORS[task.category] || 'var(--primary)'}`,
                    opacity: task.status === 'completed' ? 0.6 : 1,
                  }}>
                    <button onClick={() => completeTask(task.id)}
                      style={{
                        width: 20, height: 20, borderRadius: '50%',
                        border: `2px solid ${task.status === 'completed' ? 'var(--success)' : (CAT_COLORS[task.category] || 'var(--primary)')}`,
                        background: task.status === 'completed' ? 'var(--success)' : 'transparent',
                        cursor: 'pointer', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                      {task.status === 'completed' && <Check size={10} color="white" strokeWidth={3} />}
                    </button>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', textDecoration: task.status === 'completed' ? 'line-through' : 'none' }}>
                        {task.title}
                      </div>
                      {task.startTime && (
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={10} /> {task.startTime}{task.endTime ? ` – ${task.endTime}` : ''}
                        </div>
                      )}
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: CAT_COLORS[task.category] || 'var(--primary)' }}>
                      {task.category}
                    </span>
                    <button className="btn btn-icon btn-ghost btn-sm" style={{ color: 'var(--danger)' }}
                      onClick={() => { deleteTask(task.id); onToast('Task removed', 'info'); }}>
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Event Detail Modal */}
      <Modal open={!!selectedEvent} onClose={() => setSelectedEvent(null)} title="Event Details">
        {selectedEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 12, height: 40, borderRadius: 4,
                background: CAT_COLORS[selectedEvent.category] || 'var(--primary)',
              }} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{selectedEvent.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {selectedEvent.date} {selectedEvent.startTime && `· ${selectedEvent.startTime}`}
                </div>
              </div>
            </div>
            {selectedEvent.description && (
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {selectedEvent.description}
              </p>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{selectedEvent.category}</span>
              <span className="badge badge-warning">{selectedEvent.priority} priority</span>
              <span className={`badge ${selectedEvent.status === 'completed' ? 'badge-success' : 'badge-info'}`}>
                {selectedEvent.status}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 10 }}>
              {selectedEvent.status !== 'completed' && (
                <button className="btn btn-success btn-sm" onClick={() => {
                  completeTask(selectedEvent.id);
                  setSelectedEvent(null);
                  onToast('Task completed.', 'success');
                }}>
                  Mark Complete
                </button>
              )}
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}
                onClick={() => {
                  deleteTask(selectedEvent.id);
                  setSelectedEvent(null);
                  onToast('Task deleted', 'info');
                }}>
                Delete Event
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Schedule Event">
        {addDate && (
          <TaskForm
            initial={{ date: addDate }}
            onSubmit={(data) => {
              addTask(data);
              setShowAddTask(false);
              onToast('Event added to calendar!', 'success');
            }}
            onCancel={() => setShowAddTask(false)}
          />
        )}
      </Modal>
    </div>
  );
};

export default CalendarPage;
