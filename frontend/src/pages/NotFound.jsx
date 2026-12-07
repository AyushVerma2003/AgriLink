import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <p className="font-display text-6xl font-semibold text-field-300 mb-4">404</p>
      <h1 className="text-xl font-semibold mb-2">Page not found</h1>
      <p className="text-field-500 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary inline-block">Back to Home</Link>
    </div>
  );
}
