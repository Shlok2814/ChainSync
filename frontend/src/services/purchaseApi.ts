import api from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PurchaseOrderItem {
  id?: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  // Frontend-only display field (not in backend entity)
  productName?: string;
}

export interface PurchaseOrder {
  id: number;
  supplierId: number;
  warehouseId: number;
  status: string; // DRAFT, PENDING_APPROVAL, APPROVED, RECEIVED, CANCELLED
  subTotal: number;
  taxAmount: number;
  totalAmount: number;
  approvedBy?: string;
  items: PurchaseOrderItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePurchaseOrderRequest {
  supplierId: number;
  warehouseId: number;
  status: string;
  subTotal: number;
  taxAmount: number;
  totalAmount: number;
  items: Array<{
    productId: number;
    quantity: number;
    unitPrice: number;
  }>;
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export const getPurchaseOrders = async (): Promise<PurchaseOrder[]> => {
  const res = await api.get<PurchaseOrder[]>('/api/v1/purchases');
  return res.data;
};

export const getPurchaseOrderById = async (id: number): Promise<PurchaseOrder> => {
  const res = await api.get<PurchaseOrder>(`/api/v1/purchases/${id}`);
  return res.data;
};

export const createPurchaseOrder = async (order: CreatePurchaseOrderRequest): Promise<PurchaseOrder> => {
  const res = await api.post<PurchaseOrder>('/api/v1/purchases', order);
  return res.data;
};

export const approvePurchaseOrder = async (id: number): Promise<PurchaseOrder> => {
  const res = await api.post<PurchaseOrder>(`/api/v1/purchases/${id}/approve`);
  return res.data;
};

export const receivePurchaseOrder = async (id: number): Promise<PurchaseOrder> => {
  const res = await api.post<PurchaseOrder>(`/api/v1/purchases/${id}/receive`);
  return res.data;
};

export const cancelPurchaseOrder = async (id: number): Promise<PurchaseOrder> => {
  const res = await api.post<PurchaseOrder>(`/api/v1/purchases/${id}/cancel`);
  return res.data;
};

export const updatePurchaseOrder = async (id: number, order: CreatePurchaseOrderRequest): Promise<PurchaseOrder> => {
  const res = await api.put<PurchaseOrder>(`/api/v1/purchases/${id}`, order);
  return res.data;
};
