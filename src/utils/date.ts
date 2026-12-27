import {
  format, parseISO, isToday, isTomorrow, isYesterday,
  startOfWeek, endOfWeek, eachDayOfInterval,
  differenceInCalendarDays, isBefore, isAfter, isSameDay,
  addDays, subDays, startOfMonth, endOfMonth, getDay,
  formatDistanceToNow
} from 'date-fns';

export const toDateStr = (d: Date) => format(d, 'yyyy-MM-dd');
export const toTimeStr = (d: Date) => format(d, 'HH:mm');
export const fromDateStr = (s: string) => parseISO(s);

export const todayStr = () => toDateStr(new Date());
export const tomorrowStr = () => toDateStr(addDays(new Date(), 1));

export const getWeekDays = (date: Date, weekStartsOn: 0 | 1 = 1) => {
  const start = startOfWeek(date, { weekStartsOn });
  const end = endOfWeek(date, { weekStartsOn });
  return eachDayOfInterval({ start, end });
};

export const getDayLabel = (date: Date): string => {
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEE, MMM d');
};

export const getGreeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 20) return 'Good evening';
  return 'Good night';
};

export const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const minutesToTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const getDaysOverdue = (dateStr: string): number => {
  const today = new Date();
  const date = parseISO(dateStr);
  const diff = differenceInCalendarDays(today, date);
  return Math.max(0, diff);
};

export const isOverdue = (dateStr: string): boolean => {
  return getDaysOverdue(dateStr) > 0;
};

export const isMissed = (dateStr: string): boolean => {
  const today = new Date();
  const date = parseISO(dateStr);
  return isBefore(date, today) && !isToday(date);
};

export const getMonthDays = (year: number, month: number) => {
  const start = startOfMonth(new Date(year, month));
  const end = endOfMonth(new Date(year, month));
  return eachDayOfInterval({ start, end });
};

export const getCalendarGrid = (year: number, month: number, weekStartsOn: 0 | 1 = 1) => {
  const firstDay = startOfMonth(new Date(year, month));
  const lastDay = endOfMonth(new Date(year, month));
  const start = startOfWeek(firstDay, { weekStartsOn });
  const end = endOfWeek(lastDay, { weekStartsOn });
  return eachDayOfInterval({ start, end });
};

export const getWeekNumber = (date: Date): number => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const diff = differenceInCalendarDays(date, start);
  return Math.floor(diff / 7) + 1;
};

export const motivationalMessages = [
  "Small steps every day lead to big results.",
  "You don't have to be perfect, just consistent.",
  "Focus on progress, not perfection.",
  "Every completed task is a step forward.",
  "Your future self will thank you for today's effort.",
  "Discipline is choosing between what you want now and what you want most.",
  "Start where you are. Use what you have. Do what you can.",
  "One day at a time. One task at a time.",
  "Consistency beats intensity every single time.",
  "The secret of getting ahead is getting started.",
];

export const getDailyMessage = (): string => {
  const idx = new Date().getDate() % motivationalMessages.length;
  return motivationalMessages[idx];
};

export { format, parseISO, isToday, isSameDay, addDays, subDays, isBefore, isAfter,
  startOfWeek, endOfWeek, formatDistanceToNow, getDay, differenceInCalendarDays };
