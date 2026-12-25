import 'expo-sqlite/localStorage/install';
import { AppState } from 'react-native';
import { createClient } from '@supabase/supabase-js';
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const isConfigured = Boolean(url?.startsWith('http') && !url.includes('your-project') && key);
let client;
export function getSupabase() {
  if (!client) {
    client = createClient(url, key, { auth: { storage: localStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    AppState.addEventListener('change', (s) => (s === 'active' ? client.auth.startAutoRefresh() : client.auth.stopAutoRefresh()));
  }
  return client;
}
