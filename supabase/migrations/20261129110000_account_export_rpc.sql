CREATE OR REPLACE FUNCTION public.export_account_data(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_profile jsonb;
  v_addresses jsonb;
  v_orders jsonb;
  v_carts jsonb;
  v_wishlist_items jsonb;
  v_reviews jsonb;
  v_push_subscriptions jsonb;
  v_exported_at timestamptz;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'A user ID is required.'
      USING ERRCODE = '22004';
  END IF;

  SELECT jsonb_build_object(
    'full_name', p.full_name,
    'phone', p.phone,
    'last_data_export_at', p.last_data_export_at,
    'email_promotions', p.email_promotions,
    'email_security_alerts', p.email_security_alerts,
    'email_returns_refunds', p.email_returns_refunds,
    'email_back_in_stock', p.email_back_in_stock,
    'email_new_product_announcements', p.email_new_product_announcements
  )
  INTO v_profile
  FROM public.profiles AS p
  WHERE p.id = p_user_id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', a.id,
        'recipient', a.recipient,
        'line1', a.line1,
        'line2', a.line2,
        'suburb', a.suburb,
        'city', a.city,
        'province', a.province,
        'postal_code', a.postal_code,
        'is_default', a.is_default
      )
      ORDER BY a.id
    ),
    '[]'::jsonb
  )
  INTO v_addresses
  FROM public.addresses AS a
  WHERE a.user_id = p_user_id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', o.id,
        'status', o.status,
        'subtotal_cents', o.subtotal_cents,
        'shipping_cents', o.shipping_cents,
        'total_cents', o.total_cents,
        'shipping_address', o.shipping_address,
        'created_at', o.created_at,
        'items', COALESCE(
          (
            SELECT jsonb_agg(
              jsonb_build_object(
                'id', oi.id,
                'order_id', oi.order_id,
                'variant_id', oi.variant_id,
                'name', oi.name,
                'unit_price_cents', oi.unit_price_cents,
                'quantity', oi.quantity
              )
              ORDER BY oi.id
            )
            FROM public.order_items AS oi
            WHERE oi.order_id = o.id
          ),
          '[]'::jsonb
        )
      )
      ORDER BY o.created_at DESC
    ),
    '[]'::jsonb
  )
  INTO v_orders
  FROM public.orders AS o
  WHERE o.user_id = p_user_id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', c.id,
        'updated_at', c.updated_at,
        'items', COALESCE(
          (
            SELECT jsonb_agg(
              jsonb_build_object(
                'cart_id', ci.cart_id,
                'variant_id', ci.variant_id,
                'quantity', ci.quantity
              )
              ORDER BY ci.variant_id
            )
            FROM public.cart_items AS ci
            WHERE ci.cart_id = c.id
          ),
          '[]'::jsonb
        )
      )
      ORDER BY c.updated_at DESC
    ),
    '[]'::jsonb
  )
  INTO v_carts
  FROM public.carts AS c
  WHERE c.user_id = p_user_id;

  SELECT COALESCE(
    jsonb_agg(jsonb_build_object('product_id', wi.product_id) ORDER BY wi.product_id),
    '[]'::jsonb
  )
  INTO v_wishlist_items
  FROM public.wishlist_items AS wi
  WHERE wi.user_id = p_user_id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', r.id,
        'product_id', r.product_id,
        'rating', r.rating,
        'body', r.body,
        'created_at', r.created_at
      )
      ORDER BY r.id
    ),
    '[]'::jsonb
  )
  INTO v_reviews
  FROM public.reviews AS r
  WHERE r.user_id = p_user_id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'endpoint', ps.endpoint,
        'p256dh', ps.p256dh,
        'auth', ps.auth,
        'created_at', ps.created_at,
        'updated_at', ps.updated_at
      )
      ORDER BY ps.endpoint
    ),
    '[]'::jsonb
  )
  INTO v_push_subscriptions
  FROM public.push_subscriptions AS ps
  WHERE ps.user_id = p_user_id;

  INSERT INTO public.profiles (id, last_data_export_at)
  VALUES (p_user_id, transaction_timestamp())
  ON CONFLICT (id) DO UPDATE
  SET last_data_export_at = EXCLUDED.last_data_export_at
  RETURNING last_data_export_at INTO v_exported_at;

  RETURN jsonb_build_object(
    'exportedAt', v_exported_at,
    'profile', COALESCE(v_profile, '{}'::jsonb) ||
      jsonb_build_object('last_data_export_at', v_exported_at),
    'addresses', v_addresses,
    'orders', v_orders,
    'carts', v_carts,
    'wishlistItems', v_wishlist_items,
    'reviews', v_reviews,
    'pushSubscriptions', v_push_subscriptions
  );
END;
$$;

REVOKE ALL ON FUNCTION public.export_account_data(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.export_account_data(uuid) TO service_role;
