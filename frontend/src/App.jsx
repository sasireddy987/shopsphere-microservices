
import { useEffect, useMemo, useState } from 'react'

import {
  ShoppingCart,
  Search,
  User,
  Heart,
  Truck,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Laptop,
  Smartphone,
  Watch,
  Camera,
  Gamepad2,
  Monitor,
  ArrowRight,
  Menu,
  X,
  LoaderCircle,
  AlertCircle,
  RefreshCcw
} from 'lucide-react'

import api from './services/api'
import Login from './components/Login'
import Register from './components/Register'
import './App.css'

const categories = [
  { name: 'Electronics', icon: Laptop },
  { name: 'Furniture', icon: Monitor },
  { name: 'Mobiles', icon: Smartphone },
  { name: 'Audio', icon: Headphones },
  { name: 'Wearables', icon: Watch },
  { name: 'Cameras', icon: Camera },
  { name: 'Gaming', icon: Gamepad2 }
]

const getProductImage = (product) => {
  const category = product.category?.toLowerCase() || ''
  const productName = product.name?.toLowerCase() || ''

  if (category.includes('laptop') || productName.includes('laptop')) {
    return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600'
  }

  if (category.includes('electronic')) {
    return 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600'
  }

  if (category.includes('furniture') || productName.includes('chair')) {
    return 'https://images.unsplash.com/photo-1503602642458-232111445657?w=600'
  }

  if (category.includes('mobile')) {
    return 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600'
  }

  if (category.includes('audio')) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'
  }

  if (category.includes('wearable')) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'
  }

  if (category.includes('camera')) {
    return 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600'
  }

  if (category.includes('gaming')) {
    return 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=600'
  }

  return 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600'
}

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const [cart, setCart] = useState([])
  const [mobileMenu, setMobileMenu] = useState(false)

  // Authentication modal states
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)

  // Restore user session
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = sessionStorage.getItem('user')

    try {
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  // Save user profile after authentication
  const saveUserSession = (user) => {
    const savedUser = {
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role
    }

    sessionStorage.setItem('user', JSON.stringify(savedUser))
    setCurrentUser(savedUser)
  }

  // Login success handler
  const handleLogin = (user) => {
    saveUserSession(user)
    setShowLogin(false)

    // Reload products with authenticated JWT
    fetchProducts()
  }

  // Registration success handler
  const handleRegister = (user) => {
    if (user.accessToken) {
      sessionStorage.setItem('accessToken', user.accessToken)
    }

    saveUserSession(user)
    setShowRegister(false)

    // Reload products with authenticated JWT
    fetchProducts()
  }

  // Fetch products from Product Service
  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/products')

      const productList = response.data.content || []

      setProducts(productList.filter(product => product.active))
    } catch (err) {
      console.error('Product API error:', err)

      if (err.response?.status === 401) {
        setError('Your session is not authenticated. Please log in to view products.')
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view these products.')
      } else {
        setError('Unable to connect to Product Service. Please check whether the backend is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Initial product loading
  useEffect(() => {
    let cancelled = false

    api.get('/api/products')
      .then(response => {
        if (!cancelled) {
          const productList = response.data.content || []
          setProducts(productList.filter(product => product.active))
        }
      })
      .catch(err => {
        console.error('Product API error:', err)

        if (!cancelled) {
          if (err.response?.status === 401) {
            setError('Your session is not authenticated. Please log in to view products.')
          } else if (err.response?.status === 403) {
            setError('You do not have permission to view these products.')
          } else {
            setError('Unable to connect to Product Service. Please check whether the backend is running.')
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Search and category filtering
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        (product.description || '').toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        category === 'All' || product.category === category

      return matchesSearch && matchesCategory
    })
  }, [products, search, category])

  // Add products to local frontend cart
  const addToCart = (product) => {
    setCart(previous => {
      const existing = previous.find(item => item.id === product.id)

      if (existing) {
        return previous.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...previous, { ...product, quantity: 1 }]
    })
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price)

  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">

        <a href="#home" className="brand">
          <ShoppingCart size={30} />
          <span>ShopSphere</span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#categories">Categories</a>
          <a href="#products">Orders</a>
        </nav>

        <div className="search-box">
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          <Search size={20} />
        </div>

        <div className="nav-actions">

          {/* Login */}
          <button
            className="login-button"
            onClick={() => {
              setShowRegister(false)
              setShowLogin(true)
            }}
          >
            <User size={17} />
            {currentUser ? currentUser.firstName : 'Login'}
          </button>

          {/* Register */}
          <button
            className="register-button"
            onClick={() => {
              setShowLogin(false)
              setShowRegister(true)
            }}
          >
            Register
          </button>

          {/* Cart */}
          <button
            className="cart-button"
            aria-label="Shopping cart"
          >
            <ShoppingCart size={23} />
            <span>{cartCount}</span>
          </button>

        </div>
      </header>

      <main>

        {/* Hero banner */}
        <section className="hero" id="home">

          <div className="hero-content">
            <span className="hero-tag">NEW ARRIVALS</span>

            <h1>
              Latest Electronics
              <br />
              at Best Prices
            </h1>

            <p>Laptops, Mobiles, Accessories and More</p>

            <a href="#products" className="shop-button">
              Shop Now
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000"
              alt="Latest electronic products"
            />
          </div>

        </section>

        {/* Benefits */}
        <section className="benefits">

          <div>
            <Truck />
            <span>
              <b>Free Delivery</b>
              <small>On orders above ₹999</small>
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <b>Secure Payment</b>
              <small>Safe and secure checkout</small>
            </span>
          </div>

          <div>
            <RefreshCw />
            <span>
              <b>Easy Returns</b>
              <small>7 days return policy</small>
            </span>
          </div>

          <div>
            <Headphones />
            <span>
              <b>24/7 Support</b>
              <small>Always here to help</small>
            </span>
          </div>

        </section>

        {/* Categories */}
        <section className="categories-section" id="categories">

          <div className="section-heading">
            <h2>Shop by Category</h2>
          </div>

          <div className="category-grid">

            {categories.map(({ name, icon: Icon }) => (
              <button
                key={name}
                className={
                  category === name
                    ? 'category-card selected'
                    : 'category-card'
                }
                onClick={() =>
                  setCategory(category === name ? 'All' : name)
                }
              >
                <Icon size={29} />
                <span>{name}</span>
              </button>
            ))}

          </div>

        </section>

        {/* Products */}
        <section className="products-section" id="products">

          <div className="section-heading">

            <div>
              <h2>Featured Products</h2>
              <p>Discover products from our store</p>
            </div>

            <button
              className="view-all"
              onClick={() => {
                setCategory('All')
                setSearch('')
              }}
            >
              View All
              <ArrowRight size={17} />
            </button>

          </div>

          {/* Loading */}
          {loading && (
            <div className="api-message loading-message">
              <LoaderCircle className="loading-spinner" size={28} />
              <h3>Loading products...</h3>
              <p>Connecting to ShopSphere Product Service</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="api-message error-message">
              <AlertCircle size={30} />
              <h3>Unable to load products</h3>
              <p>{error}</p>

              <button
                onClick={fetchProducts}
                className="retry-button"
              >
                <RefreshCcw size={17} />
                Try Again
              </button>

              {error.includes('not authenticated') && (
                <button
                  className="retry-button"
                  onClick={() => setShowLogin(true)}
                >
                  Login to continue
                </button>
              )}
            </div>
          )}

          {/* Product cards */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="product-grid">

              {filteredProducts.map(product => (
                <article className="product-card" key={product.id}>

                  <button
                    className="wishlist"
                    aria-label={`Add ${product.name} to wishlist`}
                  >
                    <Heart size={19} />
                  </button>

                  <div className="product-image">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      loading="lazy"
                    />
                  </div>

                  <div className="product-info">

                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <p>{product.description}</p>

                    <strong>{formatPrice(product.price)}</strong>

                    <small className="stock-info">
                      {product.stockQuantity > 0
                        ? `${product.stockQuantity} available`
                        : 'Out of stock'}
                    </small>

                    <button
                      className="add-cart"
                      disabled={!product.stockQuantity || product.stockQuantity <= 0}
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingCart size={17} />
                      Add to Cart
                    </button>

                  </div>

                </article>
              ))}

            </div>
          )}

          {/* Empty results */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="api-message">
              <Search size={30} />
              <h3>No products found</h3>
              <p>Try another product name or category.</p>

              <button
                className="retry-button"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                }}
              >
                Clear Filters
              </button>
            </div>
          )}

        </section>

      </main>

      {/* Footer */}
      <footer>
        <div className="footer-brand">ShopSphere</div>
        <p>
          © 2026 ShopSphere. Built with React and Spring Boot.
        </p>
      </footer>

      {/* Login modal */}
      {showLogin && (
        <Login
          onLogin={handleLogin}
          onClose={() => setShowLogin(false)}
        />
      )}

      {/* Registration modal */}
      {showRegister && (
        <Register
          onRegister={handleRegister}
          onClose={() => setShowRegister(false)}
          onSwitchToLogin={() => {
            setShowRegister(false)
            setShowLogin(true)
          }}
        />
      )}

    </div>
  )
}

export default App

