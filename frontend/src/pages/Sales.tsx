import React, { useState, useEffect, useCallback } from 'react';
import { SALES_ORDERS } from '../data/staticData';
import { getSalesOrders, type SalesOrder } from '../services/salesApi';
import { getProducts, type Product } from '../services/productApi';
import { getWarehouses, type Warehouse } from '../services/warehouseApi';
import { FileText, CheckCircle, Loader, MapPin, Phone, Mail, RefreshCw, AlertCircle } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  DELIVERED:  'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  PROCESSING: 'bg-blue-50    text-blue-700    dark:bg-blue-500/10    dark:text-blue-400',
  CONFIRMED:  'bg-indigo-50  text-indigo-700  dark:bg-indigo-500/10  dark:text-indigo-400',
  CANCELLED:  'bg-rose-50    text-rose-700    dark:bg-rose-500/10    dark:text-rose-400',
};

export const Sales: React.FC = () => {
  const [salesOrdersList, setSalesOrdersList] = useState<SalesOrder[]>([]);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSalesData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sales, prods, whs] = await Promise.all([
        getSalesOrders(),
        getProducts(undefined, undefined, undefined, 0, 100),
        getWarehouses(),
      ]);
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
      setProductsList(prods.content);
      setWarehouses(whs);
    } catch (err: any) {
      console.error('Failed to fetch sales data:', err);
      // Degrading gracefully to static mock data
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
    fetchSalesData();
  }, [fetchSalesData]);

  const totalRevenue = salesOrdersList.reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Sales Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Manage client sales orders, invoicing totals, and dispatch fulfillment status.</p>
        </div>
        <button
          onClick={fetchSalesData}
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
          { label: 'Total Orders',     value: salesOrdersList.length },
          { label: 'Total Revenue',    value: `₹${totalRevenue.toLocaleString('en-IN')}` },
          { label: 'Avg Order Value',  value: `₹${salesOrdersList.length > 0 ? Math.round(totalRevenue / salesOrdersList.length).toLocaleString('en-IN') : '0'}` },
        ].map(({ label, value }) => (
          <div key={label} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Sales Order Cards */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5 h-44"></div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {salesOrdersList.map(order => {
            const warehouse = warehouses.find(w => Number(w.id) === Number(order.warehouseId));

            return (
              <div key={order.id} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden hover:border-brand-500/30 transition-all">

                {/* Order Header */}
                <div className="p-5 flex flex-wrap justify-between items-start gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/10">
                      <FileText className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-slate-100">{order.orderNumber}</h3>
                      <div className="mt-1 space-y-0.5 text-xs text-slate-500">
                        <div className="text-slate-800 dark:text-slate-200 font-bold mb-1">Customer: {order.customerName}</div>
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3 w-3" /> {order.email}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3 w-3" /> {order.phone}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3 w-3" /> Dispatched from: {warehouse ? warehouse.name.split(' ').slice(0,2).join(' ') : `WH ID: ${order.warehouseId}`}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${STATUS_STYLES[order.status] || 'bg-slate-100 text-slate-700'}`}>
                      {order.status === 'DELIVERED' ? <CheckCircle className="h-3.5 w-3.5" /> : <Loader className="h-3.5 w-3.5 animate-spin" />}
                      {order.status}
                    </span>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400">Invoice Total</p>
                      <p className="text-xl font-black text-slate-900 dark:text-slate-100">₹{order.totalAmount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="border-t border-slate-100 dark:border-slate-800">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                        <th className="px-5 py-2 text-left text-[10px] font-bold uppercase tracking-widest text-slate-400">Product</th>
                        <th className="px-5 py-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Qty</th>
                        <th className="px-5 py-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Unit Price</th>
                        <th className="px-5 py-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, idx) => {
                        const product = productsList.find(p => Number(p.id) === Number(item.productId));
                        return (
                          <tr key={idx} className="border-t border-slate-50 dark:border-slate-800/30">
                            <td className="px-5 py-2.5 font-semibold text-slate-700 dark:text-slate-300">{product ? product.name : `Product ID: ${item.productId}`}</td>
                            <td className="px-5 py-2.5 text-right text-slate-500">{item.quantity}</td>
                            <td className="px-5 py-2.5 text-right text-slate-500">₹{(item.unitPrice ?? 0).toLocaleString('en-IN')}</td>
                            <td className="px-5 py-2.5 text-right font-bold text-slate-800 dark:text-slate-200">₹{((item.quantity ?? 0) * (item.unitPrice ?? 0)).toLocaleString('en-IN')}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Invoice Totals */}
                <div className="px-5 py-3 bg-slate-50/50 dark:bg-slate-900/20 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                  <div className="flex gap-6">
                    <span>Subtotal: <span className="font-bold text-slate-700 dark:text-slate-300">₹{(order.subTotal ?? 0).toLocaleString('en-IN')}</span></span>
                    <span>GST (18%): <span className="font-bold text-slate-700 dark:text-slate-300">₹{(order.taxAmount ?? 0).toLocaleString('en-IN')}</span></span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">Total: ₹{(order.totalAmount ?? 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex gap-4">
                    <span>Order Date: <span className="font-semibold">{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'N/A'}</span></span>
                    {order.status === 'DELIVERED' && <span>Delivered: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{order.updatedAt ? new Date(order.updatedAt).toLocaleDateString('en-IN') : 'Yes'}</span></span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default Sales;
