import type { Task } from '../types';
import { timeToMinutes } from './date';

// ─── Permission ───────────────────────────────────────────────────────────────

export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!('Notification' in window)) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return await Notification.requestPermission();
};

export const canNotify = (): boolean =>
  'Notification' in window && Notification.permission === 'granted';

// ─── Send ─────────────────────────────────────────────────────────────────────

export const sendNotification = (title: string, body: string, tag?: string) => {
  if (!canNotify()) return;
  try {
    const n = new Notification(title, {
      body,
      tag: tag || title,
      icon: '/gowithplan-mark.png',
      badge: '/gowithplan-mark.png',
      requireInteraction: false,
    });
    setTimeout(() => n.close(), 8000);
  } catch {
    // Silently fail if blocked or running in restricted sandbox
  }
};

// ─── Scheduled Reminder Storage ───────────────────────────────────────────────

interface ScheduledReminder {
  taskId: string;
  reminderId: string;
  fireAt: number; // timestamp ms
  title: string;
  body: string;
  sent: boolean;
}

const STORAGE_KEY = 'planner_scheduled_reminders';

export const loadScheduledReminders = (): ScheduledReminder[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

export const saveScheduledReminders = (reminders: ScheduledReminder[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
};

export const scheduleTaskReminders = (task: Task) => {
  if (!task.startTime || !task.date) return;
  const existing = loadScheduledReminders().filter(r => r.taskId !== task.id);
  const taskTimeMinutes = timeToMinutes(task.startTime);
  const [year, month, day] = task.date.split('-').map(Number);

  const newReminders: ScheduledReminder[] = task.reminders
    .filter(r => !r.sent)
    .map(r => {
      const fireMinutes = r.minutesBefore === -1
        ? (r.customTime ? timeToMinutes(r.customTime) : taskTimeMinutes)
        : taskTimeMinutes - r.minutesBefore;
      const fireDate = new Date(year, month - 1, day, Math.floor(fireMinutes / 60), fireMinutes % 60, 0, 0);
      const label = r.minutesBefore === 0
        ? 'Starting now'
        : r.minutesBefore > 0
        ? `In ${r.minutesBefore} minutes`
        : 'Custom reminder';
      return {
        taskId: task.id,
        reminderId: r.id,
        fireAt: fireDate.getTime(),
        title: task.title,
        body: `${label} · ${task.startTime}`,
        sent: false,
      };
    })
    .filter(r => r.fireAt > Date.now());

  saveScheduledReminders([...existing, ...newReminders]);
};

export const removeTaskReminders = (taskId: string) => {
  const existing = loadScheduledReminders().filter(r => r.taskId !== taskId);
  saveScheduledReminders(existing);
};

// ─── Polling Check (called every minute) ─────────────────────────────────────

export const checkAndFireReminders = () => {
  if (!canNotify()) return;
  const now = Date.now();
  const reminders = loadScheduledReminders();
  let changed = false;

  reminders.forEach(r => {
    if (!r.sent && r.fireAt <= now && r.fireAt > now - 120_000) {
      sendNotification(r.title, r.body, `${r.taskId}-${r.reminderId}`);
      r.sent = true;
      changed = true;
    }
  });

  // Clean up old sent reminders
  const cleaned = reminders.filter(r => !r.sent || r.fireAt > now - 86_400_000);
  if (changed || cleaned.length !== reminders.length) {
    saveScheduledReminders(cleaned);
  }
};

// ─── Today's Briefing ─────────────────────────────────────────────────────────

export const sendDailyBriefing = (taskCount: number, studyMinutes: number) => {
  sendNotification(
    'Good morning — here is your day.',
    `${taskCount} tasks planned · ${Math.round(studyMinutes / 60)}h of study scheduled.`,
    'daily-briefing'
  );
};
