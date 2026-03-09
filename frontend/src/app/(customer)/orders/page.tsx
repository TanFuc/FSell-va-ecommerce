'use client';

import { OrderList } from '@/components/customer/OrderList';

export default function OrdersPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Don hang cua toi</h1>
      <OrderList />
    </div>
  );
}
