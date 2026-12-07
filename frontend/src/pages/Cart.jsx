import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2 } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold mb-3">Your cart is empty</h1>
        <p className="text-field-500 mb-6">Browse fresh produce from farmers near you.</p>
        <Link to="/products" className="btn-primary inline-block">Browse Produce</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-8">Your Cart</h1>

      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div key={item.productId} className="card p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-field-500">by {item.farmerName} &middot; ₹{item.price}/{item.unit}</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max={item.maxQuantity}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                className="input-field w-20"
              />
              <span className="font-medium w-20 text-right">₹{item.price * item.quantity}</span>
              <button
                onClick={() => removeFromCart(item.productId)}
                className="text-field-400 hover:text-red-600 transition-colors"
                aria-label="Remove item"
              >
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 flex items-center justify-between">
        <div>
          <p className="text-field-500 text-sm">Subtotal</p>
          <p className="font-display text-2xl font-semibold">₹{subtotal}</p>
        </div>
        <button onClick={handleCheckout} className="btn-primary">
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
