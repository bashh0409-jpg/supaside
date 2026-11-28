import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/shared/supabase/config";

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
    ] = await Promise.all([
      adminClient
        .from("profiles")
        .select(
          "full_name, phone, email_promotions, email_security_alerts, email_returns_refunds, email_back_in_stock, email_new_product_announcements",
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
    ]);

    const queryError = [
      profileResult.error,
      addressResult.error,
      orderResult.error,
      cartResult.error,
      wishlistResult.error,
      reviewResult.error,
      passkeyResult.error,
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
    return NextResponse.json(
      {
        exportedAt: new Date().toISOString(),
        account: {
          id: user.id,
          email: user.email ?? null,
          phone: user.phone ?? null,
          createdAt: user.created_at,
          lastSignInAt: user.last_sign_in_at ?? null,
          metadata: user.user_metadata,
        },
        profile: profileResult.data,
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

function subtractSixCalendarMonths(date: Date) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - 6);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result.toISOString();
}

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const config = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceRoleKey) {
    console.error("Account deletion is not configured on the server.");
    return NextResponse.json(
      { error: "Account deletion is unavailable. Please try again later." },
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
      { error: "Sign in again before deleting your account." },
      { status: 401 },
    );
  }

  const adminClient = createClient(config.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: recentOrder, error: orderError } = await adminClient
    .from("orders")
    .select("id")
    .eq("user_id", user.id)
    .gte("created_at", subtractSixCalendarMonths(new Date()))
    .limit(1)
    .maybeSingle();
  if (orderError) {
    console.error("Unable to check order retention before account deletion:", orderError);
    return NextResponse.json(
      { error: "Unable to verify your order history. Please try again." },
      { status: 500 },
    );
  }
  if (recentOrder) {
    return NextResponse.json(
      {
        error:
          "Your account cannot be deleted until six months have passed since your latest order.",
      },
      { status: 409 },
    );
  }

  const { error: deleteError } = await adminClient.auth.admin.deleteUser(
    user.id,
  );
  if (deleteError) {
    console.error("Unable to delete the Supabase account:", deleteError);
    if (deleteError.code === "23503") {
      return NextResponse.json(
        {
          error:
            "Your account has records that need to be retained. Please contact support to complete deletion.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Unable to delete your account. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
