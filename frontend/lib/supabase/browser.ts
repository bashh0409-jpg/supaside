import { createBrowserClient } from "@supabase/ssr";
import {
  getSupabaseConfig,
  SUPABASE_COOKIE_OPTIONS,
} from "@/shared/supabase/config";

export { getSupabaseConfig } from "@/shared/supabase/config";

export function createSupabaseBrowserClient() {
  const config = getSupabaseConfig();
  return config
    ? createBrowserClient(config.url, config.key, {
        cookieOptions: SUPABASE_COOKIE_OPTIONS,
      })
    : null;
}

export function requireSupabaseBrowserClient() {
  const client = createSupabaseBrowserClient();
  if (!client) {
    throw new Error("Supabase is not configured");
  }

  return client;
}
