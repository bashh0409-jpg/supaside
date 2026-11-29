import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/shared/supabase/config";
import {
  AccountDeletionError,
  createAccountDeletionConfirmation,
} from "@/backend/account-deletion";

export async function GET() {
  const config = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceRoleKey) {
    console.error("Account data export is not configured on the server.");
    return NextResponse.json(
      { error: "Data export is unavailable. Please try again later." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const cookieStore = await cookies();
  const sessionClient = createServerClient(config.url, config.key, {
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

  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();
  if (userError || !user) {
    return NextResponse.json(
      { error: "Sign in again before downloading your data." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const adminClient = createClient(config.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    const [
      profileResult,
      addressResult,
      orderResult,
      cartResult,
      wishlistResult,
      reviewResult,
      passkeyResult,
      pushSubscriptionResult,
    ] = await Promise.all([
      adminClient
        .from("profiles")
        .select(
          "full_name, phone, last_data_export_at, email_promotions, email_security_alerts, email_returns_refunds, email_back_in_stock, email_new_product_announcements",
        )
        .eq("id", user.id)
        .maybeSingle(),
      adminClient
        .from("addresses")
        .select(
          "id, recipient, line1, line2, suburb, city, province, postal_code, is_default",
        )
        .eq("user_id", user.id),
      adminClient
        .from("orders")
        .select(
          "id, status, subtotal_cents, shipping_cents, total_cents, shipping_address, created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      adminClient
        .from("carts")
        .select("id, updated_at")
        .eq("user_id", user.id),
      adminClient
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", user.id),
      adminClient
        .from("reviews")
        .select("id, product_id, rating, body, created_at")
        .eq("user_id", user.id),
      sessionClient.auth.passkey.list(),
      adminClient
        .from("push_subscriptions")
        .select("endpoint, p256dh, auth, created_at, updated_at")
        .eq("user_id", user.id),
    ]);

    const queryError = [
      profileResult.error,
      addressResult.error,
      orderResult.error,
      cartResult.error,
      wishlistResult.error,
      reviewResult.error,
      passkeyResult.error,
      pushSubscriptionResult.error,
    ].find(Boolean);
    if (queryError) {
      console.error("Unable to load account data for export:", queryError);
      return NextResponse.json(
        { error: "Unable to prepare your data export. Please try again." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    const orders = orderResult.data ?? [];
    const carts = cartResult.data ?? [];
    const [orderItemResult, cartItemResult] = await Promise.all([
      orders.length
        ? adminClient
            .from("order_items")
            .select(
              "id, order_id, variant_id, name, unit_price_cents, quantity",
            )
            .in(
              "order_id",
              orders.map((order) => order.id),
            )
        : Promise.resolve({ data: [], error: null }),
      carts.length
        ? adminClient
            .from("cart_items")
            .select("cart_id, variant_id, quantity")
            .in(
              "cart_id",
              carts.map((cart) => cart.id),
            )
        : Promise.resolve({ data: [], error: null }),
    ]);

    const relatedQueryError = orderItemResult.error ?? cartItemResult.error;
    if (relatedQueryError) {
      console.error("Unable to load related account data for export:", relatedQueryError);
      return NextResponse.json(
        { error: "Unable to prepare your data export. Please try again." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    const orderItems = orderItemResult.data ?? [];
    const cartItems = cartItemResult.data ?? [];
    const exportedAt = new Date().toISOString();
    const { data: exportProfile, error: exportProfileError } =
      await adminClient
        .from("profiles")
        .upsert(
          { id: user.id, last_data_export_at: exportedAt },
          { onConflict: "id" },
        )
        .select("last_data_export_at")
        .single();
    if (exportProfileError) {
      console.error("Unable to save account data export date:", exportProfileError);
      return NextResponse.json(
        { error: "Unable to prepare your data export. Please try again." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      {
        exportedAt: exportProfile.last_data_export_at,
        account: {
          id: user.id,
          email: user.email ?? null,
          phone: user.phone ?? null,
          createdAt: user.created_at,
          lastSignInAt: user.last_sign_in_at ?? null,
          metadata: user.user_metadata,
        },
        profile: {
          ...profileResult.data,
          last_data_export_at: exportProfile.last_data_export_at,
        },
        addresses: addressResult.data ?? [],
        orders: orders.map((order) => ({
          ...order,
          items: orderItems.filter((item) => item.order_id === order.id),
        })),
        carts: carts.map((cart) => ({
          ...cart,
          items: cartItems.filter((item) => item.cart_id === cart.id),
        })),
        wishlistItems: wishlistResult.data ?? [],
        reviews: reviewResult.data ?? [],
        passkeys: passkeyResult.data ?? [],
        pushSubscriptions: pushSubscriptionResult.data ?? [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Unable to prepare account data export:", error);
    return NextResponse.json(
      { error: "Unable to prepare your data export. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Authentication is unavailable. Please try again later." },
      { status: 503 },
    );
  }

  const cookieStore = await cookies();
  const sessionClient = createServerClient(config.url, config.key, {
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

  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();
  if (userError || !user) {
    return NextResponse.json(
      { error: "Sign in again before requesting account deletion." },
      { status: 401 },
    );
  }

  if (!user.email) {
    return NextResponse.json(
      { error: "Your account does not have an email address for confirmation." },
      { status: 400 },
    );
  }

  try {
    await createAccountDeletionConfirmation(
      user.id,
      user.email,
      request.nextUrl.origin,
    );
    return NextResponse.json(
      { email: user.email },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Unable to start account deletion confirmation:", error);
    return NextResponse.json(
      {
        error:
          error instanceof AccountDeletionError
            ? error.message
            : "Unable to start account deletion. Please try again.",
      },
      {
        status:
          error instanceof AccountDeletionError ? error.status : 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
