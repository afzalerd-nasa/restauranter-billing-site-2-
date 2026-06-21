export type UserRole = 'Super Admin' | 'Owner' | 'Manager' | 'Cashier' | 'Waiter' | 'Kitchen Staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  loyalty_points: number;
}

export type TableStatus = 'Available' | 'Occupied' | 'Reserved' | 'Cleaning';

export interface Table {
  id: string;
  table_number: string;
  capacity: number;
  status: TableStatus;
  x?: number; // Visual drag coordinates
  y?: number;
}

export interface Category {
  id: string;
  category_name: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  item_name: string;
  description: string;
  price: number;
  image: string;
  is_available: boolean;
  variants?: string[]; // e.g., ["Regular", "Large"]
  addons?: { name: string; price: number }[];
}

export type OrderType = 'Dine-In' | 'Takeaway' | 'Delivery';
export type OrderStatus = 'New' | 'Preparing' | 'Ready' | 'Served' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded';
export type PaymentMethod = 'Cash' | 'Card' | 'UPI' | 'Wallet' | 'Bank Transfer';

export interface OrderItem {
  id: string;
  item_name: string;
  price: number;
  quantity: number;
  variant?: string;
  addons?: { name: string; price: number }[];
}

export interface Order {
  id: string;
  customer_id?: string;
  customer_name?: string;
  table_id?: string;
  table_number?: string;
  order_type: OrderType;
  items: OrderItem[];
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  service_charge: number;
  total_amount: number;
  status: OrderStatus;
  payment_method?: PaymentMethod;
  payment_status: PaymentStatus;
  waiter_name?: string;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  item_name: string;
  stock_quantity: number;
  unit: string; // e.g. "kg", "liters", "units", "packs"
  supplier: string;
  min_stock_alert: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  salary: number;
  email: string;
  attendance: { [date: string]: 'Present' | 'Absent' | 'Half-Day' };
}

export interface ActivityLog {
  id: string;
  user_name: string;
  user_role: UserRole;
  action: string;
  timestamp: string;
}
