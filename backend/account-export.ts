export type AccountExportData = {
  exportedAt: string;
  profile: {
    full_name?: string | null;
    phone?: string | null;
    last_data_export_at: string;
    email_promotions?: boolean | null;
    email_security_alerts?: boolean | null;
    email_returns_refunds?: boolean | null;
    email_back_in_stock?: boolean | null;
    email_new_product_announcements?: boolean | null;
  };
  addresses: {
    id: number;
    recipient: string;
    line1: string;
    line2: string | null;
    suburb: string | null;
    city: string;
    province: string;
    postal_code: string;
    is_default: boolean | null;
  }[];
  orders: {
    id: number;
    status: string;
    subtotal_cents: number;
    shipping_cents: number;
    total_cents: number;
    shipping_address: unknown;
    created_at: string | null;
    items: {
      id: number;
      order_id: number;
      variant_id: number | null;
      name: string;
      unit_price_cents: number;
      quantity: number;
    }[];
  }[];
  carts: {
    id: string;
    updated_at: string | null;
    items: {
      cart_id: string;
      variant_id: number;
      quantity: number;
    }[];
  }[];
  wishlistItems: { product_id: number }[];
  reviews: {
    id: number;
    product_id: number;
    rating: number;
    body: string | null;
    created_at: string | null;
  }[];
  pushSubscriptions: {
    endpoint: string;
    p256dh: string;
    auth: string;
    created_at: string;
    updated_at: string;
  }[];
};

export type AccountExportDatabase = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: {
      export_account_data: {
        Args: { p_user_id: string };
        Returns: AccountExportData;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
