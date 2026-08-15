import React, { useState, useEffect, useCallback } from 'react';
import { Star, Phone, Mail, CheckCircle, Plus, X, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { getSuppliers, createSupplier, type Supplier } from '../services/supplierApi';
import { PURCHASE_ORDERS } from '../data/staticData';

export const Suppliers: React.FC = () => {
  const [suppliersList, setSuppliersList] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [rating, setRating] = useState('4.5');
  const [trustScore, setTrustScore] = useState('90');
  const [errorForm, setErrorForm] = useState('');

  const fetchSuppliersData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSuppliers();
      setSuppliersList(data);
    } catch (err: any) {
      console.error('Failed to fetch suppliers:', err);
      setError('Could not connect to the supplier service. Please check backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliersData();
  }, [fetchSuppliersData]);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorForm('');
    if (!name || !email || !phone || !address) {
      setErrorForm('Please fill in all required fields.');
      return;
    }

    const numRating = parseFloat(rating);
    const numTrust = parseInt(trustScore);

    if (isNaN(numRating) || isNaN(numTrust)) {
      setErrorForm('Rating and Trust Score must be valid numbers.');
      return;
    }

    setSubmitting(true);
    try {
      await createSupplier({
        name,
        email,
        phone,
        address,
        rating: numRating,
        trustScore: numTrust,
      });
      await fetchSuppliersData();
      setIsModalOpen(false);
      resetForm();
    } catch (err: any) {
      console.error('Failed to create supplier:', err);
      setErrorForm(err?.response?.data?.message || 'Failed to save supplier to database.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setRating('4.5');
    setTrustScore('90');
    setErrorForm('');
  };

  const avgTrustScore = suppliersList.length > 0
    ? Math.round(suppliersList.reduce((s, x) => s + x.trustScore, 0) / suppliersList.length)
    : 100;

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Supplier Directory</h1>
          <p className="text-sm text-slate-500 mt-1">{suppliersList.length} verified vendors powering your supply chain.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="flex items-center gap-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 transition-all rounded-xl px-4 py-2.5 shadow-lg shadow-brand-500/25 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add Supplier
          </button>
          <button
            onClick={fetchSuppliersData}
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
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Suppliers',    value: suppliersList.length,                    color: 'brand'   },
          { label: 'Avg Trust Score',    value: `${avgTrustScore}%`,                     color: 'emerald' },
          { label: 'Total POs Issued',   value: PURCHASE_ORDERS.length,                  color: 'blue'    },
        ].map(({ label, value, color }) => (
          <div key={label} className={`glass rounded-2xl border border-${color}-200/30 dark:border-${color}-500/20 p-5`}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
            <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-6 space-y-4 animate-pulse">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-2/3"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/2"></div>
              <div className="space-y-2 border-t border-b border-slate-100 dark:border-slate-800/50 py-3">
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4"></div>
              </div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
            </div>
          ))}
        </div>
      )}

      {/* Supplier Cards */}
      {!loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {suppliersList.map(supplier => {
            const supplierPOs = PURCHASE_ORDERS.filter(po => po.supplierId === supplier.id);
            const totalSpend  = supplierPOs.reduce((s, po) => s + po.totalAmount, 0);

            return (
              <div key={supplier.id} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-6 space-y-4 hover:border-brand-500/30 transition-all group animate-fade-in-up">

                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-slate-900 dark:text-slate-100 leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{supplier.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{supplier.address?.split(',')[0] || 'Unknown location'}</p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500 bg-amber-50 dark:bg-amber-500/10 rounded-xl px-2.5 py-1 shrink-0">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <span className="text-xs font-bold">{supplier.rating}</span>
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-1.5 border-t border-b border-slate-100 dark:border-slate-800/50 py-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{supplier.email || 'No email provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{supplier.phone || 'No phone provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CheckCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{supplier.address || 'No address provided'}</span>
                  </div>
                </div>

                {/* Trust Score Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500">
                    <span>Trust Score</span>
                    <span>{supplier.trustScore}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      style={{ width: `${supplier.trustScore}%` }}
                      className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                    />
                  </div>
                </div>

                {/* Stats Footer */}
                <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 overflow-hidden">
                  {[
                    { label: 'Total POs',   value: supplierPOs.length },
                    { label: 'On-Time %',   value: `97%` },
                    { label: 'Total Spend', value: totalSpend > 0 ? `₹${(totalSpend / 1e7).toFixed(1)}Cr` : '₹0' },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-2.5 text-center">
                      <p className="text-[9px] font-bold uppercase text-slate-400">{label}</p>
                      <p className="text-xs font-black text-slate-700 dark:text-slate-300 mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {suppliersList.length === 0 && !loading && (
            <div className="col-span-full text-center py-16 text-slate-400">
              <Plus className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">No suppliers found.</p>
              <p className="text-xs mt-1">Add a supplier to connect to DB.</p>
            </div>
          )}
        </div>
      )}

      {/* Add Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg glass rounded-3xl border border-slate-200/50 dark:border-slate-800/40 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">Add New Supplier</h3>
              <button
                onClick={() => { setIsModalOpen(false); setErrorForm(''); }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorForm && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl p-3 text-xs font-semibold">
                ⚠️ {errorForm}
              </div>
            )}

            <form onSubmit={handleAddSupplier} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Supplier Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Samsung India Electronics"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91-98765-43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="arun.sharma@samsung.in"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Rating (1.0 - 5.0) *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="5.0"
                    required
                    value={rating}
                    onChange={e => setRating(e.target.value)}
                    placeholder="4.8"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Trust Score (0-100) *</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={trustScore}
                    onChange={e => setTrustScore(e.target.value)}
                    placeholder="96"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Address / Location *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Gurugram, Haryana"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); setErrorForm(''); }}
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
                  {submitting ? 'Adding...' : 'Add Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Suppliers;
