"use client";

import ProfileTabLayout from "../ProfileTabLayout";
import OrderTable, { type Order } from "./OrderTable";

// Replace with your real orders from Supabase
export const orders: Order[] = [
  {
    id: "1001",
    name: "5 Leaf clover bracelet",
    image: "/logo.jpg",
    date: "27 Nov 2026",
    status: "Processing",
    courier: "DHL",
    trackingCode: "SS_t5fe26fdsatvg54yegnme663",
    total: "R 499.00",
  },
  {
    id: "10012",
    name: "LG 4K ultra wide monitor",
    image: "/logo.jpg",
    date: "27 Nov 2026",
    status: "Delivered",
    courier: "Aramex",
    trackingCode: "SS_t5fe26fds4fcq3gnme663",
    total: "R 9499.00",
  },
  {
    id: "1002",
    name: "Clover enamel bracelet pack",
    image: "/logo.jpg",
    date: "20 Nov 2026",
    status: "Shipped",
    courier: "RAM",
    trackingCode: "SS_engdi530gdao58gyegnme663",
    total: "R 1,250.00",
  },
  {
    id: "10023",
    name: "14ct rose plated mother of perl clover bracelet",
    image: "/logo.jpg",
    date: "20 Nov 2026",
    status: "Returned",
    courier: "Courier Guy",
    trackingCode: "SS_ftghd43fy67f546yegnme663",
    total: "R 1,250.00",
  },
];

export default function OrdersTab() {
  return (
    <ProfileTabLayout>
      <OrderTable
        orders={orders}
        caption="Your orders"
        emptyMessage="You have no recorded orders yet."
      />
    </ProfileTabLayout>
  );
}
