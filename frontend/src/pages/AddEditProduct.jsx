import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMapPin, FiX } from 'react-icons/fi';
import * as productApi from '../api/productApi';

const CATEGORIES = ['vegetables', 'fruits', 'grains', 'dairy', 'poultry', 'spices', 'pulses', 'other'];
const UNITS = ['kg', 'gram', 'quintal', 'ton', 'dozen', 'piece', 'litre'];
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';

const emptyForm = {
  name: '',
  description: '',
  category: 'vegetables',
  price: '',
  unit: 'kg',
  quantityAvailable: '',
  isOrganic: false,
  harvestDate: '',
};

export default function AddEditProduct() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [coords, setCoords] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    productApi
      .getProductById(id)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name,
          description: p.description,
          category: p.category,
          price: p.price,
          unit: p.unit,
          quantityAvailable: p.quantityAvailable,
          isOrganic: p.isOrganic,
          harvestDate: p.harvestDate ? p.harvestDate.slice(0, 10) : '',
        });
        setExistingImages(p.images || []);
      })
      .catch(() => toast.error('Could not load product'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  useEffect(() => {
    const nextPreviews = selectedImages.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews(nextPreviews);

    return () => nextPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [selectedImages]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';

    if (files.length === 0) return;
    if (selectedImages.length + files.length > MAX_IMAGES) {
      toast.error(`You can upload a maximum of ${MAX_IMAGES} images`);
      return;
    }

    const invalidFile = files.find(
      (file) => !ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE
    );
    if (invalidFile) {
      if (!ACCEPTED_IMAGE_TYPES.includes(invalidFile.type)) {
        toast.error('Only JPG, JPEG, PNG, and WEBP images are allowed');
      } else {
        toast.error(`${invalidFile.name} is larger than 5MB`);
      }
      return;
    }

    setSelectedImages((current) => [...current, ...files]);
  };

  const removeSelectedImage = (index) => {
    setSelectedImages((current) => current.filter((_, imageIndex) => imageIndex !== index));
  };

  const appendFormValue = (formData, name, value) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(name, String(value));
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        toast.success('Location captured for this listing');
      },
      () => toast.error('Could not access your location'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      appendFormValue(payload, 'name', form.name);
      appendFormValue(payload, 'description', form.description);
      appendFormValue(payload, 'category', form.category);
      appendFormValue(payload, 'price', Number(form.price));
      appendFormValue(payload, 'unit', form.unit);
      appendFormValue(payload, 'quantityAvailable', Number(form.quantityAvailable));
      appendFormValue(payload, 'isOrganic', form.isOrganic);
      appendFormValue(payload, 'harvestDate', form.harvestDate);
      appendFormValue(payload, 'latitude', coords?.latitude);
      appendFormValue(payload, 'longitude', coords?.longitude);

      selectedImages.forEach((file) => payload.append('images', file));

      if (isEdit) {
        await productApi.updateProduct(id, payload);
        toast.success('Product updated');
      } else {
        await productApi.createProduct(payload);
        toast.success('Product listed successfully');
      }
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message;
      toast.error(msg || 'Could not save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center py-20 text-field-500">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-8">
        {isEdit ? 'Edit Listing' : 'List New Produce'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Product name</label>
          <input name="name" required value={form.name} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            required
            rows={3}
            maxLength={1000}
            value={form.description}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select name="category" value={form.category} onChange={handleChange} className="input-field">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Unit</label>
            <select name="unit" value={form.unit} onChange={handleChange} className="input-field">
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Price (₹)</label>
            <input type="number" name="price" min="0" step="0.01" required value={form.price} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Quantity available</label>
            <input type="number" name="quantityAvailable" min="0" required value={form.quantityAvailable} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Harvest date</label>
          <input type="date" name="harvestDate" value={form.harvestDate} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label htmlFor="product-images" className="block text-sm font-medium mb-1">
            Product images
          </label>
          <input
            id="product-images"
            type="file"
            accept={ACCEPTED_IMAGE_EXTENSIONS}
            multiple
            onChange={handleImageChange}
            className="input-field"
          />
          <p className="text-xs text-field-500 mt-1">
            JPG, JPEG, PNG, or WEBP. Up to {MAX_IMAGES} images, 5MB each.
          </p>

          {(existingImages.length > 0 || previews.length > 0) && (
            <div className="flex flex-wrap gap-3 mt-3">
              {existingImages.map((image) => (
                <img
                  key={image}
                  src={image}
                  alt="Existing product"
                  className="w-20 h-20 object-cover rounded-md border border-field-200"
                />
              ))}
              {previews.map((preview, index) => (
                <div key={`${preview.file.name}-${preview.file.lastModified}`} className="relative">
                  <img
                    src={preview.url}
                    alt={`Selected product ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-md border border-field-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeSelectedImage(index)}
                    className="absolute -top-2 -right-2 bg-field-700 text-white rounded-full p-1"
                    aria-label={`Remove selected image ${index + 1}`}
                  >
                    <FiX size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="isOrganic" checked={form.isOrganic} onChange={handleChange} className="accent-field-700" />
          This is organically grown
        </label>

        <button
          type="button"
          onClick={detectLocation}
          className="text-sm text-field-600 flex items-center gap-1.5 hover:text-field-800"
        >
          <FiMapPin /> {coords ? 'Location captured for this listing ✓' : 'Use current location (defaults to your profile location otherwise)'}
        </button>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'List Product'}
        </button>
      </form>
    </div>
  );
}
