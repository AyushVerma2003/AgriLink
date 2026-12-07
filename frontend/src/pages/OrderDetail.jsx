import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import * as orderApi from '../api/orderApi';
import StatusBadge from '../components/StatusBadge';

const STAGES = ['placed', 'confirmed', 'harvested', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchOrder = () => {
    orderApi
      .getOrderById(id)
      .then((res) => setOrder(res.data))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchOrder, [id]);

  const advanceStatus = async (nextStatus) => {
    setUpdating(true);
    try {
      await orderApi.updateOrderStatus(id, { orderStatus: nextStatus });
      toast.success(`Order marked as ${nextStatus}`);
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update order');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <p className="text-center py-20 text-field-500">Loading order...</p>;
  if (!order) return <p className="text-center py-20 text-field-500">Order not found.</p>;

  const currentIndex = STAGES.indexOf(order.orderStatus);
  const isFarmerInvolved =
    user?.role === 'farmer' &&
    order.items.some((i) => (i.farmer?._id || i.farmer) === user._id);

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <Link to={user?.role === 'farmer' ? '/dashboard/orders' : '/orders'} className="text-sm text-field-500 hover:underline">
        &larr; Back to orders
      </Link>

      <div className="flex items-center justify-between mt-4 mb-8">
        <h1 className="font-display text-2xl font-semibold">
          Order #{order._id.slice(-8).toUpperCase()}
        </h1>
        <StatusBadge status={order.orderStatus} />
      </div>

      {order.orderStatus !== 'cancelled' && (
        <div className="flex items-center mb-10">
          {STAGES.map((stage, i) => (
            <div key={stage} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    i <= currentIndex ? 'bg-field-700 text-white' : 'bg-field-100 text-field-400'
                  }`}
                >
                  {i + 1}
                </div>
                <p className="text-[11px] mt-1 capitalize text-field-500 whitespace-nowrap">{stage}</p>
              </div>
              {i < STAGES.length - 1 && (
                <div className={`h-0.5 flex-1 mx-1 ${i < currentIndex ? 'bg-field-700' : 'bg-field-100'}`} />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card p-5 mb-6">
        <h2 className="font-semibold mb-3">Items</h2>
        <div className="space-y-2 text-sm">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-field-600">{item.name} &times; {item.quantity} {item.unit}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-field-100 mt-3 pt-3 flex justify-between font-semibold">
          <span>Total</span><span>₹{order.totalAmount}</span>
        </div>
      </div>

      <div className="card p-5 mb-6">
        <h2 className="font-semibold mb-2">Shipping Address</h2>
        <p className="text-sm text-field-600">
          {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
          {order.shippingAddress.pincode}
        </p>
        <p className="text-sm text-field-500 mt-1">Phone: {order.shippingAddress.phone}</p>
      </div>

      {isFarmerInvolved && order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled' && (
        <div className="card p-5">
          <h2 className="font-semibold mb-3">Update Status</h2>
          <div className="flex flex-wrap gap-2">
            {STAGES.slice(currentIndex + 1).map((stage) => (
              <button
                key={stage}
                disabled={updating}
                onClick={() => advanceStatus(stage)}
                className="btn-secondary capitalize"
              >
                Mark as {stage}
              </button>
            ))}
            <button
              disabled={updating}
              onClick={() => advanceStatus('cancelled')}
              className="px-4 py-2 text-sm text-red-600 hover:underline"
            >
              Cancel order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
