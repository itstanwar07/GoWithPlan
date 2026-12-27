import type { Task } from '../types';
import { toDateStr, todayStr } from './date';

export type DailyAttendanceStatus = 'present' | 'missed' | 'pending' | 'upcoming';

export type DailyAttendanceDay = {
  date: string;
  status: DailyAttendanceStatus;
  plannedTasks: number;
  completedTasks: number;
};

export const getDailyTaskAttendance = (
  tasks: Task[],
  throughDate = todayStr(),
): DailyAttendanceDay[] => {
  const days = new Map<string, { plannedTasks: number; completedTasks: number }>();
  const getDay = (date: string) => {
    const existing = days.get(date);
    if (existing) return existing;
    const day = { plannedTasks: 0, completedTasks: 0 };
    days.set(date, day);
    return day;
  };

  tasks.forEach(task => {
    getDay(task.date).plannedTasks += 1;
    if (task.status !== 'completed') return;

    const completedAt = task.completedAt ? new Date(task.completedAt) : null;
    const completionDate = completedAt && Number.isFinite(completedAt.getTime())
      ? toDateStr(completedAt)
      : task.date;
    getDay(completionDate).completedTasks += 1;
  });

  return [...days.entries()]
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, counts]) => ({
      date,
      ...counts,
      status: counts.completedTasks > 0
        ? 'present'
        : date > throughDate
          ? 'upcoming'
          : date === throughDate
            ? 'pending'
            : 'missed',
    }));
};
