import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  getSupabaseConfig,
  SUPABASE_COOKIE_OPTIONS,
} from "@/shared/supabase/config";

type SupabaseConfig = NonNullable<ReturnType<typeof getSupabaseConfig>>;

export async function createSupabaseServerClient(config: SupabaseConfig) {
  const cookieStore = await cookies();

  return createServerClient(config.url, config.key, {
    cookieOptions: SUPABASE_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });
}

export function createServiceRoleClient(): SupabaseClient | null;
export function createServiceRoleClient<Database>():
  | SupabaseClient<Database>
  | null;
export function createServiceRoleClient<Database>():
  | SupabaseClient<Database>
  | null {
  const config = getSupabaseConfig();
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!config || !secretKey) {
    return null;
  }

  return createClient<Database>(config.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
