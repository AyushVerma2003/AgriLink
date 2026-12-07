import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMapPin } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'consumer',
    phone: '',
    farmName: '',
    city: '',
    state: '',
  });
  const [coords, setCoords] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        toast.success('Location captured');
      },
      () => toast.error('Could not access your location'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
        farmName: form.role === 'farmer' ? form.farmName : undefined,
        address: { city: form.city, state: form.state },
        ...coords,
      };
      const data = await register(payload);
      toast.success(`Account created — welcome, ${data.name}!`);
      navigate(data.role === 'farmer' ? '/dashboard' : '/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-6 py-16">
      <h1 className="font-display text-3xl font-semibold mb-1">Join AgriLink</h1>
      <p className="text-field-500 mb-8">Sign up as a farmer to sell, or a consumer to buy fresh.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'consumer' })}
            className={`py-3 rounded-md border font-medium transition-colors ${
              form.role === 'consumer'
                ? 'bg-field-700 text-white border-field-700'
                : 'border-field-200 text-field-600 hover:border-field-400'
            }`}
          >
            I'm a Consumer
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'farmer' })}
            className={`py-3 rounded-md border font-medium transition-colors ${
              form.role === 'farmer'
                ? 'bg-field-700 text-white border-field-700'
                : 'border-field-200 text-field-600 hover:border-field-400'
            }`}
          >
            I'm a Farmer
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Full name</label>
          <input name="name" required value={form.name} onChange={handleChange} className="input-field" />
        </div>

        {form.role === 'farmer' && (
          <div>
            <label className="block text-sm font-medium mb-1">Farm / business name</label>
            <input name="farmName" value={form.farmName} onChange={handleChange} className="input-field" placeholder="e.g. Patil Organic Farms" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input type="email" name="email" required value={form.email} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input name="city" value={form.city} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">State</label>
            <input name="state" value={form.state} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <button
          type="button"
          onClick={detectLocation}
          className="text-sm text-field-600 flex items-center gap-1.5 hover:text-field-800"
        >
          <FiMapPin /> {coords ? 'Location captured ✓' : 'Use my current location (for nearby search)'}
        </button>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-sm text-field-500 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-field-700 font-medium hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
