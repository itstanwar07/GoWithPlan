import type {
  AppSettings,
  AttendanceRecord,
  AttendanceSubject,
  Habit,
  Note,
  RoutineBlock,
  StudySession,
  Subject,
  Task,
  WeeklyGoal,
  GamificationState,
} from '../types';
import { supabase } from './supabase';

export type UserSnapshot = {
  tasks: Task[];
  routineBlocks: RoutineBlock[];
  subjects: Subject[];
  studySessions: StudySession[];
  attendanceSubjects: AttendanceSubject[];
  attendanceRecords: AttendanceRecord[];
  habits: Habit[];
  notes: Note[];
  weeklyGoals: WeeklyGoal[];
  settings: AppSettings;
  gamification: GamificationState;
};

export const getCurrentUserId = async (): Promise<string | null> => {
  if (!supabase) return null;

  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) return null;
    return user?.id ?? null;
  } catch {
    return null;
  }
};

export const loadUserSnapshot = async (): Promise<UserSnapshot | null> => {
  if (!supabase) return null;

  try {
    const userId = await getCurrentUserId();
    if (!userId) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('state')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    if (!data?.state) return null;
    return data.state as UserSnapshot;
  } catch {
    return null;
  }
};

export const saveUserSnapshot = async (snapshot: UserSnapshot): Promise<boolean> => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add the project URL and anon key.');
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before syncing planner data.');

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    user_id: user.id,
    state: snapshot,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' });

  if (error?.code === 'PGRST205' || error?.code === '42P01') {
    throw new Error('The Supabase profiles table is missing. Run supabase/schema.sql in the Supabase SQL Editor.');
  }
  if (error) throw error;
  return true;
};

export const hydrateFromCloud = async (snapshot: UserSnapshot) => {
  if (!supabase) return false;

  try {
    const userId = await getCurrentUserId();
    if (!userId) return false;

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      user_id: userId,
      state: snapshot,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });

    if (error) throw error;
    return true;
  } catch {
    return false;
  }
};
