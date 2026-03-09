import { Decimal } from '@prisma/client/runtime/library';

export interface OrderItemResponse {
  id: string;
  productId: string;
  productName: string;
  productPrice: Decimal;
  quantity: number;
  subtotal: Decimal;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  totalAmount: Decimal;
  discountAmount: Decimal;
  finalAmount: Decimal;
  shippingAddress: string;
  shippingPhone: string;
  recipientName: string;
  note: string | null;
  couponId: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItemResponse[];
}

export interface OrderWithUser extends OrderResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
  };
}
