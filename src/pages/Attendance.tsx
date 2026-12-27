import { useMemo, useState } from 'react';
import type { FC } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Check, ChevronLeft, ChevronRight, CircleCheck, Clock3, X } from 'lucide-react';
import { useStore } from '../store';
import { format, getMonthDays, todayStr, toDateStr } from '../utils/date';
import { getDailyTaskAttendance } from '../utils/attendance';

const Attendance: FC = () => {
  const tasks = useStore(state => state.tasks);
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const today = todayStr();
  const attendanceDays = useMemo(() => getDailyTaskAttendance(tasks, today), [tasks, today]);
  const attendanceByDate = new Map(attendanceDays.map(day => [day.date, day]));
  const recordedDays = attendanceDays.filter(day => day.status === 'present' || day.status === 'missed');
  const presentDays = recordedDays.filter(day => day.status === 'present').length;
  const missedDays = recordedDays.length - presentDays;
  const attendanceRate = recordedDays.length ? Math.round((presentDays / recordedDays.length) * 100) : null;
  const todayAttendance = attendanceByDate.get(today);
  const monthDays = getMonthDays(calMonth.year, calMonth.month);
  const monthAttendance = attendanceDays.filter(day =>
    day.date.slice(0, 7) === `${calMonth.year}-${String(calMonth.month + 1).padStart(2, '0')}`,
  );
  const monthPresent = monthAttendance.filter(day => day.status === 'present').length;
  const monthCompletedTasks = monthAttendance.reduce((total, day) => total + day.completedTasks, 0);

  const moveMonth = (amount: number) => {
    setCalMonth(current => {
      const next = new Date(current.year, current.month + amount, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const statusColor = (status: string | undefined) => {
    if (status === 'present') return 'var(--success)';
    if (status === 'missed') return 'var(--danger)';
    if (status === 'pending') return 'var(--warning)';
    return 'var(--text-tertiary)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h2 style={{ color: 'var(--text-primary)' }}>Daily Attendance</h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
          Your progress is recorded automatically when you complete a task.
        </p>
      </div>

      <div className="glass" style={{
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        border: '1px solid var(--primary-glow)',
        background: 'linear-gradient(110deg, var(--primary-light), var(--glass-bg))',
      }}>
        <CircleCheck size={19} color="var(--primary)" />
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.5 }}>
          Complete at least one task in a day to mark it present. A day with planned tasks and no completed tasks is marked missed after the day ends.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
        {[
          { label: 'Attendance rate', value: attendanceRate === null ? '—' : `${attendanceRate}%`, icon: CircleCheck, color: 'var(--primary)', detail: `${recordedDays.length} days recorded` },
          { label: 'Present days', value: String(presentDays), icon: Check, color: 'var(--success)', detail: 'At least one task completed' },
          { label: 'Missed days', value: String(missedDays), icon: X, color: 'var(--danger)', detail: 'Planned tasks left incomplete' },
          {
            label: 'Today',
            value: todayAttendance?.status === 'present'
              ? 'Present'
              : todayAttendance?.status === 'pending'
                ? 'In progress'
                : todayAttendance?.status === 'missed'
                  ? 'Missed'
                  : 'No tasks yet',
            icon: Clock3,
            color: statusColor(todayAttendance?.status),
            detail: todayAttendance
              ? `${todayAttendance.completedTasks} completed today · ${todayAttendance.plannedTasks} planned`
              : 'Add a task to begin tracking',
          },
        ].map(({ label, value, icon: Icon, color, detail }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className="glass"
            style={{ padding: 18 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color }}>
              <Icon size={16} />
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
            </div>
            <div style={{ fontSize: 25, fontWeight: 800, color: 'var(--text-primary)', marginTop: 10 }}>{value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>{detail}</div>
          </motion.div>
        ))}
      </div>

      <section className="glass" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarDays size={19} color="var(--primary)" />
            <div>
              <h3 style={{ color: 'var(--text-primary)' }}>Your activity calendar</h3>
              <p style={{ color: 'var(--text-tertiary)', fontSize: 11, marginTop: 3 }}>
                {monthPresent} present days · {monthCompletedTasks} tasks completed
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => moveMonth(-1)} aria-label="Previous month">
              <ChevronLeft size={17} />
            </button>
            <span style={{ minWidth: 120, textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
              {format(new Date(calMonth.year, calMonth.month, 1), 'MMMM yyyy')}
            </span>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => moveMonth(1)} aria-label="Next month">
              <ChevronRight size={17} />
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, marginBottom: 8 }}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
              {day}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6 }}>
          {Array((monthDays[0].getDay() + 6) % 7).fill(null).map((_, index) => (
            <div key={`offset-${index}`} />
          ))}
          {monthDays.map(day => {
            const date = toDateStr(day);
            const attendance = attendanceByDate.get(date);
            const color = statusColor(attendance?.status);
            const isToday = date === today;
            const label = attendance?.status === 'present'
              ? `${attendance.completedTasks} tasks completed`
              : attendance?.status === 'missed'
                ? 'Planned tasks were not completed'
                : attendance?.status === 'pending'
                  ? 'Complete a task to mark today present'
                  : attendance?.status === 'upcoming'
                    ? `${attendance.plannedTasks} planned tasks`
                    : 'No tasks planned';

            return (
              <div
                key={date}
                title={`${format(day, 'MMMM d')}: ${label}`}
                aria-label={`${format(day, 'MMMM d')}: ${label}`}
                style={{
                  minHeight: 48,
                  padding: '6px 3px',
                  borderRadius: 9,
                  border: `1px ${attendance?.status === 'upcoming' ? 'dashed' : 'solid'} ${isToday ? 'var(--primary)' : attendance ? color : 'var(--border)'}`,
                  background: attendance?.status === 'present'
                    ? 'var(--success-light)'
                    : attendance?.status === 'missed'
                      ? 'var(--danger-light)'
                      : attendance?.status === 'pending'
                        ? 'var(--warning-light)'
                        : 'var(--glass-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: isToday ? 800 : 600, color: 'var(--text-primary)' }}>
                  {format(day, 'd')}
                </span>
                {attendance && (
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: color }} />
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 16, fontSize: 11, color: 'var(--text-secondary)' }}>
          {[
            { label: 'Present', color: 'var(--success)' },
            { label: 'Missed', color: 'var(--danger)' },
            { label: 'In progress', color: 'var(--warning)' },
            { label: 'Upcoming', color: 'var(--text-tertiary)' },
          ].map(item => (
            <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Attendance;
