import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMapPin, FiPhone } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import * as productApi from '../api/productApi';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productApi
      .getProductById(id)
      .then((res) => setProduct(res.data))
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-center py-20 text-field-500">Loading...</p>;
  if (!product) return <p className="text-center py-20 text-field-500">Product not found.</p>;

  const handleAddToCart = () => {
    if (user?.role === 'farmer') {
      toast.error('Farmer accounts cannot purchase produce');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    addToCart(product, qty);
    toast.success(`Added ${qty} ${product.unit} of ${product.name} to cart`);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 grid md:grid-cols-2 gap-10">
      <div className="h-72 md:h-full bg-field-100 rounded-lg flex items-center justify-center overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-field-400">No image available</span>
        )}
      </div>

      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <h1 className="font-display text-3xl font-semibold">{product.name}</h1>
          {product.isOrganic && (
            <span className="text-xs bg-field-100 text-field-700 px-2.5 py-1 rounded-full whitespace-nowrap">
              Organic
            </span>
          )}
        </div>

        <p className="text-2xl font-semibold text-field-800 mb-1">
          ₹{product.price} <span className="text-sm text-field-400 font-normal">/ {product.unit}</span>
        </p>
        <p className="text-sm text-field-500 mb-6">{product.quantityAvailable} {product.unit} available</p>

        <p className="text-field-600 mb-6 leading-relaxed">{product.description}</p>

        <div className="card p-4 mb-6">
          <p className="font-medium mb-1">
            Sold by {product.farmer?.farmName || product.farmer?.name}
          </p>
          {(product.location?.city || product.location?.state) && (
            <p className="text-sm text-field-500 flex items-center gap-1.5">
              <FiMapPin size={14} /> {[product.location.city, product.location.state].filter(Boolean).join(', ')}
            </p>
          )}
          {product.farmer?.phone && (
            <p className="text-sm text-field-500 flex items-center gap-1.5 mt-1">
              <FiPhone size={14} /> {product.farmer.phone}
            </p>
          )}
        </div>

        {product.inStock ? (
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="1"
              max={product.quantityAvailable}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(product.quantityAvailable, Number(e.target.value))))}
              className="input-field w-24"
            />
            <button onClick={handleAddToCart} className="btn-primary flex-1">
              Add to Cart
            </button>
          </div>
        ) : (
          <p className="text-red-600 font-medium">Currently sold out</p>
        )}

        <Link to="/products" className="block text-sm text-field-500 hover:underline mt-6">
          &larr; Back to all produce
        </Link>
      </div>
    </div>
  );
}
