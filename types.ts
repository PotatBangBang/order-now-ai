
export enum OrderStatus {
  RECEIVED = 'RECEIVED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  SERVED = 'SERVED',
  PAID = 'PAID'
}

export type OrderType = 'DINE_IN' | 'TAKEAWAY';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'CUSTOMER' | 'VENDOR';
}

export interface VendorProfile {
  hotelName: string;
  address: string;
  gstNumber?: string;
  contactEmail: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPercentage: number; // New: Support for discounts
  category: string;
  image: string;
  available: boolean;
  isVeg: boolean;
  rating: number;
}

export interface OrderItem {
  id: string;
  itemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  tokenNumber: string; // New: Unique token for identification
  userId: string;
  tableNumber?: string;
  orderType: OrderType;
  items: OrderItem[];
  status: OrderStatus;
  timestamp: number;
  total: number;
  paymentMethod: 'UPI' | 'NET_BANKING';
  paymentStatus: 'PENDING' | 'PAID';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}
