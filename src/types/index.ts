// ─── Core Types ──────────────────────────────────────────────────────────────

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Category = 'study' | 'college' | 'personal' | 'health' | 'work' | 'other';
export type TaskStatus = 'pending' | 'completed' | 'missed' | 'skipped' | 'carried';
export type RepeatType = 'none' | 'daily' | 'weekdays' | 'weekends' | 'weekly' | 'monthly';
export type ViewMode = 'month' | 'week' | 'day';
export type Theme = 'light' | 'dark';
export type Page =
  | 'overview'
  | 'my-week'
  | 'my-day'
  | 'study'
  | 'attendance'
  | 'habits'
  | 'calendar'
  | 'analytics'
  | 'notes'
  | 'settings';

// ─── Task ────────────────────────────────────────────────────────────────────

export type Reminder = {
  id: string;
  minutesBefore: number;
  customTime?: string;
  sent: boolean;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  category: Category;
  priority: Priority;
  status: TaskStatus;
  repeat: RepeatType;
  reminders: Reminder[];
  tags: string[];
  subjectId?: string;
  habitId?: string;
  xpReward: number;
  originalDate?: string;
  carriedFromId?: string;
  daysOverdue: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
};

// ─── Routine ─────────────────────────────────────────────────────────────────

export type RoutineScheduleType = 'all' | 'weekday' | 'weekend';

export type RoutineBlock = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: Category;
  color: string;
  scheduleType: RoutineScheduleType;
  completedDates: string[]; // YYYY-MM-DD
};

// ─── Study ───────────────────────────────────────────────────────────────────

export type Topic = {
  id: string;
  name: string;
  completed: boolean;
  studiedMinutes: number;
  notes?: string;
};

export type Chapter = {
  id: string;
  name: string;
  topics: Topic[];
  completed: boolean;
};

export type Subject = {
  id: string;
  name: string;
  color: string;
  targetHoursPerWeek: number;
  studiedHoursTotal: number;
  chapters: Chapter[];
  createdAt: string;
};

export type StudySession = {
  id: string;
  subjectId: string;
  date: string;
  plannedMinutes: number;
  actualMinutes: number;
  mode: 'normal' | 'pomodoro';
  notes?: string;
  completedAt?: string;
};

export type PomodoroConfig = {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
};

// ─── Attendance ───────────────────────────────────────────────────────────────

export type AttendanceStatus = 'present' | 'absent' | 'cancelled' | 'holiday';

export type AttendanceRecord = {
  id: string;
  subjectId: string;
  date: string;
  status: AttendanceStatus;
  note?: string;
};

export type AttendanceSubject = {
  id: string;
  name: string;
  color: string;
  targetPercentage: number;
  totalClasses: number;
  classesPerWeek: number;
  createdAt: string;
};

// ─── Habits ───────────────────────────────────────────────────────────────────

export type HabitFrequency = 'daily' | 'weekly' | 'custom';

export type HabitCompletion = {
  date: string;
  completed: boolean;
  value?: number;
};

export type Habit = {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  targetDays: number[];
  targetValue?: number;
  unit?: string;
  completions: HabitCompletion[];
  currentStreak: number;
  longestStreak: number;
  xpPerCompletion: number;
  createdAt: string;
};

// ─── Calendar Event ───────────────────────────────────────────────────────────

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  allDay: boolean;
  category: Category;
  color: string;
  repeat: RepeatType;
  reminders: Reminder[];
  createdAt: string;
};

// ─── Notes ────────────────────────────────────────────────────────────────────

export type Note = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  color: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
};

// ─── Gamification ─────────────────────────────────────────────────────────────

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt?: string;
  condition: string;
};

export type DailyChallenge = {
  id: string;
  date: string;
  title: string;
  description: string;
  xpReward: number;
  completed: boolean;
};

export type GamificationState = {
  xp: number;
  level: number;
  xpToNextLevel: number;
  badges: Badge[];
  dailyChallenges: DailyChallenge[];
  studyStreak: number;
  taskStreak: number;
  longestStudyStreak: number;
  longestTaskStreak: number;
  totalTasksCompleted: number;
  totalStudyMinutes: number;
};

// ─── App Settings ─────────────────────────────────────────────────────────────

export type NotificationSettings = {
  enabled: boolean;
  permission: NotificationPermission | 'default';
  dailyPlanningReminder: boolean;
  dailyPlanningTime: string;
  endOfDayReview: boolean;
  endOfDayTime: string;
  weeklyPlanningReminder: boolean;
  weeklyPlanningDay: number;
  weeklyPlanningTime: string;
  habitReminders: boolean;
  studyReminders: boolean;
};

export type AppSettings = {
  theme: Theme;
  userName: string;
  avatarInitials: string;
  pomodoroConfig: PomodoroConfig;
  notifications: NotificationSettings;
  weekStartsOn: 0 | 1;
  timezone: string;
  reducedMotion: boolean;
  compactMode: boolean;
  defaultPriority: Priority;
  defaultCategory: Category;
};

// ─── Weekly ───────────────────────────────────────────────────────────────────

export type WeeklyGoal = {
  id: string;
  weekStart: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

export type WeeklyReview = {
  weekStart: string;
  tasksPlanned: number;
  tasksCompleted: number;
  tasksMissed: number;
  tasksRescheduled: number;
  studyMinutes: number;
  avgAttendance: number;
  habitConsistency: number;
  goalsAchieved: number;
  goalsTotal: number;
  generatedAt: string;
};
