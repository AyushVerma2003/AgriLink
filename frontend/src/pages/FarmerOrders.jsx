import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as orderApi from '../api/orderApi';
import StatusBadge from '../components/StatusBadge';

export default function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getFarmerOrders()
      .then((res) => setOrders(res.data))
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-center py-20 text-field-500">Loading orders...</p>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <Link to="/dashboard" className="text-sm text-field-500 hover:underline">
        &larr; Back to dashboard
      </Link>
      <h1 className="font-display text-3xl font-semibold mt-4 mb-8">Incoming Orders</h1>

      {orders.length === 0 ? (
        <p className="text-field-500 text-center py-16">No orders yet for your listings.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link
              key={o._id}
              to={`/orders/${o._id}`}
              className="card p-5 flex items-center justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <p className="font-medium">Order #{o._id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-field-500">
                  {o.consumer?.name} &middot; {new Date(o.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold mb-1">₹{o.totalAmount}</p>
                <StatusBadge status={o.orderStatus} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
