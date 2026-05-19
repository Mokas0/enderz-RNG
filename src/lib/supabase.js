import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

const CRED_KEY = 'aura_rng_guest';

// Anonymous auth is disabled by default on new Supabase projects, so we
// provision a confirmed guest account via the `guest` edge function and
// persist its credentials locally to keep the same player across visits.
export async function ensureSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session) return session;

  const stored = localStorage.getItem(CRED_KEY);
  if (stored) {
    const creds = JSON.parse(stored);
    const { data, error } = await supabase.auth.signInWithPassword(creds);
    if (!error && data.session) return data.session;
    localStorage.removeItem(CRED_KEY);
  }

  const { data, error } = await supabase.functions.invoke('guest', {
    body: {},
  });
  if (error || data?.error) throw new Error(data?.error || error.message);

  const creds = { email: data.email, password: data.password };
  const { data: signIn, error: signInErr } =
    await supabase.auth.signInWithPassword(creds);
  if (signInErr) throw signInErr;

  localStorage.setItem(CRED_KEY, JSON.stringify(creds));
  return signIn.session;
}
