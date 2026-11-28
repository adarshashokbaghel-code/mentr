"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser Supabase client (anon / publishable key only).
 * Used for LeetCode Arena Realtime signaling on Vercel — no custom WS server.
 */
const URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://mxozthpttmuyusnrmhog.supabase.co";

const ANON =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14b3p0aHB0dG11eXVzbnJtaG9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkyNzkwNjMsImV4cCI6MjEwNDg1NTA2M30.Zme0b4VcYwS7PwyzlpeyuRLQb6bk_L0leXSaamaNylI";

let client: SupabaseClient | null = null;

export function getSupabaseBrowser(): SupabaseClient {
  if (!client) {
    client = createClient(URL, ANON, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 20 } },
    });
  }
  return client;
}
