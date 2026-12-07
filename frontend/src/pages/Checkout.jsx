import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import * as orderApi from '../api/orderApi';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ street: '', city: '', state: '', pincode: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const deliveryFee = subtotal > 500 ? 0 : 40;
  const total = subtotal + deliveryFee;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ product: i.productId, quantity: i.quantity })),
        shippingAddress: form,
        paymentMethod,
      };
      const res = await orderApi.createOrder(payload);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-8">
      <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4">
        <h1 className="font-display text-2xl font-semibold mb-2">Delivery Details</h1>

        <div>
          <label className="block text-sm font-medium mb-1">Street address</label>
          <input name="street" required value={form.street} onChange={handleChange} className="input-field" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input name="city" required value={form.city} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">State</label>
            <input name="state" required value={form.state} onChange={handleChange} className="input-field" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Pincode</label>
            <input name="pincode" required value={form.pincode} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input name="phone" required value={form.phone} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Payment method</label>
          <div className="flex gap-3">
            {['cod', 'online'].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setPaymentMethod(m)}
                className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors ${
                  paymentMethod === m
                    ? 'bg-field-700 text-white border-field-700'
                    : 'border-field-200 hover:border-field-400'
                }`}
              >
                {m === 'cod' ? 'Cash on Delivery' : 'Pay Online'}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full mt-4">
          {submitting ? 'Placing order...' : `Place Order — ₹${total}`}
        </button>
      </form>

      <div className="card p-5 h-fit">
        <h2 className="font-semibold mb-4">Order Summary</h2>
        <div className="space-y-2 text-sm mb-4">
          {items.map((i) => (
            <div key={i.productId} className="flex justify-between">
              <span className="text-field-600">{i.name} &times; {i.quantity}</span>
              <span>₹{i.price * i.quantity}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-field-100 pt-3 space-y-1 text-sm">
          <div className="flex justify-between text-field-500">
            <span>Subtotal</span><span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-field-500">
            <span>Delivery</span><span>{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
          </div>
          <div className="flex justify-between font-semibold text-field-800 pt-1">
            <span>Total</span><span>₹{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
