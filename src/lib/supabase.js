import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const LOCAL_KEY = 'reflow_gylb_board_v1';

export async function saveBoardState(boardId, payload) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(payload));
  if (!supabase) return { source: 'local' };

  const { error } = await supabase
    .from('boards')
    .upsert({ id: boardId, data: payload, updated_at: new Date().toISOString() });

  return { source: error ? 'local' : 'cloud', error };
}

export async function loadBoardState(boardId) {
  if (supabase) {
    const { data, error } = await supabase
      .from('boards')
      .select('data')
      .eq('id', boardId)
      .single();

    if (!error && data?.data) return data.data;
  }

  const raw = localStorage.getItem(LOCAL_KEY);
  return raw ? JSON.parse(raw) : null;
}