import api from './api';

export interface SalesOrderItem {
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SalesOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  status: string; // DRAFT, PLACED, SHIPPED, DELIVERED, CANCELLED
  subTotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  couponCode?: string;
  warehouseId: number;
  items: SalesOrderItem[];
  createdAt?: string;
  updatedAt?: string;
}

export const getSalesOrders = async (): Promise<SalesOrder[]> => {
  const res = await api.get<SalesOrder[]>('/api/v1/sales');
  return res.data;
};
