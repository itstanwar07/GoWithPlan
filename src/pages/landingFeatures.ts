import {
  BarChart3,
  BookOpenText,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  Flame,
  NotebookPen,
  type LucideIcon,
} from 'lucide-react';

export interface LandingFeature {
  slug: string;
  title: string;
  summary: string;
  useCase: string;
  Icon: LucideIcon;
  accent: string;
  screen: string;
  introduction: string;
  capabilities: string[];
  workflow: string;
  related: string[];
}

export const landingFeatures: LandingFeature[] = [
  {
    slug: 'daily-planning',
    title: 'Daily planner',
    summary: 'Turn priorities into a practical daily plan with tasks and time blocks.',
    useCase: 'Shape a busy day into smaller, clear next steps.',
    Icon: CalendarRange,
    accent: 'var(--primary)',
    screen: 'My Day',
    introduction: 'Bring the work you want to do today into one focused view. Place tasks on a timeline, check in on routines, and see how your plan is progressing.',
    capabilities: [
      'Create, edit, complete, skip, reschedule, and duplicate tasks.',
      'Organize tasks by date, category, priority, and scheduled time.',
      'Switch between a day timeline and routine checklist.',
      'Compare planned task time with study time logged today.',
      'Review missed tasks and carry unfinished work forward.',
    ],
    workflow: 'Start here each day: choose a few priorities, give them a time, then update the plan as the day changes.',
    related: ['weekly-planner', 'habits-routines', 'calendar'],
  },
  {
    slug: 'weekly-planner',
    title: 'Weekly planner',
    summary: 'See the week ahead and make room for the work that matters.',
    useCase: 'Balance study, personal tasks, and routines across your week.',
    Icon: CalendarDays,
    accent: 'var(--success)',
    screen: 'My Week',
    introduction: 'Zoom out from today and shape the next seven days. Weekly objectives and a review help you connect small daily actions to a bigger plan.',
    capabilities: [
      'Move between weeks and view tasks arranged by day.',
      'Create weekly goals and track how many are complete.',
      'Add, edit, complete, reschedule, or duplicate a task.',
      'Use the planning assistant to get a structured starting point.',
      'Generate a weekly review from the work recorded in your planner.',
    ],
    workflow: 'Set a few weekly goals first, distribute work across the available days, then review what was completed.',
    related: ['daily-planning', 'study-planner', 'analytics'],
  },
  {
    slug: 'study-planner',
    title: 'Study planner',
    summary: 'Organize subjects, chapters, study sessions, and learning goals.',
    useCase: 'Keep your learning plan moving from one session to the next.',
    Icon: BookOpenText,
    accent: 'var(--info)',
    screen: 'Study Planner',
    introduction: 'Keep subjects and learning progress together. Break a subject into chapters and topics, then log focused sessions as you work.',
    capabilities: [
      'Create subjects and set target study hours for the week.',
      'Organize material into chapters and topics, and mark topics complete.',
      'Record study sessions and compare planned time with actual time.',
      'Use the configurable focus timer with work and break cycles.',
      'Earn experience points for completed focus sessions.',
    ],
    workflow: 'Choose a subject, pick a topic, start a focus session, and log the time you actually studied.',
    related: ['weekly-planner', 'daily-planning', 'analytics'],
  },
  {
    slug: 'habits-routines',
    title: 'Habits & routines',
    summary: 'Build steady routines and see your streaks grow over time.',
    useCase: 'Track the small daily actions that help you stay consistent.',
    Icon: Flame,
    accent: 'var(--warning)',
    screen: 'Habits and My Day',
    introduction: 'Make repeatable actions easier to remember. Define the days a habit applies, record completions, and use streaks to notice consistency.',
    capabilities: [
      'Create habits with a name, description, color, and icon.',
      'Choose the days of the week each habit is active.',
      'Mark a habit complete for the day and review its streak.',
      'Add scheduled routine blocks to the daily plan.',
      'Track habit and routine completion alongside daily tasks.',
    ],
    workflow: 'Choose a small action and a realistic schedule, then check it off on the days you do it.',
    related: ['daily-planning', 'weekly-planner', 'analytics'],
  },
  {
    slug: 'attendance',
    title: 'Attendance tracking',
    summary: 'Record attendance from your daily task completion and review the pattern.',
    useCase: 'Understand how regularly you show up for planned work.',
    Icon: ClipboardCheck,
    accent: 'var(--accent)',
    screen: 'Daily Attendance',
    introduction: 'Use completed planned tasks as a simple consistency signal. The attendance view explains each day’s status and summarizes your recorded activity.',
    capabilities: [
      'A day with at least one completed task is recorded as present.',
      'A day with planned tasks left incomplete is recorded as missed after the day ends.',
      'Review present days, missed days, and your recorded attendance rate.',
      'Browse monthly activity and completed-task totals.',
      'See whether today is in progress, present, missed, or has no tasks yet.',
    ],
    workflow: 'Plan tasks as usual, complete at least one, and review the activity calendar to see your attendance pattern.',
    related: ['daily-planning', 'calendar', 'analytics'],
  },
  {
    slug: 'calendar',
    title: 'Calendar',
    summary: 'See your planned work on a calendar and move between month, week, and day views.',
    useCase: 'Understand where your tasks fit across dates.',
    Icon: CalendarDays,
    accent: 'var(--primary)',
    screen: 'Calendar',
    introduction: 'Use the calendar when dates matter more than a list. Select a day to inspect its tasks and switch the calendar between different time scales.',
    capabilities: [
      'Browse dates in month, week, or day view.',
      'Move between months or return to today.',
      'Select a date to review the tasks planned for it.',
      'Add a task from the calendar and associate it with a date.',
      'See task categories represented with their own colors.',
    ],
    workflow: 'Choose a date or time range, review the work already there, and add or adjust tasks where they fit.',
    related: ['daily-planning', 'weekly-planner', 'attendance'],
  },
  {
    slug: 'analytics',
    title: 'Analytics & progress',
    summary: 'Review task completion, study time, categories, and consistency over time.',
    useCase: 'Reflect on what is working and decide what to adjust next.',
    Icon: BarChart3,
    accent: 'var(--success)',
    screen: 'Analytics',
    introduction: 'Turn activity already recorded in your workspace into a useful review. Switch time ranges to spot changes in task completion and study patterns.',
    capabilities: [
      'Compare recent activity over 7, 14, or 30 days.',
      'Review planned, completed, and missed task counts.',
      'See study hours logged by day.',
      'Explore completed tasks by category.',
      'Review summary measures such as completion rate and productive day.',
    ],
    workflow: 'Use the planner first, then come back to analytics to review the pattern and adjust your next plan.',
    related: ['weekly-planner', 'study-planner', 'attendance'],
  },
  {
    slug: 'notes',
    title: 'Notes',
    summary: 'Keep class notes, quick ideas, and useful references in your workspace.',
    useCase: 'Save information you want to find again while planning or studying.',
    Icon: NotebookPen,
    accent: 'var(--info)',
    screen: 'Notes',
    introduction: 'Capture supporting information beside your planning tools. Notes can be organized visually and revisited when you return to a task or study topic.',
    capabilities: [
      'Create and edit notes with a title and body.',
      'Add comma-separated tags and choose a color.',
      'Pin important notes so they stay easy to find.',
      'Search notes from the notes workspace.',
      'Keep notes together with the rest of your planner data.',
    ],
    workflow: 'Capture the thought while it is fresh, add a few tags, and pin anything you need close at hand.',
    related: ['study-planner', 'daily-planning', 'analytics'],
  },
];
