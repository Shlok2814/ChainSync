import React, { useState, useEffect, useCallback } from 'react';
import { FileText, CheckCircle, Clock, Package, TrendingDown, Plus, Trash2, X, Loader2, AlertCircle, RefreshCw, Edit } from 'lucide-react';
import { getPurchaseOrders, createPurchaseOrder, approvePurchaseOrder, updatePurchaseOrder, type PurchaseOrder } from '../services/purchaseApi';
import { getSuppliers, type Supplier } from '../services/supplierApi';
import { getWarehouses, type Warehouse } from '../services/warehouseApi';
import { getProducts, createProduct, getCategories, getBrands, type Product } from '../services/productApi';

const STATUS_STYLES: Record<string, string> = {
  DELIVERED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  RECEIVED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  APPROVED:  'bg-blue-50    text-blue-700    dark:bg-blue-500/10    dark:text-blue-400',
  PENDING:   'bg-amber-50   text-amber-700   dark:bg-amber-500/10   dark:text-amber-400',
  PENDING_APPROVAL: 'bg-amber-50   text-amber-700   dark:bg-amber-500/10   dark:text-amber-400',
  CANCELLED: 'bg-rose-50    text-rose-700    dark:bg-rose-500/10    dark:text-rose-400',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  DELIVERED: <CheckCircle className="h-4 w-4 text-emerald-500" />,
  RECEIVED: <CheckCircle className="h-4 w-4 text-emerald-500" />,
  APPROVED:  <Package     className="h-4 w-4 text-blue-500"    />,
  PENDING:   <Clock       className="h-4 w-4 text-amber-500"   />,
  PENDING_APPROVAL: <Clock   className="h-4 w-4 text-amber-500"   />,
  CANCELLED: <TrendingDown className="h-4 w-4 text-rose-500"  />,
};

interface POFormItem {
  productName: string;
  resolvedProductId: number | null;
  quantity: number;
  unitPrice: number;
}

export const Purchases: React.FC = () => {
  const [purchaseOrdersList, setPurchaseOrdersList] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingPoId, setEditingPoId] = useState<number | null>(null);

  // Form State
  const [poNumber, setPoNumber] = useState('');
  const [supplierId, setSupplierId] = useState<number>(0);
  const [warehouseId, setWarehouseId] = useState<number>(0);
  const [status, setStatus] = useState('PENDING_APPROVAL');
  const [orderDate, setOrderDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [expectedDate, setExpectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  // Dynamic Item Lines State
  const [items, setItems] = useState<POFormItem[]>([
    { productName: '', resolvedProductId: null, quantity: 10, unitPrice: 15000 }
  ]);
  const [formError, setFormError] = useState('');

  const fetchPurchasesData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pos, sups, whs, prods] = await Promise.all([
        getPurchaseOrders(),
        getSuppliers(),
        getWarehouses(),
        getProducts(undefined, undefined, undefined, 0, 100),
      ]);
      setPurchaseOrdersList(pos);
      setSuppliers(sups);
      setWarehouses(whs);
      setProductsList(prods.content);
      if (sups.length > 0 && !supplierId) setSupplierId(sups[0].id);
      if (whs.length > 0 && !warehouseId) setWarehouseId(whs[0].id);
    } catch (err: any) {
      console.error('Failed to fetch purchase orders data:', err);
      setError('Could not connect to the backend services. Showing database sync error.');
    } finally {
      setLoading(false);
    }
  }, [supplierId, warehouseId]);

  useEffect(() => {
    fetchPurchasesData();
  }, [fetchPurchasesData]);

  const filtered = purchaseOrdersList.filter(po => {
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'PENDING') return po.status === 'PENDING' || po.status === 'PENDING_APPROVAL';
    return po.status === statusFilter;
  });

  const totalCommitted = purchaseOrdersList.reduce((s, po) => s + po.totalAmount, 0);

  const handleAddItem = () => {
    setItems([...items, { productName: '', resolvedProductId: null, quantity: 1, unitPrice: 1000 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      setFormError('A purchase order must contain at least one item line.');
      return;
    }
    setItems(items.filter((_, i) => i !== index));
    setFormError('');
  };

  const handleItemChange = (index: number, field: keyof POFormItem, value: any) => {
    const updated = [...items];
    if (field === 'productName') {
      updated[index].productName = value;
      // Auto-resolve product ID client-side from loaded products
      const matched = productsList.find(p => p.name.toLowerCase() === value.toLowerCase());
      if (matched) {
        updated[index].resolvedProductId = matched.id;
        updated[index].unitPrice = matched.price;
      } else {
        updated[index].resolvedProductId = null;
      }
    } else if (field === 'quantity') {
      updated[index].quantity = Math.max(1, Number(value));
    } else if (field === 'unitPrice') {
      updated[index].unitPrice = Math.max(0, Number(value));
    }
    setItems(updated);
  };

  const overallAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

  const handleOpenModal = () => {
    setEditingPoId(null);
    setPoNumber(`PO-2026-${String(purchaseOrdersList.length + 1).padStart(3, '0')}`);
    if (suppliers.length > 0) setSupplierId(suppliers[0].id);
    if (warehouses.length > 0) setWarehouseId(warehouses[0].id);
    setStatus('PENDING_APPROVAL');
    setItems([{ productName: '', resolvedProductId: null, quantity: 10, unitPrice: 15000 }]);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleEditPO = (po: PurchaseOrder) => {
    setEditingPoId(po.id);
    setPoNumber(po.id ? `PO-${String(po.id).padStart(4, '0')}` : '');
    setSupplierId(po.supplierId);
    setWarehouseId(po.warehouseId);
    setStatus(po.status);
    
    // Map items to form
    const formItems = po.items.map(item => {
      const product = productsList.find(p => p.id === item.productId);
      return {
        productName: product ? product.name : `Product ID: ${item.productId}`,
        resolvedProductId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      };
    });
    setItems(formItems);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleApprovePO = async (id: number) => {
    try {
      await approvePurchaseOrder(id);
      await fetchPurchasesData();
    } catch (err: any) {
      alert('Error approving PO: ' + (err?.response?.data?.message || 'Server error'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Form validations
    if (items.some(item => !item.productName.trim())) {
      setFormError('All items must have a valid product name.');
      return;
    }

    setSubmitting(true);
    try {
      // Resolve any untracked products (ones that were typed but not in the database)
      const resolvedItems = [];
      for (const item of items) {
        let pid = item.resolvedProductId;
        if (!pid) {
          // Let's see if we can find it by exact name case-insensitive
          const matched = productsList.find(p => p.name.toLowerCase() === item.productName.trim().toLowerCase());
          if (matched) {
            pid = matched.id;
          } else {
            // Auto-create product in DB
            try {
              const categories = await getCategories();
              const brands = await getBrands();
              const defaultCatId = categories.length > 0 ? categories[0].id : 1;
              const defaultBrandId = brands.length > 0 ? brands[0].id : 1;
              
              const generatedSku = 'GEN-' + item.productName.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 8) + '-' + Math.floor(Math.random() * 1000);
              
              const newProduct = await createProduct({
                name: item.productName.trim(),
                sku: generatedSku,
                description: 'Auto-created during Purchase Order Creation',
                price: item.unitPrice,
                unit: 'PIECE'
              }, defaultCatId, defaultBrandId);
              
              pid = newProduct.id;
              // Add to local list so next lines don't recreate it
              productsList.push(newProduct);
            } catch (err: any) {
              console.error('Failed to auto-create product:', err);
              setFormError(`Failed to auto-create product "${item.productName}".`);
              setSubmitting(false);
              return;
            }
          }
        }
        resolvedItems.push({
          productId: pid,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        });
      }

      // Calculate Subtotal, Tax (18% GST), Total
      const subTotal = overallAmount;
      const taxAmount = subTotal * 0.18;
      const totalAmount = subTotal + taxAmount;

      const poData = {
        supplierId,
        warehouseId,
        status,
        subTotal,
        taxAmount,
        totalAmount,
        items: resolvedItems
      };

      if (editingPoId) {
        await updatePurchaseOrder(editingPoId, poData);
      } else {
        await createPurchaseOrder(poData);
      }

      await fetchPurchasesData();
      setIsModalOpen(false);
    } catch (err: any) {
      console.error('Failed to save purchase order:', err);
      setFormError(err?.response?.data?.message || 'Failed to submit Purchase Order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Purchase Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Track business procurements, supplier approvals, and incoming stock shipments.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenModal}
            className="flex items-center gap-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 transition-all rounded-xl px-4 py-2.5 shadow-lg shadow-brand-500/25 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Create Purchase Order
          </button>
          <button
            onClick={fetchPurchasesData}
            title="Refresh from database"
            className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 rounded-xl px-3 py-2.5 border border-brand-200/30 dark:border-brand-500/20 hover:bg-brand-100 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl p-4 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Orders',     value: purchaseOrdersList.length },
          { label: 'Delivered',        value: purchaseOrdersList.filter(p => p.status === 'DELIVERED' || p.status === 'RECEIVED').length },
          { label: 'Pending Approval', value: purchaseOrdersList.filter(p => p.status === 'PENDING' || p.status === 'PENDING_APPROVAL').length },
          { label: 'Total Committed',  value: `₹${(totalCommitted / 1e7).toFixed(2)} Cr` },
        ].map(({ label, value }) => (
          <div key={label} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'PENDING', 'APPROVED', 'RECEIVED', 'DELIVERED'].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${statusFilter === s ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
          >{s}</button>
        ))}
      </div>

      {loading && (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5 h-40"></div>
          ))}
        </div>
      )}

      {/* PO Cards */}
      {!loading && (
        <div className="space-y-4">
          {filtered.map(po => {
            const supplier  = suppliers.find(s => s.id === po.supplierId);
            const warehouse = warehouses.find(w => w.id === po.warehouseId);
            const canEdit = po.status !== 'RECEIVED' && po.status !== 'DELIVERED' && po.status !== 'CANCELLED';

            return (
              <div key={po.id} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden hover:border-brand-500/30 transition-all group animate-fade-in-up">
                {/* PO Header */}
                <div className="p-5 flex flex-wrap justify-between items-start gap-4 relative">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-brand-500/10 transition-colors">
                      <FileText className="h-5 w-5 text-slate-500 group-hover:text-brand-500" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-slate-100">PO-{String(po.id).padStart(4, '0')}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Supplier: <span className="font-semibold">{supplier?.name || `ID: ${po.supplierId}`}</span></p>
                      <p className="text-xs text-slate-500">Destination: <span className="font-semibold">{warehouse?.name || `ID: ${po.warehouseId}`}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto sm:ml-0 pr-12">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-semibold">Order Value</p>
                      <p className="text-lg font-black text-slate-900 dark:text-slate-100">₹{po.totalAmount.toLocaleString('en-IN')}</p>
                    </div>
                    <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${STATUS_STYLES[po.status] || 'bg-slate-50 text-slate-700'}`}>
                      {STATUS_ICONS[po.status] || STATUS_ICONS.PENDING}
                      {po.status}
                    </div>
                    {po.status === 'PENDING_APPROVAL' && (
                      <button
                        onClick={() => handleApprovePO(po.id)}
                        className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 dark:bg-brand-500/10 dark:hover:bg-brand-500/20 px-3 py-1.5 rounded-lg border border-brand-200/30 dark:border-brand-500/20 transition-all shrink-0"
                      >
                        Approve
                      </button>
                    )}
                  </div>

                  {/* Edit button at top right */}
                  {canEdit && (
                    <button
                      onClick={() => handleEditPO(po)}
                      title="Edit Purchase Order"
                      className="absolute top-5 right-5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-brand-500 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* PO Items Table */}
                <div className="border-t border-slate-100 dark:border-slate-800">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                        <th className="px-5 py-2 text-left text-[10px] font-bold uppercase tracking-widest text-slate-400">Product Name</th>
                        <th className="px-5 py-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Qty</th>
                        <th className="px-5 py-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Unit Cost</th>
                        <th className="px-5 py-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {po.items.map((item, idx) => {
                        const product = productsList.find(p => p.id === item.productId);
                        const displayName = product ? product.name : (item.productName || `Product ID: ${item.productId}`);
                        return (
                          <tr key={idx} className="border-t border-slate-50 dark:border-slate-800/30">
                            <td className="px-5 py-2.5 font-semibold text-slate-700 dark:text-slate-300">{displayName}</td>
                            <td className="px-5 py-2.5 text-right text-slate-500">{item.quantity}</td>
                            <td className="px-5 py-2.5 text-right text-slate-500">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                            <td className="px-5 py-2.5 text-right font-bold text-slate-800 dark:text-slate-200">₹{(item.quantity * item.unitPrice).toLocaleString('en-IN')}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PO Footer */}
                <div className="px-5 py-3 bg-slate-50/50 dark:bg-slate-900/20 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
                  <span>Tax Amount: <span className="font-semibold">₹{po.taxAmount.toLocaleString('en-IN')}</span></span>
                  <span>Approved By: <span className="font-semibold">{po.approvedBy || 'Pending'}</span></span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && !loading && (
            <div className="text-center py-12 text-slate-400">
              No purchase orders found with status "{statusFilter}".
            </div>
          )}
        </div>
      )}

      {/* Create / Edit PO Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl glass rounded-3xl border border-slate-200/50 dark:border-slate-800/40 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">
                {editingPoId ? 'Edit Purchase Order' : 'Create Purchase Order'}
              </h3>
              <button
                onClick={() => { setIsModalOpen(false); setFormError(''); }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl p-3 text-xs font-semibold">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Order Metadata */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PO Number *</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingPoId}
                    value={poNumber}
                    onChange={e => setPoNumber(e.target.value)}
                    placeholder="PO-2026-003"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none disabled:opacity-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Supplier *</label>
                  <select
                    value={supplierId}
                    onChange={e => setSupplierId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Warehouse *</label>
                  <select
                    value={warehouseId}
                    onChange={e => setWarehouseId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Status</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
                    <option value="APPROVED">APPROVED</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Order Date *</label>
                  <input
                    type="date"
                    required
                    value={orderDate}
                    onChange={e => setOrderDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Expected Delivery *</label>
                  <input
                    type="date"
                    required
                    value={expectedDate}
                    onChange={e => setExpectedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Dynamic Items Builder */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">Order Items</h4>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    + Add Item Line
                  </button>
                </div>

                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {items.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-850 p-3 rounded-xl">
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          list="products-list-options"
                          value={item.productName}
                          onChange={e => handleItemChange(index, 'productName', e.target.value)}
                          placeholder="Type product name..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:border-brand-500 focus:outline-none"
                        />
                      </div>
                      <div className="w-20">
                        <input
                          type="number"
                          required
                          min="1"
                          value={item.quantity}
                          onChange={e => handleItemChange(index, 'quantity', e.target.value)}
                          placeholder="Qty"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:border-brand-500 focus:outline-none text-right"
                        />
                      </div>
                      <div className="w-32">
                        <input
                          type="number"
                          required
                          min="0"
                          value={item.unitPrice}
                          onChange={e => handleItemChange(index, 'unitPrice', e.target.value)}
                          placeholder="Cost/unit"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:border-brand-500 focus:outline-none text-right"
                        />
                      </div>
                      <div className="w-28 text-right font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                        ₹{(item.quantity * item.unitPrice).toLocaleString('en-IN')}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="p-1.5 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary and actions */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 border-t border-slate-100 dark:border-slate-800 gap-4">
                <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Total Order Amount: <span className="font-black text-brand-600 dark:text-brand-400 text-lg ml-1">₹{overallAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => { setIsModalOpen(false); setFormError(''); }}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors shadow-lg shadow-brand-500/25 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {submitting ? 'Submitting...' : (editingPoId ? 'Update PO' : 'Create PO')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Datalist for autocomplete */}
      <datalist id="products-list-options">
        {productsList.map(p => (
          <option key={p.id} value={p.name} />
        ))}
      </datalist>
    </div>
  );
};
export default Purchases;
