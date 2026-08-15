import React, { useState, useEffect, useCallback } from 'react';
import { SHIPMENTS, SALES_ORDERS } from '../data/staticData';
import { getShipments, type Shipment } from '../services/shipmentApi';
import { getSalesOrders, type SalesOrder } from '../services/salesApi';
import { Truck, CheckCircle, Navigation, Phone, Calendar, RefreshCw, AlertCircle } from 'lucide-react';

const STATUS_STYLES: Record<string, { badge: string; dot: string; Icon: React.ReactNode }> = {
  DELIVERED: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    dot:   'bg-emerald-500',
    Icon:  <CheckCircle className="h-4 w-4 text-emerald-500" />,
  },
  IN_TRANSIT: {
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
    dot:   'bg-blue-500',
    Icon:  <Navigation className="h-4 w-4 text-blue-500 animate-pulse" />,
  },
  DISPATCHED: {
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400',
    dot:   'bg-indigo-500',
    Icon:  <Truck className="h-4 w-4 text-indigo-500" />,
  },
};

export const Shipments: React.FC = () => {
  const [shipmentsList, setShipmentsList] = useState<Shipment[]>([]);
  const [salesOrdersList, setSalesOrdersList] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchShipmentData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ships, sales] = await Promise.all([
        getShipments(),
        getSalesOrders(),
      ]);
      if (ships && ships.length > 0) {
        setShipmentsList(ships);
      } else {
        // Fallback to static mock data
        setShipmentsList(SHIPMENTS.map(s => ({
          id: s.id,
          salesOrderId: s.salesOrderId,
          trackingNumber: s.trackingNumber,
          status: s.status,
          vehicleNumber: s.vehicleNumber,
          driverName: s.driver,
          driverPhone: s.driverPhone,
          deliveryNotes: `Carrier: ${s.carrier}, Weight: ${s.weight}`
        })));
      }

      if (sales && sales.length > 0) {
        setSalesOrdersList(sales);
      } else {
        // Fallback to static mock data
        setSalesOrdersList(SALES_ORDERS.map(so => ({
          id: so.id,
          orderNumber: so.orderNumber,
          customerName: so.customer,
          email: so.email,
          phone: so.phone,
          status: so.status,
          subTotal: so.subtotal,
          taxAmount: so.tax,
          discountAmount: 0,
          totalAmount: so.totalAmount,
          warehouseId: so.warehouseId,
          items: so.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice
          }))
        })));
      }
    } catch (err: any) {
      console.error('Failed to fetch shipment data:', err);
      // Degrading gracefully to static mock data
      setShipmentsList(SHIPMENTS.map(s => ({
        id: s.id,
        salesOrderId: s.salesOrderId,
        trackingNumber: s.trackingNumber,
        status: s.status,
        vehicleNumber: s.vehicleNumber,
        driverName: s.driver,
        driverPhone: s.driverPhone,
        deliveryNotes: `Carrier: ${s.carrier}, Weight: ${s.weight}`
      })));
      setSalesOrdersList(SALES_ORDERS.map(so => ({
        id: so.id,
        orderNumber: so.orderNumber,
        customerName: so.customer,
        email: so.email,
        phone: so.phone,
        status: so.status,
        subTotal: so.subtotal,
        taxAmount: so.tax,
        discountAmount: 0,
        totalAmount: so.totalAmount,
        warehouseId: so.warehouseId,
        items: so.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        }))
      })));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShipmentData();
  }, [fetchShipmentData]);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Shipments & Freight</h1>
          <p className="text-sm text-slate-500 mt-1">Manage active warehouse dispatches, carrier assignments, and real-time tracking numbers.</p>
        </div>
        <button
          onClick={fetchShipmentData}
          title="Refresh from database"
          className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 rounded-xl px-3 py-2.5 border border-brand-200/30 dark:border-brand-500/20 hover:bg-brand-100 transition-all"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl p-4 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Shipments', value: shipmentsList.length },
          { label: 'In Transit',      value: shipmentsList.filter(s => s.status === 'IN_TRANSIT').length },
          { label: 'Delivered',       value: shipmentsList.filter(s => s.status === 'DELIVERED').length },
        ].map(({ label, value }) => (
          <div key={label} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
            <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Shipment Cards */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5 h-44"></div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {shipmentsList.map(shipment => {
            const salesOrder  = salesOrdersList.find(o => Number(o.id) === Number(shipment.salesOrderId));
            const style       = STATUS_STYLES[shipment.status] || STATUS_STYLES['DISPATCHED'];

            return (
              <div key={shipment.id} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden hover:border-brand-500/30 transition-all">

                {/* Tracking Header */}
                <div className="p-5 flex flex-wrap justify-between items-start gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-3 rounded-xl bg-slate-900 text-white">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black font-mono text-brand-600 dark:text-brand-400">{shipment.trackingNumber}</h3>
                        <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${style.badge}`}>
                          <span className={`inline-block h-1.5 w-1.5 rounded-full ${style.dot}`} />
                          {shipment.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Linked to: <span className="font-semibold text-slate-700 dark:text-slate-300">{salesOrder ? salesOrder.orderNumber : `SO ID: ${shipment.salesOrderId}`}</span>
                        &nbsp;· Customer: <span className="font-semibold">{salesOrder ? salesOrder.customerName : 'N/A'}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Vehicle: <span className="font-mono font-semibold">{shipment.vehicleNumber || 'N/A'}</span></p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <p>{shipment.deliveryNotes || ''}</p>
                  </div>
                </div>

                {/* Timeline & Driver */}
                <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3 flex flex-wrap justify-between gap-3 text-xs text-slate-400">
                  <div className="flex gap-5">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      Dispatched: <span className="font-semibold text-slate-600 dark:text-slate-300">{shipment.createdAt ? new Date(shipment.createdAt).toLocaleDateString('en-IN') : 'N/A'}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      Last Update: <span className="font-semibold text-slate-600 dark:text-slate-300">{shipment.updatedAt ? new Date(shipment.updatedAt).toLocaleDateString('en-IN') : 'N/A'}</span>
                    </span>
                  </div>
                  {shipment.driverName && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3" />
                      Driver: <span className="font-semibold text-slate-600 dark:text-slate-300">{shipment.driverName}</span> · {shipment.driverPhone || 'No Phone'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default Shipments;
