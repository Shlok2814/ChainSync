import api from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Supplier {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  rating: number;
  trustScore: number;
  createdAt?: string;
}

export interface CreateSupplierRequest {
  name: string;
  email: string;
  phone: string;
  address: string;
  rating: number;
  trustScore: number;
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export const getSuppliers = async (): Promise<Supplier[]> => {
  const res = await api.get<Supplier[]>('/api/v1/suppliers');
  return res.data;
};

export const getSupplierById = async (id: number): Promise<Supplier> => {
  const res = await api.get<Supplier>(`/api/v1/suppliers/${id}`);
  return res.data;
};

export const createSupplier = async (supplier: CreateSupplierRequest): Promise<Supplier> => {
  const res = await api.post<Supplier>('/api/v1/suppliers', supplier);
  return res.data;
};

export const updateSupplierRating = async (id: number, rating: number): Promise<void> => {
  await api.put(`/api/v1/suppliers/${id}/rating?rating=${rating}`);
};
