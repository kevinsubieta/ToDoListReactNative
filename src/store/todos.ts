import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

export type Todo = {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  inserted_at: string;
};

export type TodosState = {
  items: Todo[];
  loading: boolean;
  error?: string;
  channel?: RealtimeChannel;
  load: () => Promise<void>;
  add: (title: string) => Promise<void>;
  toggle: (id: string, completed: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
  startRealtime: () => Promise<void>;
  stopRealtime: () => Promise<void>;
  clear: () => void;
};

export const useTodosStore = create<TodosState>((set, get) => ({
  items: [],
  loading: false,
  error: undefined,
  channel: undefined,

  clear: () => set({ items: [] }),

  load: async () => {
    set({ loading: true, error: undefined });
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user?.id ?? '')
      .order('inserted_at', { ascending: false });
    if (error) {
      set({ error: error.message, loading: false });
      return;
    }
    set({ items: (data as Todo[]) ?? [], loading: false });
  },

  add: async (title: string) => {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) return;
    const { error } = await supabase
      .from('todos')
      .insert({ title, completed: false, user_id: userId });
    if (error) set({ error: error.message });
  },

  toggle: async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('todos')
      .update({ completed })
      .eq('id', id);
    if (error) set({ error: error.message });
  },

  remove: async (id: string) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);
    if (error) set({ error: error.message });
  },

  startRealtime: async () => {
    // Clean previous channel if any
    await get().stopRealtime();

    // Ensure initial load
    await get().load();

    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    const channel = supabase
      .channel('public:todos')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'todos', filter: `user_id=eq.${userId}` },
        (payload: any) => {
          const state = get();
          if (payload.eventType === 'INSERT') {
            set({ items: [payload.new as Todo, ...state.items] });
          } else if (payload.eventType === 'UPDATE') {
            set({
              items: state.items.map((t) => (t.id === payload.new.id ? (payload.new as Todo) : t)),
            });
          } else if (payload.eventType === 'DELETE') {
            set({ items: state.items.filter((t) => t.id !== payload.old.id) });
          }
        }
      )
      .subscribe();

    set({ channel });
  },

  stopRealtime: async () => {
    const ch = get().channel;
    if (ch) {
      await supabase.removeChannel(ch);
      set({ channel: undefined });
    }
  },
}));
