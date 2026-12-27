import type { GamificationState, Badge } from '../types';

export const XP_PER_LEVEL = 500;

export const calculateLevel = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const xpToNextLevel = (xp: number) => XP_PER_LEVEL - (xp % XP_PER_LEVEL);
export const xpProgressPercent = (xp: number) => ((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100;

export const LEVEL_TITLES: Record<number, string> = {
  1: 'Beginner',
  2: 'Curious Mind',
  3: 'Focused Learner',
  4: 'Consistent Achiever',
  5: 'Dedicated Scholar',
  6: 'Peak Performer',
  7: 'Master Planner',
  8: 'Elite Strategist',
  9: 'Productivity Pro',
  10: 'Legend',
};

export const getLevelTitle = (level: number): string =>
  LEVEL_TITLES[Math.min(level, 10)] || 'Legend';

export const ALL_BADGES: Badge[] = [
  { id: 'first_task', name: 'First Step', description: 'Complete your first task', icon: 'focus', condition: 'tasks >= 1' },
  { id: 'task_10', name: 'Getting Started', description: 'Complete 10 tasks', icon: 'tasks', condition: 'tasks >= 10' },
  { id: 'task_50', name: 'Task Master', description: 'Complete 50 tasks', icon: 'boost', condition: 'tasks >= 50' },
  { id: 'task_100', name: 'Century Club', description: 'Complete 100 tasks', icon: 'century', condition: 'tasks >= 100' },
  { id: 'study_1h', name: 'Study Starter', description: 'Study for 1 hour total', icon: 'book', condition: 'study >= 60' },
  { id: 'study_10h', name: 'Bookworm', description: 'Study for 10 hours total', icon: 'depth', condition: 'study >= 600' },
  { id: 'study_50h', name: 'Scholar', description: 'Study for 50 hours total', icon: 'cap', condition: 'study >= 3000' },
  { id: 'streak_3', name: 'Hat Trick', description: '3-day task streak', icon: 'flame', condition: 'streak >= 3' },
  { id: 'streak_7', name: 'Week Warrior', description: '7-day task streak', icon: 'sword', condition: 'streak >= 7' },
  { id: 'streak_30', name: 'Iron Discipline', description: '30-day task streak', icon: 'trophy', condition: 'streak >= 30' },
  { id: 'level_5', name: 'Rising Star', description: 'Reach level 5', icon: 'star', condition: 'level >= 5' },
  { id: 'level_10', name: 'Apex', description: 'Reach level 10', icon: 'crown', condition: 'level >= 10' },
];

export const checkBadges = (state: GamificationState): Badge[] => {
  const level = calculateLevel(state.xp);
  const earnedIds = state.badges.filter(b => b.earnedAt).map(b => b.id);

  return ALL_BADGES.filter(badge => {
    if (earnedIds.includes(badge.id)) return false;
    switch (badge.id) {
      case 'first_task': return state.totalTasksCompleted >= 1;
      case 'task_10':    return state.totalTasksCompleted >= 10;
      case 'task_50':    return state.totalTasksCompleted >= 50;
      case 'task_100':   return state.totalTasksCompleted >= 100;
      case 'study_1h':   return state.totalStudyMinutes >= 60;
      case 'study_10h':  return state.totalStudyMinutes >= 600;
      case 'study_50h':  return state.totalStudyMinutes >= 3000;
      case 'streak_3':   return state.taskStreak >= 3;
      case 'streak_7':   return state.taskStreak >= 7;
      case 'streak_30':  return state.taskStreak >= 30;
      case 'level_5':    return level >= 5;
      case 'level_10':   return level >= 10;
      default:           return false;
    }
  });
};

export const generateDailyChallenge = (date: string) => {
  const challenges = [
    { title: 'Complete 3 tasks', description: 'Finish at least 3 tasks today', xpReward: 50 },
    { title: 'Study for 2 hours', description: 'Log at least 120 minutes of study', xpReward: 75 },
    { title: 'No missed tasks', description: 'Complete everything you plan today', xpReward: 100 },
    { title: 'Log all habits', description: 'Mark all your daily habits as done', xpReward: 60 },
    { title: 'Show up today', description: 'Complete at least one task today', xpReward: 40 },
    { title: 'Plan tomorrow', description: 'Add at least 2 tasks for tomorrow', xpReward: 30 },
  ];
  const idx = new Date(date).getDate() % challenges.length;
  return { ...challenges[idx], id: `challenge-${date}`, date, completed: false };
};
