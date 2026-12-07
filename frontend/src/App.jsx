import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Nearby from './pages/Nearby';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import OrderDetail from './pages/OrderDetail';
import FarmerDashboard from './pages/FarmerDashboard';
import AddEditProduct from './pages/AddEditProduct';
import FarmerOrders from './pages/FarmerOrders';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/nearby" element={<Nearby />} />

          {/* Consumer only */}
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <PrivateRoute roles={['consumer']}>
                <Checkout />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute roles={['consumer']}>
                <MyOrders />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            }
          />

          {/* Farmer only */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute roles={['farmer']}>
                <FarmerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/add-product"
            element={
              <PrivateRoute roles={['farmer']}>
                <AddEditProduct />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/edit-product/:id"
            element={
              <PrivateRoute roles={['farmer']}>
                <AddEditProduct />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/orders"
            element={
              <PrivateRoute roles={['farmer']}>
                <FarmerOrders />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
