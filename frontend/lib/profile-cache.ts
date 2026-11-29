"use client";

import { createSupabaseBrowserClient } from "./supabase/browser";

const PROFILE_CACHE_TTL_MS = 60_000;

export type ProfileRecord = {
  full_name: string | null;
  phone: string | null;
  last_data_export_at: string | null;
  email_promotions: boolean | null;
  email_security_alerts: boolean | null;
  email_returns_refunds: boolean | null;
  email_back_in_stock: boolean | null;
  email_new_product_announcements: boolean | null;
};

export type ShippingAddressRecord = {
  id: number;
  recipient: string;
  line1: string;
  line2: string | null;
  suburb: string | null;
  city: string;
  province: string;
  postal_code: string;
  is_default: boolean | null;
};

type CacheEntry<Value> = {
  value: Value;
  expiresAt: number;
};

function createUserCache<Value>(
  load: (userId: string) => Promise<Value>,
) {
  const values = new Map<string, CacheEntry<Value>>();
  const pending = new Map<string, Promise<Value>>();
  const generations = new Map<string, number>();

  async function get(userId: string) {
    const cached = values.get(userId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    values.delete(userId);

    const existingRequest = pending.get(userId);
    if (existingRequest) {
      return existingRequest;
    }

    const generation = generations.get(userId) ?? 0;
    const request = load(userId);
    pending.set(userId, request);

    try {
      const value = await request;
      if ((generations.get(userId) ?? 0) === generation) {
        values.set(userId, {
          value,
          expiresAt: Date.now() + PROFILE_CACHE_TTL_MS,
        });
      }
      return value;
    } finally {
      if (pending.get(userId) === request) {
        pending.delete(userId);
      }
    }
  }

  function invalidate(userId: string) {
    generations.set(userId, (generations.get(userId) ?? 0) + 1);
    values.delete(userId);
    pending.delete(userId);
  }

  return { get, invalidate };
}

async function loadProfile(userId: string): Promise<ProfileRecord> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "full_name, phone, last_data_export_at, email_promotions, email_security_alerts, email_returns_refunds, email_back_in_stock, email_new_product_announcements",
    )
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    throw error;
  }

  return {
    full_name: data?.full_name ?? null,
    phone: data?.phone ?? null,
    last_data_export_at: data?.last_data_export_at ?? null,
    email_promotions: data?.email_promotions ?? null,
    email_security_alerts: data?.email_security_alerts ?? null,
    email_returns_refunds: data?.email_returns_refunds ?? null,
    email_back_in_stock: data?.email_back_in_stock ?? null,
    email_new_product_announcements:
      data?.email_new_product_announcements ?? null,
  };
}

async function loadShippingAddresses(
  userId: string,
): Promise<ShippingAddressRecord[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }

  const { data, error } = await supabase
    .from("addresses")
    .select(
      "id, recipient, line1, line2, suburb, city, province, postal_code, is_default",
    )
    .eq("user_id", userId)
    .order("is_default", { ascending: false, nullsFirst: false })
    .order("id", { ascending: true });
  if (error) {
    throw error;
  }

  return data ?? [];
}

const profileCache = createUserCache(loadProfile);
const shippingAddressCache = createUserCache(loadShippingAddresses);

export const getCachedProfile = profileCache.get;
export const invalidateCachedProfile = profileCache.invalidate;
export const getCachedShippingAddresses = shippingAddressCache.get;
export const invalidateCachedShippingAddresses = shippingAddressCache.invalidate;
