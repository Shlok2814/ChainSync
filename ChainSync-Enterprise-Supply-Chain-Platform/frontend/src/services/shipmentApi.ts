import api from './api';

export interface Shipment {
  id: number;
  salesOrderId: number;
  trackingNumber: string;
  status: string; // PROCESSING, DISPATCHED, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, RETURNED
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  deliveryNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const getShipments = async (): Promise<Shipment[]> => {
  const res = await api.get<Shipment[]>('/api/v1/shipments');
  return res.data;
};
