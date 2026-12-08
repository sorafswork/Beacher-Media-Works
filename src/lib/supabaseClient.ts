import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { siteConfig } from '../config/siteConfig';

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    siteConfig.supabase.url &&
      siteConfig.supabase.anonKey &&
      siteConfig.supabase.url.startsWith('https://')
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(siteConfig.supabase.url, siteConfig.supabase.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}
