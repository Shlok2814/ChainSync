import api from './api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface WarehouseOccupancyDto {
  warehouseId: number;
  warehouseName: string;
  utilizationPercent: number;
  currentCapacity: number;
  maxCapacity: number;
}

export interface DashboardReport {
  inventoryValue: number;
  revenue: number;
  ordersCount: number;
  lowStockAlertsCount: number;
  inventoryHealthScore: number;
  warehouseOccupancies: WarehouseOccupancyDto[];
  recentActivity: string[];
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export const getDashboardReport = async (): Promise<DashboardReport> => {
  const res = await api.get<DashboardReport>('/api/v1/analytics/dashboard');
  return res.data;
};
