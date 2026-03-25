import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export type FocusArea = 'Fitness' | 'Money' | 'Discipline' | 'Learning' | 'Social';

export interface UserProfile {
  id: string;
  past_goal: string;
  current_state: string;
  blocker?: string;
  focus_areas: string[];
  streak: number;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  area?: string;
  completed: boolean;
  date: string;
}

interface AppState {
  session: any | null;
  profile: UserProfile | null;
  tasks: Task[];
  isLoading: boolean;
  
  // Actions
  setSession: (session: any) => void;
  loadProfile: () => Promise<void>;
  loadTasks: (dateStr: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  toggleTask: (taskId: string, completed: boolean) => Promise<void>;
  setTasksLocally: (tasks: Task[]) => void;
  incrementStreak: () => Promise<void>;
  resetStreak: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  session: null,
  profile: null,
  tasks: [],
  isLoading: false,

  setSession: (session) => set({ session }),

  loadProfile: async () => {
    const { session } = get();
    if (!session?.user?.id) return;

    set({ isLoading: true });

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    // PGRST116 = "no rows returned" — expected for new users before onboarding
    if (error && error.code !== 'PGRST116') {
      console.error('[Store] Profile load error:', error.message);
    }

    set({ profile: data ?? null, isLoading: false });
  },

  loadTasks: async (dateStr: string) => {
    const { session } = get();
    if (!session?.user?.id) return;

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('date', dateStr);
      
    if (!error && data) {
      // Sort tasks by created_at or just leave them in DB order
      set({ tasks: data });
    }
  },

  updateProfile: async (updates) => {
    const { session, profile } = get();
    if (!session?.user?.id) return;

    // optimistic update
    set({ profile: { ...profile, ...updates } as UserProfile });

    await supabase
      .from('profiles')
      .update(updates)
      .eq('id', session.user.id);
  },

  toggleTask: async (taskId, completed) => {
    const { tasks } = get();
    // optimistic update
    const newTasks = tasks.map(t => t.id === taskId ? { ...t, completed } : t);
    set({ tasks: newTasks });

    await supabase
      .from('tasks')
      .update({ completed })
      .eq('id', taskId);
  },

  setTasksLocally: (tasks) => {
    set({ tasks });
  },

  incrementStreak: async () => {
    const { profile, session } = get();
    if (!profile || !session?.user?.id) return;

    const newStreak = profile.streak + 1;
    set({ profile: { ...profile, streak: newStreak } });

    await supabase
      .from('profiles')
      .update({ streak: newStreak })
      .eq('id', session.user.id);
  },

  resetStreak: async () => {
    const { profile, session } = get();
    if (!profile || !session?.user?.id) return;

    set({ profile: { ...profile, streak: 0 } });

    await supabase
      .from('profiles')
      .update({ streak: 0 })
      .eq('id', session.user.id);
  }
}));
