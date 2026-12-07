import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as orderApi from '../api/orderApi';
import StatusBadge from '../components/StatusBadge';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getMyOrders()
      .then((res) => setOrders(res.data))
      .catch(() => toast.error('Could not load your orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-center py-20 text-field-500">Loading orders...</p>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-field-500 mb-4">You haven't placed any orders yet.</p>
          <Link to="/products" className="btn-primary inline-block">Browse Produce</Link>
        </div>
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
                  {o.items.length} item{o.items.length > 1 ? 's' : ''} &middot;{' '}
                  {new Date(o.createdAt).toLocaleDateString()}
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
