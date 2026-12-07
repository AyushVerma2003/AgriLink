import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiMapPin, FiCrosshair } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import * as productApi from '../api/productApi';

export default function Nearby() {
  const [coords, setCoords] = useState(null);
  const [distance, setDistance] = useState(25);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const detectAndSearch = (radiusKm = distance) => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });
        try {
          const res = await productApi.getNearbyProducts({
            lat: latitude,
            lng: longitude,
            distance: radiusKm,
          });
          setProducts(res.data);
          setSearched(true);
        } catch {
          toast.error('Could not fetch nearby produce');
        } finally {
          setLoading(false);
        }
      },
      () => {
        toast.error('Location access denied. Enable it in your browser to use this feature.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleDistanceChange = (val) => {
    setDistance(val);
    if (coords) {
      productApi
        .getNearbyProducts({ lat: coords.latitude, lng: coords.longitude, distance: val })
        .then((res) => setProducts(res.data))
        .catch(() => toast.error('Could not refresh results'));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-2">Farmers Near Me</h1>
      <p className="text-field-500 mb-8 max-w-xl">
        Use your location to discover farmers selling fresh produce within your radius —
        the closer the farm, the fresher it arrives.
      </p>

      <div className="card p-6 mb-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <button onClick={() => detectAndSearch()} className="btn-primary flex items-center gap-2">
          <FiCrosshair /> {loading ? 'Locating...' : 'Use my current location'}
        </button>

        {coords && (
          <div className="flex items-center gap-3 text-sm">
            <label htmlFor="distance" className="text-field-600 font-medium">
              Radius: {distance} km
            </label>
            <input
              id="distance"
              type="range"
              min="1"
              max="100"
              value={distance}
              onChange={(e) => handleDistanceChange(Number(e.target.value))}
              className="w-40 accent-field-700"
            />
          </div>
        )}
      </div>

      {!searched && !loading && (
        <p className="text-field-400 text-center py-16 flex flex-col items-center gap-2">
          <FiMapPin size={28} />
          Click "Use my current location" to see farmers near you.
        </p>
      )}

      {searched && products.length === 0 && (
        <p className="text-field-500 text-center py-16">
          No farmers found within {distance} km. Try widening the radius.
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
