export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  stock: number;
}

export interface CartData {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  updatedAt: string;
}
