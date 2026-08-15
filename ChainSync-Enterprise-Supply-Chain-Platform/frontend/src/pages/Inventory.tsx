import React, { useState, useEffect, useCallback } from 'react';
import { getInventories, type Inventory as InventoryItem } from '../services/inventoryApi';
import { getProducts, type Product } from '../services/productApi';
import { getWarehouses, type Warehouse } from '../services/warehouseApi';
import { AlertTriangle, CheckCircle, Package, Loader2, AlertCircle } from 'lucide-react';

export const Inventory: React.FC = () => {
  const [inventoriesList, setInventoriesList] = useState<InventoryItem[]>([]);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [warehousesList, setWarehousesList] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [whFilter, setWhFilter] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [invs, prods, whs] = await Promise.all([
        getInventories(),
        getProducts(undefined, undefined, undefined, 0, 100),
        getWarehouses()
      ]);
      setInventoriesList(invs);
      setProductsList(prods.content);
      setWarehousesList(whs);
    } catch (err: any) {
      console.error('Failed to fetch inventory data:', err);
      setError('Could not connect to the backend services. Please check the backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = inventoriesList.filter(i => whFilter === 0 || Number(i.warehouseId) === Number(whFilter));

  const totalItems  = filtered.reduce((s, i) => s + i.quantity, 0);
  const lowStockCnt = filtered.filter(i => i.status === 'LOW_STOCK').length;
  const healthScore = Math.max(0, 100 - lowStockCnt * 8);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Inventory Management</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time stock levels across all active warehouses.</p>
        </div>
        <button
          onClick={fetchData}
          title="Refresh from database"
          className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 rounded-xl px-3 py-2.5 border border-brand-200/30 dark:border-brand-500/20 hover:bg-brand-100 transition-all"
        >
          <Loader2 className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl p-4 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Stock Units',   value: totalItems.toLocaleString('en-IN'), color: 'brand',  Icon: Package },
          { label: 'Low Stock Alerts',    value: `${lowStockCnt} Products`,          color: 'amber',  Icon: AlertTriangle },
          { label: 'Inventory Health',    value: `${healthScore}%`,                  color: 'emerald',Icon: CheckCircle },
        ].map(({ label, value, Icon }) => (
          <div key={label} className={`glass rounded-2xl border border-slate-200/50 dark:border-slate-805/40 p-5 flex items-center gap-4`}>
            <div className={`rounded-xl p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
              <p className="text-xl font-black text-slate-900 dark:text-slate-100 mt-0.5">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Warehouse Filter */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setWhFilter(0)} className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${whFilter === 0 ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
          All Warehouses
        </button>
        {warehousesList.map(wh => (
          <button key={wh.id} onClick={() => setWhFilter(wh.id)} className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${whFilter === wh.id ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {wh.name.split(' ').slice(0, 2).join(' ')}
          </button>
        ))}
      </div>

      {/* Inventory Table */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5 h-20"></div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                  {['Product', 'SKU', 'Warehouse', 'Qty in Stock', 'Reorder Point', 'Fill Level', 'Status'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const product   = productsList.find(p => Number(p.id) === Number(item.productId));
                  const warehouse = warehousesList.find(w => Number(w.id) === Number(item.warehouseId));
                  const fillPct   = Math.min(100, Math.round((item.quantity / (item.reorderPoint * 4)) * 100));
                  return (
                    <tr key={item.id} className="border-b border-slate-50 dark:border-slate-800/30 hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors">
                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">{product ? product.name : `Product ID: ${item.productId}`}</td>
                      <td className="px-5 py-4 font-mono text-slate-400">{product ? product.sku : 'N/A'}</td>
                      <td className="px-5 py-4 text-slate-500">{warehouse ? warehouse.name.split(' ').slice(0,2).join(' ') : `WH ID: ${item.warehouseId}`}</td>
                      <td className="px-5 py-4 font-black text-slate-900 dark:text-slate-100">{item.quantity}</td>
                      <td className="px-5 py-4 text-slate-500">{item.reorderPoint}</td>
                      <td className="px-5 py-4 w-40">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              style={{ width: `${fillPct}%` }}
                              className={`h-full rounded-full ${fillPct < 30 ? 'bg-rose-500' : fillPct < 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 w-8">{fillPct}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          item.status === 'IN_STOCK'   ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' :
                          item.status === 'LOW_STOCK'  ? 'bg-amber-50   text-amber-600   dark:bg-amber-500/10   dark:text-amber-400'   :
                                                         'bg-rose-50    text-rose-600    dark:bg-rose-500/10    dark:text-rose-400'
                        }`}>{item.status ? item.status.replace('_', ' ') : 'UNKNOWN'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
export default Inventory;
