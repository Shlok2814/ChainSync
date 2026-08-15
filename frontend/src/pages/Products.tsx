import React, { useState, useEffect, useCallback } from 'react';
import { Search, Package, Tag, Star, Plus, X, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import {
  getProducts, getCategories, getBrands, createProduct,
  type Product, type Category, type Brand
} from '../services/productApi';

// ─── Fallback Data (shown while API loads or on error) ───────────────────────
const FALLBACK_CATEGORIES: Category[] = [
  { id: 1, name: 'Smartphones' }, { id: 2, name: 'Laptops & Computers' },
  { id: 3, name: 'Audio & Headphones' }, { id: 4, name: 'Accessories' },
  { id: 5, name: 'Television' },
];
const FALLBACK_BRANDS: Brand[] = [
  { id: 1, name: 'Samsung' }, { id: 2, name: 'Apple' },
  { id: 3, name: 'Dell' }, { id: 4, name: 'Logitech' }, { id: 5, name: 'Sony' },
];

export const Products: React.FC = () => {
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [categories,   setCategories]   = useState<Category[]>(FALLBACK_CATEGORIES);
  const [brands,       setBrands]       = useState<Brand[]>(FALLBACK_BRANDS);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [search,       setSearch]       = useState('');
  const [catFilter,    setCatFilter]    = useState(0);
  const [isModalOpen,  setIsModalOpen]  = useState(false);
  const [submitting,   setSubmitting]   = useState(false);

  // Form State
  const [name,        setName]        = useState('');
  const [sku,         setSku]         = useState('');
  const [catId,       setCatId]       = useState(1);
  const [brandId,     setBrandId]     = useState(1);
  const [price,       setPrice]       = useState('');
  const [costPrice,   setCostPrice]   = useState('');
  const [description, setDescription] = useState('');
  const [formError,   setFormError]   = useState('');

  // ─── Fetch products and metadata ──────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [page, cats, brnds] = await Promise.all([
        getProducts(),
        getCategories(),
        getBrands(),
      ]);
      setProductsList(page.content);
      if (cats.length > 0) setCategories(cats);
      if (brnds.length > 0) setBrands(brnds);
    } catch (err: any) {
      console.error('Failed to fetch products:', err);
      setError('Could not connect to the product service. Showing cached data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ─── Client-side filtering ────────────────────────────────────────────────
  const filtered = productsList.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
      || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 0 || p.category?.id === catFilter;
    return matchSearch && matchCat;
  });

  // ─── Form Submit → POST to API ────────────────────────────────────────────
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name || !sku || !price) {
      setFormError('Please fill in all required fields.');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setFormError('MRP must be a valid positive number.');
      return;
    }

    setSubmitting(true);
    try {
      await createProduct(
        { name, sku: sku.toUpperCase(), description, price: numPrice, unit: 'PCS' },
        Number(catId),
        Number(brandId)
      );
      // Refresh the full list from server
      await fetchProducts();
      setIsModalOpen(false);
      resetForm();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data || 'Failed to save product. Please try again.';
      setFormError(typeof msg === 'string' ? msg : 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName(''); setSku(''); setCatId(1); setBrandId(1);
    setPrice(''); setCostPrice('');
    setDescription(''); setFormError('');
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">Product Catalog</h1>
          <p className="text-sm text-slate-500 mt-1">
            {loading ? 'Loading...' : `${productsList.length} registered products across ${categories.length} categories`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="flex items-center gap-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 transition-all rounded-xl px-4 py-2.5 shadow-lg shadow-brand-500/25"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
          <button
            onClick={fetchProducts}
            title="Refresh from database"
            className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 rounded-xl px-3 py-2.5 border border-brand-200/30 dark:border-brand-500/20 hover:bg-brand-100 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 rounded-xl px-4 py-2.5 border border-brand-200/30 dark:border-brand-500/20">
            <Package className="h-4 w-4" />
            Live Database
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl p-4 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or SKU…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCatFilter(0)}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition-all ${catFilter === 0 ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
          >All</button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id)}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition-all ${catFilter === c.id ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
            >{c.name}</button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5 space-y-4 animate-pulse">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3"></div>
              <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
              <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
            </div>
          ))}
        </div>
      )}

      {/* Product Cards */}
      {!loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map(product => {
            return (
              <div key={product.id} className="glass rounded-2xl border border-slate-200/50 dark:border-slate-800/40 p-5 space-y-4 hover:border-brand-500/30 hover:shadow-lg transition-all group animate-fade-in-up">
                {/* SKU badge */}
                <div className="flex justify-between items-start">
                  <span className="font-mono text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-900 rounded-lg px-2 py-1">{product.sku}</span>
                  <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${product.active ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400' : 'text-slate-500 bg-slate-100 dark:bg-slate-800'}`}>
                    {product.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>

                {/* Name */}
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{product.description}</p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-full px-2 py-0.5">
                    <Tag className="h-2.5 w-2.5" />{product.category?.name || '—'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 rounded-full px-2 py-0.5">
                    <Star className="h-2.5 w-2.5" />{product.brand?.name || '—'}
                  </span>
                </div>

                {/* Pricing */}
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 p-3 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">MRP</p>
                    <p className="text-xs font-black text-slate-900 dark:text-slate-100 mt-0.5">
                      ₹{product.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Unit</p>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mt-0.5">{product.unit}</p>
                  </div>
                </div>

                {/* Brand footer */}
                <p className="text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  Brand: <span className="font-semibold text-slate-600 dark:text-slate-300">{product.brand?.name}</span>
                  {' · '}Category: <span className="font-semibold text-slate-600 dark:text-slate-300">{product.category?.name}</span>
                </p>
              </div>
            );
          })}

          {filtered.length === 0 && !loading && (
            <div className="col-span-full text-center py-16 text-slate-400">
              <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">No products found.</p>
              <p className="text-xs mt-1">Try adjusting your search or category filter.</p>
            </div>
          )}
        </div>
      )}

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass rounded-3xl border border-slate-200/50 dark:border-slate-800/40 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">Add New Product</h3>
              <button
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Product Name *</label>
                  <input
                    type="text" required value={name} onChange={e => setName(e.target.value)}
                    placeholder="Samsung Galaxy Book4"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">SKU Code *</label>
                  <input
                    type="text" required value={sku} onChange={e => setSku(e.target.value)}
                    placeholder="SAM-GB4-512-SLV"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Category</label>
                  <select
                    value={catId} onChange={e => setCatId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Brand</label>
                  <select
                    value={brandId} onChange={e => setBrandId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">MRP (Selling Price ₹) *</label>
                  <input
                    type="number" required min="1" value={price} onChange={e => setPrice(e.target.value)}
                    placeholder="120000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cost Price ₹ (Optional)</label>
                  <input
                    type="number" min="0" value={costPrice} onChange={e => setCostPrice(e.target.value)}
                    placeholder="90000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Description</label>
                <textarea
                  value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Enter product details..."
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); resetForm(); }}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors shadow-lg shadow-brand-500/25 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {submitting ? 'Saving…' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Products;
