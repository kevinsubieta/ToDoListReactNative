import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

export type AuthState = {
  session: Session | null;
  loading: boolean;
  error?: string;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  loading: true,
  error: undefined,

  init: async () => {
    set({ loading: true, error: undefined });
    const { data } = await supabase.auth.getSession();
    set({ session: data.session ?? null, loading: false });


    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session: session ?? null });
    });
  },

  login: async (email: string, password: string) => {
    set({ loading: true, error: undefined });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) set({ error: error.message });
    set({ loading: false });
  },

  register: async (email: string, password: string) => {
    set({ loading: true, error: undefined });
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      set({ error: error.message, loading: false });
      return;
    }

    const userId = data.user?.id;
    if (userId) {
      await supabase.from('profiles').upsert({ id: userId, email });
    }
    set({ loading: false });
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ session: null });
  },
}));
