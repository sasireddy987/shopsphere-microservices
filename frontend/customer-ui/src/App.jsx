import Cart from './pages/Cart';
import { useEffect, useState } from 'react';
import ProductDetails from './pages/ProductDetails';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from 'react-router-dom';

import api from './api';
import ProductCatalogue from './pages/ProductCatalogue';
import { CartProvider } from './context/CartContext';

import './App.css';

// ==========================================
// REGISTER COMPONENT
// ==========================================

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/api/auth/register', form);

      localStorage.setItem('accessToken', response.data.accessToken);

      navigate('/products');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Registration failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="brand">ShopSphere</div>

      <h1>Create your account</h1>

      <p className="subtitle">
        Join ShopSphere and start shopping.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <input
            name="firstName"
            placeholder="First name"
            value={form.firstName}
            onChange={handleChange}
            required
          />

          <input
            name="lastName"
            placeholder="Last name"
            value={form.lastName}
            onChange={handleChange}
            required
          />
        </div>

        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone number"
          value={form.phone}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          minLength={8}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm password"
          value={form.confirmPassword}
          onChange={handleChange}
          required
        />

        {error && <div className="error">{error}</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="switch-link">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}

// ==========================================
// LOGIN COMPONENT
// ==========================================

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await api.post('/api/auth/login', {
        email,
        password,
      });

      localStorage.setItem('accessToken', response.data.accessToken);

      navigate('/products');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="brand">ShopSphere</div>

      <h1>Welcome back</h1>

      <p className="subtitle">
        Sign in to your customer account.
      </p>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <div className="error">{error}</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="switch-link">
        New to ShopSphere? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}

// ==========================================
// PROFILE COMPONENT
// ==========================================

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/api/auth/profile');
        setUser(response.data);
      } catch {
        localStorage.removeItem('accessToken');
        setError('Your session has expired. Please sign in again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const logout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  if (loading) {
    return <div className="auth-card">Loading profile...</div>;
  }

  if (error) {
    return (
      <div className="auth-card">
        <div className="error">{error}</div>
        <Link to="/login">Go to login</Link>
      </div>
    );
  }

  return (
    <div className="auth-card profile-card">
      <div className="brand">ShopSphere</div>

      <h1>My Profile</h1>

      <p className="subtitle">Your account information</p>

      {user && (
        <div className="profile-details">
          <p>
            <strong>Name:</strong> {user.firstName} {user.lastName}
          </p>

          <p>
            <strong>Email:</strong> {user.email}
          </p>

          <p>
            <strong>Phone:</strong> {user.phone || 'Not provided'}
          </p>

          <p>
            <strong>Role:</strong> {user.role}
          </p>

          <p>
            <strong>User ID:</strong> {user.userId}
          </p>
        </div>
      )}

      <Link to="/products" className="shop-link">
        Browse Products
      </Link>

      <button onClick={logout}>Logout</button>
    </div>
  );
}

// ==========================================
// PROTECTED ROUTE
// ==========================================

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('accessToken');

  return token
    ? children
    : <Navigate to="/login" replace />;
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
	  <Route
            path="/cart"
            element={
              <ProtectedRoute>
                 <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <ProductCatalogue />
              </ProtectedRoute>
            }
          />
          
	  <Route
            path="/products/:id"
            element={
              <ProtectedRoute>
                <ProductDetails />
              </ProtectedRoute>
            }
          />
	  <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />



          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;

