import { Link } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';

export default function ProductCard({ product }) {
  const farmerLabel = product.farmer?.farmName || product.farmer?.name || 'Local Farmer';
  const location = [product.farmer?.address?.city, product.farmer?.address?.state]
    .filter(Boolean)
    .join(', ');

  return (
    <Link
      to={`/products/${product._id}`}
      className="card overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 flex flex-col"
    >
      <div className="h-40 bg-field-100 flex items-center justify-center overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-field-400 text-sm">No image</span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-lg leading-snug">{product.name}</h3>
          {product.isOrganic && (
            <span className="text-xs bg-field-100 text-field-700 px-2 py-0.5 rounded-full whitespace-nowrap">
              Organic
            </span>
          )}
        </div>
        <p className="text-sm text-field-500">by {farmerLabel}</p>
        {location && (
          <p className="text-xs text-field-400 flex items-center gap-1">
            <FiMapPin size={12} /> {location}
          </p>
        )}
        <div className="mt-auto pt-2 flex items-baseline justify-between">
          <span className="font-semibold text-field-800">
            ₹{product.price}
            <span className="text-xs text-field-400 font-normal"> / {product.unit}</span>
          </span>
          <span className="text-xs text-field-400">{product.quantityAvailable} {product.unit} left</span>
        </div>
      </div>
    </Link>
  );
}
