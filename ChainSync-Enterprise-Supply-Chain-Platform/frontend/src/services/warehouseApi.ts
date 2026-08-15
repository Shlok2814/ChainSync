import api from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Warehouse {
  id: number;
  name: string;
  location?: string;
  maxCapacity: number;
  currentCapacity: number;
  deleted: boolean;
  createdAt?: string;
}

export interface CreateWarehouseRequest {
  name: string;
  location: string;
  maxCapacity: number;
  currentCapacity: number;
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export const getWarehouses = async (): Promise<Warehouse[]> => {
  const res = await api.get<Warehouse[]>('/api/v1/warehouses');
  return res.data;
};

export const getWarehouseById = async (id: number): Promise<Warehouse> => {
  const res = await api.get<Warehouse>(`/api/v1/warehouses/${id}`);
  return res.data;
};

export const getWarehouseUtilization = async (id: number): Promise<number> => {
  const res = await api.get<number>(`/api/v1/warehouses/${id}/utilization`);
  return res.data;
};

export const createWarehouse = async (warehouse: CreateWarehouseRequest): Promise<Warehouse> => {
  const res = await api.post<Warehouse>('/api/v1/warehouses', warehouse);
  return res.data;
};
