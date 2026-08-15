import api from './api';

export interface Inventory {
  id: number;
  productId: number;
  warehouseId: number;
  quantity: number;
  reorderPoint: number;
  status: string; // IN_STOCK, LOW_STOCK, OUT_OF_STOCK
  createdAt?: string;
  updatedAt?: string;
}

export interface StockAdjustmentRequest {
  productId: number;
  warehouseId: number;
  quantityChanged: number;
  type: string; // STOCK_IN, STOCK_OUT, ADJUSTMENT
  notes: string;
}

export const getInventories = async (): Promise<Inventory[]> => {
  const res = await api.get<Inventory[]>('/api/v1/inventory');
  return res.data;
};

export const getInventoryByWarehouse = async (warehouseId: number): Promise<Inventory[]> => {
  const res = await api.get<Inventory[]>(`/api/v1/inventory/warehouse/${warehouseId}`);
  return res.data;
};

export const adjustStock = async (request: StockAdjustmentRequest): Promise<Inventory> => {
  const res = await api.post<Inventory>('/api/v1/inventory/adjust', request);
  return res.data;
};
