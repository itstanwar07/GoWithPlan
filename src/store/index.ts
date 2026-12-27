import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type {
  Task, Subject, StudySession, AttendanceSubject, AttendanceRecord,
  Habit, HabitCompletion, CalendarEvent, Note, AppSettings, GamificationState,
  WeeklyGoal, WeeklyReview, RoutineBlock, Chapter, Topic,
  RepeatType
} from '../types';
import { todayStr, toDateStr, addDays, getDaysOverdue } from '../utils/date';
import { scheduleTaskReminders, removeTaskReminders } from '../utils/notifications';
import { checkBadges, generateDailyChallenge, ALL_BADGES } from '../utils/gamification';
import { getDailyTaskAttendance } from '../utils/attendance';

// ─── Default Settings ─────────────────────────────────────────────────────────

const defaultSettings: AppSettings = {
  theme: 'light',
  userName: 'Your Name',
  avatarInitials: 'YN',
  pomodoroConfig: {
    workMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    cyclesBeforeLongBreak: 4,
  },
  notifications: {
    enabled: true,
    permission: 'default',
    dailyPlanningReminder: true,
    dailyPlanningTime: '08:00',
    endOfDayReview: true,
    endOfDayTime: '21:00',
    weeklyPlanningReminder: true,
    weeklyPlanningDay: 0,
    weeklyPlanningTime: '09:00',
    habitReminders: true,
    studyReminders: true,
  },
  weekStartsOn: 1,
  timezone: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'UTC'; } })(),
  reducedMotion: (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })(),
  compactMode: false,
  defaultPriority: 'medium',
  defaultCategory: 'study',
};

const defaultGamification: GamificationState = {
  xp: 0,
  level: 1,
  xpToNextLevel: 100,
  badges: ALL_BADGES.map(b => ({ ...b, earnedAt: undefined })),
  dailyChallenges: [],
  studyStreak: 0,
  taskStreak: 0,
  longestStudyStreak: 0,
  longestTaskStreak: 0,
  totalTasksCompleted: 0,
  totalStudyMinutes: 0,
};

// ─── Empty production state ────────────────────────────────────────────────────

const initialTasks: Task[] = [];
const initialRoutineBlocks: RoutineBlock[] = [];
const initialSubjects: Subject[] = [];
const initialAttendanceSubjects: AttendanceSubject[] = [];
const initialAttendanceRecords: AttendanceRecord[] = [];
const initialHabits: Habit[] = [];
const initialNotes: Note[] = [];
const initialWeeklyGoals: WeeklyGoal[] = [];

// ─── Store Interface ──────────────────────────────────────────────────────────

interface AppStore {
  // Data
  tasks: Task[];
  routineBlocks: RoutineBlock[];
  subjects: Subject[];
  studySessions: StudySession[];
  attendanceSubjects: AttendanceSubject[];
  attendanceRecords: AttendanceRecord[];
  habits: Habit[];
  calendarEvents: CalendarEvent[];
  notes: Note[];
  weeklyGoals: WeeklyGoal[];
  weeklyReviews: WeeklyReview[];
  settings: AppSettings;
  gamification: GamificationState;

  // UI State
  activePage: string;
  sidebarOpen: boolean;
  lastOpenedDate: string;

  // Settings
  updateSettings: (s: Partial<AppSettings>) => void;
  setTheme: (t: 'light' | 'dark') => void;
  setActivePage: (p: string) => void;
  setSidebarOpen: (v: boolean) => void;

  // Tasks
  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'daysOverdue'>) => string;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  skipTask: (id: string) => void;
  rescheduleTask: (id: string, newDate: string) => void;
  duplicateTask: (id: string) => void;
  getTasksForDate: (date: string) => Task[];
  getMissedTasks: () => Task[];
  carryForwardMissedTasks: () => void;

  // Routine
  addRoutineBlock: (b: Omit<RoutineBlock, 'id' | 'completedDates'>) => void;
  updateRoutineBlock: (id: string, b: Partial<RoutineBlock>) => void;
  deleteRoutineBlock: (id: string) => void;
  toggleRoutineCompletedToday: (id: string, date: string) => void;

  // Study
  addSubject: (s: Omit<Subject, 'id' | 'createdAt' | 'studiedHoursTotal'>) => void;
  updateSubject: (id: string, s: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addChapter: (subjectId: string, name: string) => void;
  deleteChapter: (subjectId: string, chapterId: string) => void;
  addTopic: (subjectId: string, chapterId: string, name: string) => void;
  toggleTopic: (subjectId: string, chapterId: string, topicId: string) => void;
  deleteTopic: (subjectId: string, chapterId: string, topicId: string) => void;
  addStudySession: (s: Omit<StudySession, 'id'>) => void;
  updateStudySession: (id: string, s: Partial<StudySession>) => void;
  deleteStudySession: (id: string) => void;
  completeStudySession: (id: string, actualMinutes: number) => void;

  // Attendance
  addAttendanceSubject: (s: Omit<AttendanceSubject, 'id' | 'createdAt'>) => void;
  updateAttendanceSubject: (id: string, s: Partial<AttendanceSubject>) => void;
  deleteAttendanceSubject: (id: string) => void;
  markAttendance: (subjectId: string, date: string, status: AttendanceRecord['status'], note?: string) => void;
  deleteAttendanceRecord: (subjectId: string, date: string) => void;
  getAttendanceStats: (subjectId: string) => { total: number; present: number; absent: number; percentage: number; needed: number; canMiss: number };

  // Habits
  addHabit: (h: Omit<Habit, 'id' | 'completions' | 'currentStreak' | 'longestStreak' | 'createdAt'>) => void;
  updateHabit: (id: string, h: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitCompletion: (habitId: string, date: string) => void;
  getHabitStreak: (habitId: string) => number;

  // Calendar Events
  addCalendarEvent: (e: Omit<CalendarEvent, 'id' | 'createdAt'>) => void;
  updateCalendarEvent: (id: string, e: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;
  getEventsForDate: (date: string) => CalendarEvent[];

  // Notes
  addNote: (n: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, n: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  // Weekly Goals
  addWeeklyGoal: (g: Omit<WeeklyGoal, 'id' | 'createdAt'>) => void;
  toggleWeeklyGoal: (id: string) => void;
  deleteWeeklyGoal: (id: string) => void;

  // Weekly Reviews
  generateWeeklyReview: (weekStart: string) => WeeklyReview;

  // Gamification
  addXP: (amount: number) => void;
  completeDailyChallenge: (id: string) => void;
  ensureDailyChallenge: () => void;

  // Carry-forward check on open
  checkDayTransition: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      tasks: initialTasks,
      routineBlocks: initialRoutineBlocks,
      subjects: initialSubjects,
      studySessions: [],
      attendanceSubjects: initialAttendanceSubjects,
      attendanceRecords: initialAttendanceRecords,
      habits: initialHabits,
      calendarEvents: [],
      notes: initialNotes,
      weeklyGoals: initialWeeklyGoals,
      weeklyReviews: [],
      settings: defaultSettings,
      gamification: defaultGamification,
      activePage: 'overview',
      sidebarOpen: false,
      lastOpenedDate: todayStr(),

      // ─── Settings ──────────────────────────────────────────────────────────

      updateSettings: (s) => set(state => ({ settings: { ...state.settings, ...s } })),

      setTheme: (theme) => set(state => ({
        settings: { ...state.settings, theme }
      })),

      setActivePage: (page) => set({ activePage: page }),
      setSidebarOpen: (v) => set({ sidebarOpen: v }),

      // ─── Tasks ──────────────────────────────────────────────────────────────

      addTask: (taskData) => {
        const id = uuid();
        const now = new Date().toISOString();
        const task: Task = {
          ...taskData,
          id,
          daysOverdue: 0,
          createdAt: now,
          updatedAt: now,
        };
        scheduleTaskReminders(task);
        set(state => ({ tasks: [...state.tasks, task] }));
        return id;
      },

      updateTask: (id, updates) => {
        set(state => ({
          tasks: state.tasks.map(t =>
            t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
          )
        }));
        const task = get().tasks.find(t => t.id === id);
        if (task) scheduleTaskReminders({ ...task, ...updates } as Task);
      },

      deleteTask: (id) => {
        removeTaskReminders(id);
        set(state => ({ tasks: state.tasks.filter(t => t.id !== id) }));
      },

      completeTask: (id) => {
        const task = get().tasks.find(t => t.id === id);
        if (!task) return;
        set(state => ({
          tasks: state.tasks.map(t =>
            t.id === id
              ? { ...t, status: 'completed', completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
              : t
          )
        }));
        get().addXP(task.xpReward || 20);
        set(state => ({
          gamification: {
            ...state.gamification,
            totalTasksCompleted: state.gamification.totalTasksCompleted + 1,
          }
        }));
        // Handle recurring task
        if (task.repeat !== 'none') {
          const nextDate = getNextRecurringDate(task.date, task.repeat);
          if (nextDate) {
            get().addTask({
              ...task,
              date: nextDate,
              status: 'pending',
              completedAt: undefined,
            });
          }
        }
      },

      skipTask: (id) => {
        set(state => ({
          tasks: state.tasks.map(t =>
            t.id === id ? { ...t, status: 'skipped', updatedAt: new Date().toISOString() } : t
          )
        }));
      },

      rescheduleTask: (id, newDate) => {
        set(state => ({
          tasks: state.tasks.map(t =>
            t.id === id
              ? { ...t, date: newDate, status: 'pending', daysOverdue: 0, updatedAt: new Date().toISOString() }
              : t
          )
        }));
      },

      duplicateTask: (id) => {
        const original = get().tasks.find(t => t.id === id);
        if (!original) return;
        const now = new Date().toISOString();
        const copy: Task = {
          ...original,
          id: uuid(),
          title: `${original.title} (Copy)`,
          status: 'pending',
          completedAt: undefined,
          daysOverdue: 0,
          createdAt: now,
          updatedAt: now,
        };
        scheduleTaskReminders(copy);
        set(state => ({ tasks: [...state.tasks, copy] }));
      },

      getTasksForDate: (date) => get().tasks.filter(t => t.date === date),

      getMissedTasks: () => {
        const today = todayStr();
        return get().tasks.filter(t =>
          (t.status === 'pending' || t.status === 'missed') &&
          t.date < today
        ).map(t => ({ ...t, daysOverdue: getDaysOverdue(t.date) }));
      },

      carryForwardMissedTasks: () => {
        const today = todayStr();
        const missed = get().tasks.filter(t =>
          t.status === 'pending' &&
          t.date < today
        );
        set(state => ({
          tasks: state.tasks.map(t =>
            missed.find(m => m.id === t.id)
              ? { ...t, status: 'missed', daysOverdue: getDaysOverdue(t.date) }
              : t
          )
        }));
      },

      // ─── Routine ───────────────────────────────────────────────────────────

      addRoutineBlock: (b) => set(state => ({
        routineBlocks: [...state.routineBlocks, { ...b, id: uuid(), completedDates: [] }]
      })),

      updateRoutineBlock: (id, b) => set(state => ({
        routineBlocks: state.routineBlocks.map(rb => rb.id === id ? { ...rb, ...b } : rb)
      })),

      deleteRoutineBlock: (id) => set(state => ({
        routineBlocks: state.routineBlocks.filter(rb => rb.id !== id)
      })),

      toggleRoutineCompletedToday: (id, date) => {
        set(state => ({
          routineBlocks: state.routineBlocks.map(rb => {
            if (rb.id !== id) return rb;
            const completed = rb.completedDates.includes(date);
            return {
              ...rb,
              completedDates: completed
                ? rb.completedDates.filter(d => d !== date)
                : [...rb.completedDates, date]
            };
          })
        }));
      },

      // ─── Study ─────────────────────────────────────────────────────────────

      addSubject: (s) => set(state => ({
        subjects: [...state.subjects, {
          ...s, id: uuid(), studiedHoursTotal: 0,
          createdAt: new Date().toISOString()
        }]
      })),

      updateSubject: (id, s) => set(state => ({
        subjects: state.subjects.map(sub => sub.id === id ? { ...sub, ...s } : sub)
      })),

      deleteSubject: (id) => set(state => ({
        subjects: state.subjects.filter(s => s.id !== id),
        studySessions: state.studySessions.filter(s => s.subjectId !== id),
      })),

      addChapter: (subjectId, name) => {
        const newChapter: Chapter = { id: uuid(), name, completed: false, topics: [] };
        set(state => ({
          subjects: state.subjects.map(s =>
            s.id === subjectId ? { ...s, chapters: [...s.chapters, newChapter] } : s
          )
        }));
      },

      deleteChapter: (subjectId, chapterId) => {
        set(state => ({
          subjects: state.subjects.map(s =>
            s.id === subjectId ? { ...s, chapters: s.chapters.filter(c => c.id !== chapterId) } : s
          )
        }));
      },

      addTopic: (subjectId, chapterId, name) => {
        const newTopic: Topic = { id: uuid(), name, completed: false, studiedMinutes: 0 };
        set(state => ({
          subjects: state.subjects.map(s => {
            if (s.id !== subjectId) return s;
            return {
              ...s,
              chapters: s.chapters.map(c =>
                c.id === chapterId ? { ...c, topics: [...c.topics, newTopic] } : c
              )
            };
          })
        }));
      },

      toggleTopic: (subjectId, chapterId, topicId) => {
        set(state => ({
          subjects: state.subjects.map(s => {
            if (s.id !== subjectId) return s;
            return {
              ...s,
              chapters: s.chapters.map(c => {
                if (c.id !== chapterId) return c;
                const newTopics = c.topics.map(t =>
                  t.id === topicId ? { ...t, completed: !t.completed } : t
                );
                return {
                  ...c,
                  topics: newTopics,
                  completed: newTopics.length > 0 && newTopics.every(t => t.completed)
                };
              })
            };
          })
        }));
      },

      deleteTopic: (subjectId, chapterId, topicId) => {
        set(state => ({
          subjects: state.subjects.map(s => {
            if (s.id !== subjectId) return s;
            return {
              ...s,
              chapters: s.chapters.map(c =>
                c.id === chapterId ? { ...c, topics: c.topics.filter(t => t.id !== topicId) } : c
              )
            };
          })
        }));
      },

      addStudySession: (s) => set(state => ({
        studySessions: [...state.studySessions, { ...s, id: uuid() }]
      })),

      updateStudySession: (id, s) => set(state => ({
        studySessions: state.studySessions.map(ss => ss.id === id ? { ...ss, ...s } : ss)
      })),

      deleteStudySession: (id) => set(state => ({
        studySessions: state.studySessions.filter(s => s.id !== id)
      })),

      completeStudySession: (id, actualMinutes) => {
        set(state => ({
          studySessions: state.studySessions.map(s =>
            s.id === id
              ? { ...s, actualMinutes, completedAt: new Date().toISOString() }
              : s
          )
        }));
        const session = get().studySessions.find(s => s.id === id);
        if (session) {
          set(state => ({
            subjects: state.subjects.map(sub =>
              sub.id === session.subjectId
                ? { ...sub, studiedHoursTotal: sub.studiedHoursTotal + actualMinutes / 60 }
                : sub
            ),
            gamification: {
              ...state.gamification,
              totalStudyMinutes: state.gamification.totalStudyMinutes + actualMinutes,
            }
          }));
          get().addXP(Math.floor(actualMinutes / 10) * 5);
        }
      },

      // ─── Attendance ────────────────────────────────────────────────────────

      addAttendanceSubject: (s) => set(state => ({
        attendanceSubjects: [...state.attendanceSubjects, {
          ...s, id: uuid(), createdAt: new Date().toISOString()
        }]
      })),

      updateAttendanceSubject: (id, s) => set(state => ({
        attendanceSubjects: state.attendanceSubjects.map(sub => sub.id === id ? { ...sub, ...s } : sub)
      })),

      deleteAttendanceSubject: (id) => set(state => ({
        attendanceSubjects: state.attendanceSubjects.filter(s => s.id !== id),
        attendanceRecords: state.attendanceRecords.filter(r => r.subjectId !== id),
      })),

      markAttendance: (subjectId, date, status, note) => {
        const existing = get().attendanceRecords.find(
          r => r.subjectId === subjectId && r.date === date
        );
        if (existing) {
          set(state => ({
            attendanceRecords: state.attendanceRecords.map(r =>
              r.id === existing.id ? { ...r, status, note } : r
            )
          }));
        } else {
          set(state => ({
            attendanceRecords: [...state.attendanceRecords, {
              id: uuid(), subjectId, date, status, note
            }]
          }));
        }
        if (status === 'present') get().addXP(10);
      },

      deleteAttendanceRecord: (subjectId, date) => {
        set(state => ({
          attendanceRecords: state.attendanceRecords.filter(
            r => !(r.subjectId === subjectId && r.date === date)
          )
        }));
      },

      getAttendanceStats: (subjectId) => {
        const records = get().attendanceRecords.filter(
          r => r.subjectId === subjectId && (r.status === 'present' || r.status === 'absent')
        );
        const total = records.length;
        const present = records.filter(r => r.status === 'present').length;
        const absent = total - present;
        const percentage = total === 0 ? 0 : (present / total) * 100;
        const sub = get().attendanceSubjects.find(s => s.id === subjectId);
        const target = sub?.targetPercentage || 75;
        const needed = total === 0 ? 0 : Math.max(0, Math.ceil((target / 100 * total - present) / (1 - target / 100)));
        const canMiss = total === 0 ? 0 : Math.max(0, Math.floor((present - target / 100 * total) / (target / 100)));
        return { total, present, absent, percentage, needed, canMiss };
      },

      // ─── Habits ────────────────────────────────────────────────────────────

      addHabit: (h) => set(state => ({
        habits: [...state.habits, {
          ...h, id: uuid(), completions: [],
          currentStreak: 0, longestStreak: 0,
          createdAt: new Date().toISOString()
        }]
      })),

      updateHabit: (id, h) => set(state => ({
        habits: state.habits.map(hb => hb.id === id ? { ...hb, ...h } : hb)
      })),

      deleteHabit: (id) => set(state => ({
        habits: state.habits.filter(h => h.id !== id)
      })),

      toggleHabitCompletion: (habitId, date) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) return;
        const existing = habit.completions.find(c => c.date === date);
        const newCompletions: HabitCompletion[] = existing
          ? habit.completions.map(c => c.date === date ? { ...c, completed: !c.completed } : c)
          : [...habit.completions, { date, completed: true }];
        const streak = computeHabitStreak(newCompletions);
        set(state => ({
          habits: state.habits.map(h =>
            h.id === habitId ? {
              ...h,
              completions: newCompletions,
              currentStreak: streak,
              longestStreak: Math.max(h.longestStreak, streak),
            } : h
          )
        }));
        if (!existing || !existing.completed) {
          get().addXP(habit.xpPerCompletion || 15);
        }
      },

      getHabitStreak: (habitId) => {
        const habit = get().habits.find(h => h.id === habitId);
        return habit ? computeHabitStreak(habit.completions) : 0;
      },

      // ─── Calendar Events ───────────────────────────────────────────────────

      addCalendarEvent: (e) => set(state => ({
        calendarEvents: [...state.calendarEvents, {
          ...e, id: uuid(), createdAt: new Date().toISOString()
        }]
      })),

      updateCalendarEvent: (id, e) => set(state => ({
        calendarEvents: state.calendarEvents.map(ev => ev.id === id ? { ...ev, ...e } : ev)
      })),

      deleteCalendarEvent: (id) => set(state => ({
        calendarEvents: state.calendarEvents.filter(e => e.id !== id)
      })),

      getEventsForDate: (date) => get().calendarEvents.filter(e =>
        e.startDate <= date && e.endDate >= date
      ),

      // ─── Notes ─────────────────────────────────────────────────────────────

      addNote: (n) => {
        const now = new Date().toISOString();
        set(state => ({
          notes: [...state.notes, { ...n, id: uuid(), createdAt: now, updatedAt: now }]
        }));
      },

      updateNote: (id, n) => set(state => ({
        notes: state.notes.map(nt =>
          nt.id === id ? { ...nt, ...n, updatedAt: new Date().toISOString() } : nt
        )
      })),

      deleteNote: (id) => set(state => ({
        notes: state.notes.filter(n => n.id !== id)
      })),

      // ─── Weekly Goals ──────────────────────────────────────────────────────

      addWeeklyGoal: (g) => set(state => ({
        weeklyGoals: [...state.weeklyGoals, {
          ...g, id: uuid(), createdAt: new Date().toISOString()
        }]
      })),

      toggleWeeklyGoal: (id) => set(state => ({
        weeklyGoals: state.weeklyGoals.map(g =>
          g.id === id ? { ...g, completed: !g.completed } : g
        )
      })),

      deleteWeeklyGoal: (id) => set(state => ({
        weeklyGoals: state.weeklyGoals.filter(g => g.id !== id)
      })),

      // ─── Weekly Review ─────────────────────────────────────────────────────

      generateWeeklyReview: (weekStart) => {
        const { tasks, studySessions, habits, weeklyGoals } = get();
        const weekEnd = toDateStr(addDays(new Date(weekStart), 6));
        const weekTasks = tasks.filter(t => t.date >= weekStart && t.date <= weekEnd);
        const weekSessions = studySessions.filter(s => s.date >= weekStart && s.date <= weekEnd);
        const reviewThrough = weekEnd < todayStr() ? weekEnd : todayStr();
        const weekAttendance = getDailyTaskAttendance(tasks, reviewThrough).filter(
          day => day.date >= weekStart && day.date <= weekEnd && (day.status === 'present' || day.status === 'missed')
        );
        const weekGoals = weeklyGoals.filter(g => g.weekStart === weekStart);

        const tasksPlanned = weekTasks.length;
        const tasksCompleted = weekTasks.filter(t => t.status === 'completed').length;
        const tasksMissed = weekTasks.filter(t => t.status === 'missed').length;
        const tasksRescheduled = weekTasks.filter(t => t.status === 'carried').length;
        const studyMinutes = weekSessions.reduce((sum, s) => sum + (s.actualMinutes || 0), 0);
        const totalAtt = weekAttendance.length;
        const presentAtt = weekAttendance.filter(day => day.status === 'present').length;
        const avgAttendance = totalAtt === 0 ? 0 : (presentAtt / totalAtt) * 100;

        // Habit consistency
        const habitCompletionsThisWeek = habits.flatMap(h =>
          h.completions.filter(c => c.date >= weekStart && c.date <= weekEnd && c.completed)
        ).length;
        const totalExpectedHabits = habits.length * 7;
        const habitConsistency = totalExpectedHabits === 0 ? 0 : (habitCompletionsThisWeek / totalExpectedHabits) * 100;

        const review: WeeklyReview = {
          weekStart,
          tasksPlanned,
          tasksCompleted,
          tasksMissed,
          tasksRescheduled,
          studyMinutes,
          avgAttendance,
          habitConsistency,
          goalsAchieved: weekGoals.filter(g => g.completed).length,
          goalsTotal: weekGoals.length,
          generatedAt: new Date().toISOString(),
        };

        set(state => ({
          weeklyReviews: [
            ...state.weeklyReviews.filter(r => r.weekStart !== weekStart),
            review
          ]
        }));
        return review;
      },

      // ─── Gamification ──────────────────────────────────────────────────────

      addXP: (amount) => {
        set(state => {
          const newXP = state.gamification.xp + amount;
          const newLevel = Math.floor(newXP / 500) + 1;
          const newState = {
            ...state.gamification,
            xp: newXP,
            level: newLevel,
            xpToNextLevel: 500 - (newXP % 500),
          };
          const newBadges = checkBadges(newState);
          if (newBadges.length > 0) {
            newState.badges = newState.badges.map(b => {
              const earned = newBadges.find(nb => nb.id === b.id);
              return earned ? { ...b, earnedAt: new Date().toISOString() } : b;
            });
          }
          return { gamification: newState };
        });
      },

      completeDailyChallenge: (id) => {
        const challenge = get().gamification.dailyChallenges.find(c => c.id === id);
        if (!challenge || challenge.completed) return;
        set(state => ({
          gamification: {
            ...state.gamification,
            dailyChallenges: state.gamification.dailyChallenges.map(c =>
              c.id === id ? { ...c, completed: true } : c
            )
          }
        }));
        get().addXP(challenge.xpReward);
      },

      ensureDailyChallenge: () => {
        const today = todayStr();
        const existing = get().gamification.dailyChallenges.find(c => c.date === today);
        if (!existing) {
          const challenge = generateDailyChallenge(today);
          set(state => ({
            gamification: {
              ...state.gamification,
              dailyChallenges: [...state.gamification.dailyChallenges.slice(-30), challenge]
            }
          }));
        }
      },

      // ─── Day Transition ────────────────────────────────────────────────────

      checkDayTransition: () => {
        const today = todayStr();
        const { lastOpenedDate } = get();
        if (lastOpenedDate !== today) {
          get().carryForwardMissedTasks();
          get().ensureDailyChallenge();
          set({ lastOpenedDate: today });
        }
      },
    }),
    {
      name: 'planner-storage-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        routineBlocks: state.routineBlocks,
        subjects: state.subjects,
        studySessions: state.studySessions,
        attendanceSubjects: state.attendanceSubjects,
        attendanceRecords: state.attendanceRecords,
        habits: state.habits,
        calendarEvents: state.calendarEvents,
        notes: state.notes,
        weeklyGoals: state.weeklyGoals,
        weeklyReviews: state.weeklyReviews,
        settings: state.settings,
        gamification: state.gamification,
        lastOpenedDate: state.lastOpenedDate,
      }),
    }
  )
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeHabitStreak(completions: HabitCompletion[]): number {
  const completed = completions
    .filter(c => c.completed)
    .map(c => c.date)
    .sort((a, b) => b.localeCompare(a));
  if (completed.length === 0) return 0;
  let streak = 0;
  let current = new Date();
  for (const date of completed) {
    const d = new Date(date);
    const diff = Math.round((current.getTime() - d.getTime()) / 86_400_000);
    if (diff <= 1) {
      streak++;
      current = d;
    } else break;
  }
  return streak;
}

function getNextRecurringDate(dateStr: string, repeat: RepeatType): string | null {
  const date = new Date(dateStr);
  switch (repeat) {
    case 'daily': return toDateStr(addDays(date, 1));
    case 'weekly': return toDateStr(addDays(date, 7));
    case 'weekdays': {
      let next = addDays(date, 1);
      while ([0, 6].includes(next.getDay())) next = addDays(next, 1);
      return toDateStr(next);
    }
    case 'weekends': {
      let next = addDays(date, 1);
      while (![0, 6].includes(next.getDay())) next = addDays(next, 1);
      return toDateStr(next);
    }
    default: return null;
  }
}
