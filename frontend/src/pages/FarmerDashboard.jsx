import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiPackage } from 'react-icons/fi';
import * as productApi from '../api/productApi';

export default function FarmerDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    productApi
      .getMyProducts()
      .then((res) => setProducts(res.data))
      .catch(() => toast.error('Could not load your products'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchProducts, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productApi.deleteProduct(id);
      toast.success('Product removed');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete product');
    }
  };

  if (loading) return <p className="text-center py-20 text-field-500">Loading dashboard...</p>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <h1 className="font-display text-3xl font-semibold">My Listings</h1>
        <div className="flex gap-3">
          <Link to="/dashboard/orders" className="btn-secondary flex items-center gap-2">
            <FiPackage /> View Orders
          </Link>
          <Link to="/dashboard/add-product" className="btn-primary flex items-center gap-2">
            <FiPlus /> Add Product
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-field-500 mb-4">You haven't listed any produce yet.</p>
          <Link to="/dashboard/add-product" className="btn-primary inline-block">List Your First Product</Link>
        </div>
      ) : (
        <div className="overflow-x-auto card">
          <table className="w-full text-sm">
            <thead className="bg-field-50 text-field-600 text-left">
              <tr>
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Category</th>
                <th className="p-3 font-medium">Price</th>
                <th className="p-3 font-medium">Stock</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-t border-field-100">
                  <td className="p-3 font-medium">{p.name}</td>
                  <td className="p-3 capitalize text-field-500">{p.category}</td>
                  <td className="p-3">₹{p.price}/{p.unit}</td>
                  <td className="p-3">{p.quantityAvailable} {p.unit}</td>
                  <td className="p-3 capitalize">{p.status.replace('_', ' ')}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-3">
                      <Link
                        to={`/dashboard/edit-product/${p._id}`}
                        className="text-field-500 hover:text-field-700"
                        aria-label="Edit"
                      >
                        <FiEdit2 />
                      </Link>
                      <button
                        onClick={() => handleDelete(p._id, p.name)}
                        className="text-field-500 hover:text-red-600"
                        aria-label="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
