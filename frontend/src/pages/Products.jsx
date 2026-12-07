import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import ProductCard from '../components/ProductCard';
import * as productApi from '../api/productApi';

const CATEGORIES = ['vegetables', 'fruits', 'grains', 'dairy', 'poultry', 'spices', 'pulses', 'other'];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const page = Number(searchParams.get('page') || 1);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.getProducts({
        search: search || undefined,
        category: category || undefined,
        page,
        limit: 12,
      });
      setProducts(res.data);
      setPages(res.pages);
    } catch {
      toast.error('Could not load products');
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(p));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-6">Browse Produce</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          defaultValue={search}
          placeholder="Search for tomatoes, rice, milk..."
          className="input-field sm:max-w-sm"
          onKeyDown={(e) => e.key === 'Enter' && updateParam('search', e.target.value)}
        />
        <select
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="input-field sm:max-w-xs"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c[0].toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-field-500 text-center py-16">Loading produce...</p>
      ) : products.length === 0 ? (
        <p className="text-field-500 text-center py-16">
          No products found. Try a different search or category.
        </p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`w-9 h-9 rounded-md text-sm font-medium transition-colors ${
                    p === page
                      ? 'bg-field-700 text-white'
                      : 'bg-white border border-field-200 hover:border-field-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
