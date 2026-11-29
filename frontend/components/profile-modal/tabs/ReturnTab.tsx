"use client";

import ProfileTabLayout from "../ProfileTabLayout";
import { orders } from "./OrdersTab";
import OrderTable from "./OrderTable";

export default function ReturnTab() {
  const returnedOrders = orders.filter((order) => order.status === "Returned");

  return (
    <ProfileTabLayout>
      <OrderTable
        orders={returnedOrders}
        caption="Your returned orders"
        emptyMessage="You have no returned orders yet."
      />
    </ProfileTabLayout>
  );
}
