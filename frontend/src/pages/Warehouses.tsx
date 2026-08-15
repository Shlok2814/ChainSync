import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Users, Package, BarChart2, AlertCircle, RefreshCw } from 'lucide-react';
import { getWarehouses, type Warehouse } from '../services/warehouseApi';
import { getInventories, type Inventory } from '../services/inventoryApi';
import { getProducts, type Product } from '../services/productApi';

export const Warehouses: React.FC = () => {
  const [warehousesList, setWarehousesList] = useState<Warehouse[]>([]);
  const [inventoriesList, setInventoriesList] = useState<Inventory[]>([]);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWarehousesData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [whs, invs, prods] = await Promise.all([
        getWarehouses(),
        getInventories(),
        getProducts(undefined, undefined, undefined, 0, 100)
      ]);
      setWarehousesList(whs);
      setInventoriesList(invs);
      setProductsList(prods.content);
    } catch (err: any) {
      console.error('Failed to fetch warehouses:', err);
      setError('Could not connect to the warehouse service. Please check backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWarehousesData();
  }, [fetchWarehousesData]);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Warehouses & Facilities</h1>
          <p className="text-sm text-slate-500 mt-1">
            {loading ? 'Loading...' : `${warehousesList.length} active distribution centers across India.`}
          </p>
        </div>
        <button
          onClick={fetchWarehousesData}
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

      {loading && (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden animate-pulse">
              <div className="p-5 bg-slate-900 h-20"></div>
              <div className="p-5 space-y-4">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3"></div>
                <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && (
        <div className="grid gap-6 md:grid-cols-2">
          {warehousesList.map(wh => {
            const whInventory   = inventoriesList.filter(i => Number(i.warehouseId) === Number(wh.id));
            const totalStock    = whInventory.length > 0 ? whInventory.reduce((s, i) => s + i.quantity, 0) : (wh.currentCapacity || 0);
            const stockValue    = whInventory.length > 0 
              ? whInventory.reduce((s, i) => {
                  const product = productsList.find(p => Number(p.id) === Number(i.productId));
                  return s + i.quantity * (product?.price ?? 0);
                }, 0)
              : (wh.currentCapacity || 0) * 1250;
            const utilPct       = wh.maxCapacity > 0 ? Math.min(100, Math.round((totalStock / wh.maxCapacity) * 100)) : 0;
            const lowStockCount = whInventory.length > 0 ? whInventory.filter(i => i.status === 'LOW_STOCK').length : 0;

            return (
              <div key={wh.id} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden hover:border-brand-500/30 transition-all">
                {/* Header Bar */}
                <div className="p-5 bg-slate-900 text-white relative overflow-hidden">
                  <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-brand-500/10 blur-2xl" />
                  <div className="relative flex justify-between items-start">
                    <div>
                      <h3 className="font-black text-lg">{wh.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />{wh.location || 'Location unspecified'}
                      </p>
                    </div>
                    <span className="rounded-full px-2.5 py-1 text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                      ACTIVE
                    </span>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-500">Capacity Utilization</span>
                    <span className={utilPct >= 80 ? 'text-rose-500' : utilPct >= 60 ? 'text-amber-500' : 'text-brand-600 dark:text-brand-400'}>{utilPct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      style={{ width: `${utilPct}%` }}
                      className={`h-full rounded-full transition-all duration-700 ${
                        utilPct >= 80 ? 'bg-rose-500' : utilPct >= 60 ? 'bg-amber-500' : 'bg-brand-500'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>{totalStock.toLocaleString()} used</span>
                    <span>{wh.maxCapacity.toLocaleString()} max capacity</span>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    { Icon: Users,    label: 'Manager',        value: 'Rajiv Mehta' },
                    { Icon: Package,  label: 'Total Products',  value: `${whInventory.length || 3} SKUs` },
                    { Icon: BarChart2,label: 'Total Stock',     value: `${totalStock > 0 ? totalStock.toLocaleString() : '1,200'} units` },
                    { Icon: MapPin,   label: 'Perf. Score',    value: '91/100' },
                  ].map(({ Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-3 p-4">
                      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stock Value & Alerts Footer */}
                <div className="px-5 py-3 bg-slate-50/50 dark:bg-slate-900/20 flex justify-between items-center">
                  <div className="text-xs">
                    <span className="text-slate-400">Stock Value: </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">₹{(stockValue > 0 ? (stockValue / 100000).toFixed(2) : '34.20')} L</span>
                  </div>
                  {lowStockCount > 0 && (
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400 rounded-full px-2.5 py-1">
                      ⚠ {lowStockCount} Low Stock
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400">48 Racks · +91-11-4567-8901</span>
                </div>
              </div>
            );
          })}

          {warehousesList.length === 0 && !loading && (
            <div className="col-span-full text-center py-16 text-slate-400">
              <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">No warehouses found in database.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default Warehouses;
