
import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import api from '../api';

import { useCart } from '../context/cart-context';

import './ProductCatalogue.css';

function ProductCatalogue() {
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState('');

  const [category, setCategory] = useState('');

  const [categories, setCategories] = useState([]);

  const [page, setPage] = useState(0);

  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [message, setMessage] = useState('');

  // ==========================================
  // FETCH PRODUCTS FROM PRODUCT SERVICE
  // ==========================================

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/api/products', {
          params: {
            search: search || undefined,
            category: category || undefined,
            page,
            size: 8,
          },
        });

        const data = response.data;

        const visibleProducts = (data.content || []).filter(
          (product) => product.active
        );

        setProducts(visibleProducts);

        setTotalPages(data.totalPages || 0);

        setCategories((previous) =>
          [
            ...new Set([
              ...previous,
              ...visibleProducts.map(
                (product) => product.category
              ),
            ]),
          ].sort()
        );

      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load products. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, category, page]);

  // ==========================================
  // ADD PRODUCT TO CART
  // ==========================================

  const handleAddToCart = (product) => {
    addToCart(product);

    setMessage(`${product.name} added to your cart!`);
  };

  // ==========================================
  // FORMAT PRICE
  // ==========================================

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  // ==========================================
  // RENDER UI
  // ==========================================

  return (
    <div className="store-page">

      {/* HEADER */}

      <header className="store-header">

        <Link to="/products" className="store-logo">
          ShopSphere
        </Link>

        <nav>
          <Link to="/profile">
            My Profile
          </Link>

          <Link to="/cart" className="cart-button">
            Cart ({cartCount})
          </Link>
        </nav>

      </header>

      {/* HERO SECTION */}

      <section className="store-hero">

        <div>

          <span className="hero-label">
            WELCOME TO SHOPSPHERE
          </span>

          <h1>
            Find products you'll love.
          </h1>

          <p>
            Explore our collection and discover something perfect for you.
          </p>

        </div>

      </section>

      {/* PRODUCT CATALOGUE */}

      <main className="catalogue-container">

        <div className="catalogue-heading">

          <div>
            <h2>Our Products</h2>
            <p>Explore our latest collection</p>
          </div>

          <span className="product-count">
            {products.length} products shown
          </span>

        </div>

        {/* SEARCH AND FILTER */}

        <div className="product-filters">

          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
          />

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(0);
            }}
          >

            <option value="">
              All Categories
            </option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

        </div>

        {/* CART SUCCESS MESSAGE */}

        {message && (
          <div className="cart-success-message">
            {message}

            <Link to="/cart">
              View Cart
            </Link>
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="catalogue-message">
            Loading products...
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="catalogue-error">
            {error}
          </div>
        )}

        {/* EMPTY PRODUCTS */}

        {!loading && !error && products.length === 0 && (
          <div className="catalogue-message">
            No products found. Try another search.
          </div>
        )}

        {/* PRODUCT GRID */}

        {!loading && !error && products.length > 0 && (

          <div className="product-grid">

            {products.map((product) => (

              <article
                className="product-card"
                key={product.id}
              >

                {/* PRODUCT IMAGE / CATEGORY */}

                <Link
                  to={`/products/${product.id}`}
                  className="product-image product-image-link"
                >

                  <span>
                    {product.category}
                  </span>

                </Link>

                {/* PRODUCT INFORMATION */}

                <div className="product-info">

                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3>

                    <Link
                      to={`/products/${product.id}`}
                      className="product-title-link"
                    >
                      {product.name}
                    </Link>

                  </h3>

                  <p className="product-description">
                    {product.description ||
                      'Discover this product from ShopSphere.'}
                  </p>

                  <div className="product-price">
                    {formatPrice(product.price)}
                  </div>

                  <div className="product-stock">

                    {product.stockQuantity > 0
                      ? `${product.stockQuantity} available`
                      : 'Out of stock'}

                  </div>

                  {/* ADD TO CART */}

                  <button
                    className="add-cart-button"
                    disabled={
                      product.stockQuantity <= 0
                    }
                    onClick={() => handleAddToCart(product)}
                  >

                    {product.stockQuantity > 0
                      ? 'Add to Cart'
                      : 'Out of Stock'}

                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

        {/* PAGINATION */}

        {!loading && totalPages > 1 && (

          <div className="pagination">

            <button
              disabled={page === 0}
              onClick={() =>
                setPage((current) => current - 1)
              }
            >
              Previous
            </button>

            <span>
              Page {page + 1} of {totalPages}
            </span>

            <button
              disabled={page + 1 >= totalPages}
              onClick={() =>
                setPage((current) => current + 1)
              }
            >
              Next
            </button>

          </div>

        )}

      </main>

    </div>
  );
}

export default ProductCatalogue;

