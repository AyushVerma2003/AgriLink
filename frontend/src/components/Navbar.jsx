import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiShoppingCart, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-field-700 text-white sticky top-0 z-40 shadow-md">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="font-display text-2xl font-semibold tracking-tight">
          Agri<span className="text-harvest-400">Link</span>
        </Link>

        <button
          className="sm:hidden text-2xl"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>

        <div className="hidden sm:flex items-center gap-6 text-sm font-medium">
          <Link to="/products" className="hover:text-harvest-300 transition-colors">
            Browse Produce
          </Link>
          <Link to="/nearby" className="hover:text-harvest-300 transition-colors">
            Farmers Near Me
          </Link>

          {user?.role === 'consumer' && (
            <Link to="/cart" className="relative hover:text-harvest-300 transition-colors">
              <FiShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-harvest-400 text-field-900 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <>
              <Link
                to={user.role === 'farmer' ? '/dashboard' : '/orders'}
                className="hover:text-harvest-300 transition-colors flex items-center gap-1.5"
              >
                <FiUser /> {user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="hover:text-harvest-300 transition-colors flex items-center gap-1.5"
              >
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-harvest-300 transition-colors">
                Login
              </Link>
              <Link to="/register" className="bg-harvest-400 text-field-900 px-4 py-2 rounded-md font-semibold hover:bg-harvest-300 transition-colors">
                Join AgriLink
              </Link>
            </>
          )}
        </div>
      </nav>

      {menuOpen && (
        <div className="sm:hidden bg-field-800 px-4 py-3 flex flex-col gap-3 text-sm">
          <Link to="/products" onClick={() => setMenuOpen(false)}>Browse Produce</Link>
          <Link to="/nearby" onClick={() => setMenuOpen(false)}>Farmers Near Me</Link>
          {user?.role === 'consumer' && (
            <Link to="/cart" onClick={() => setMenuOpen(false)}>Cart ({itemCount})</Link>
          )}
          {user ? (
            <>
              <Link to={user.role === 'farmer' ? '/dashboard' : '/orders'} onClick={() => setMenuOpen(false)}>
                {user.role === 'farmer' ? 'Dashboard' : 'My Orders'}
              </Link>
              <button onClick={handleLogout} className="text-left">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}>Join AgriLink</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
