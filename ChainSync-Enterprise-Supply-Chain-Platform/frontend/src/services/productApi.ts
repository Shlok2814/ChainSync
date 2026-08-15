import api from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
}

export interface Brand {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description?: string;
  price: number;
  unit: string;
  active: boolean;
  category: Category;
  brand: Brand;
  createdAt?: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  description?: string;
  price: number;
  unit: string;
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export const getProducts = async (
  query?: string,
  categoryId?: number,
  brandId?: number,
  page = 0,
  size = 50
): Promise<Page<Product>> => {
  const params: Record<string, any> = { page, size };
  if (query)      params.query      = query;
  if (categoryId) params.categoryId = categoryId;
  if (brandId)    params.brandId    = brandId;
  const res = await api.get<Page<Product>>('/api/v1/products', { params });
  return res.data;
};

export const getProductById = async (id: number): Promise<Product> => {
  const res = await api.get<Product>(`/api/v1/products/${id}`);
  return res.data;
};

export const searchProducts = async (query: string): Promise<Product[]> => {
  const page = await getProducts(query, undefined, undefined, 0, 20);
  return page.content;
};

export const createProduct = async (
  product: CreateProductRequest,
  categoryId: number,
  brandId: number
): Promise<Product> => {
  const res = await api.post<Product>(
    `/api/v1/products?categoryId=${categoryId}&brandId=${brandId}`,
    product
  );
  return res.data;
};

export const getCategories = async (): Promise<Category[]> => {
  const res = await api.get<Category[]>('/api/v1/products/categories');
  return res.data;
};

export const getBrands = async (): Promise<Brand[]> => {
  const res = await api.get<Brand[]>('/api/v1/products/brands');
  return res.data;
};
