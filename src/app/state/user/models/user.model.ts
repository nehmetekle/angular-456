export interface Address {
  line1: string;
  city: string;
  postal: string;
  country: string;
}

export interface OrderSummary {
  id: string;
  total: number;
  created_at: string;
  status: string;
}

export interface OrderDetail extends OrderSummary {
  items: Array<{
    product_id: number;
    name: string;
    unit_price: number;
    quantity: number;
    line_total: number;
  }>;
  subtotal: number;
  tax: number;
  shipping: number;
  discounts: number;
  coupon?: any;
  address: Address;
}

export interface Preferences {
  newsletter: boolean;
  defaultMinRating?: number;
}

export interface UserModel {
  id: string;
  username: string;
  email: string;
  fullName?: string;
  defaultAddress?: Address | null;
  preferences: Preferences;
  orders: OrderSummary[];
}
