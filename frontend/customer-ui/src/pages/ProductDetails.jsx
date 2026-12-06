
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/cart-context';
import './ProductDetails.css';

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, cartCount } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(`/api/products/${id}`);

        setProduct(response.data);
      } catch (err) {
        setError(
          err.response?.status === 404
            ? 'Product not found.'
            : err.response?.data?.message ||
              'Unable to load product details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || !product.active || product.stockQuantity <= 0) {
      return;
    }

    for (let i = 0; i < quantity; i += 1) {
      addToCart(product);
    }

    setMessage(`${product.name} added to your cart.`);
  };

  if (loading) {
    return (
      <div className="details-message">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="details-message">
        <h2>{error || 'Product not found.'}</h2>
        <Link to="/products">Back to Products</Link>
      </div>
    );
  }

  const available = product.active && product.stockQuantity > 0;

  return (
    <div className="details-page">
      <header className="details-header">
        <Link to="/products" className="details-logo">
          ShopSphere
        </Link>

        <nav>
          <Link to="/products">Products</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/cart" className="details-cart-link">
            Cart ({cartCount})
          </Link>
        </nav>
      </header>

      <main className="details-container">
        <div className="details-breadcrumb">
          <Link to="/products">Products</Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <section className="details-card">
          <div className="details-image">
            <span>{product.category}</span>
          </div>

          <div className="details-information">
            <span className="details-category">
              {product.category}
            </span>

            <h1>{product.name}</h1>

            <div className="details-price">
              ₹{Number(product.price).toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>

            <div className="details-description">
              <h3>Product Description</h3>
              <p>
                {product.description ||
                  'No product description available.'}
              </p>
            </div>

            <div className="details-meta">
              <p>
                <strong>SKU:</strong> {product.sku}
              </p>

              <p>
                <strong>Category:</strong> {product.category}
              </p>

              <p>
                <strong>Availability:</strong>{' '}
                <span className={available ? 'in-stock' : 'out-stock'}>
                  {available
                    ? `${product.stockQuantity} available`
                    : 'Out of stock'}
                </span>
              </p>
            </div>

            {available && (
              <div className="details-purchase">
                <label htmlFor="product-quantity">
                  Quantity
                </label>

                <div className="details-quantity">
                  <button
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                    disabled={quantity <= 1}
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(product.stockQuantity, current + 1)
                      )
                    }
                    disabled={quantity >= product.stockQuantity}
                  >
                    +
                  </button>
                </div>

                <button
                  className="details-add-button"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>
              </div>
            )}

            {!available && (
              <button className="details-add-button" disabled>
                Currently Unavailable
              </button>
            )}

            {message && (
              <div className="details-success">
                {message}{' '}
                <Link to="/cart">View Cart</Link>
              </div>
            )}

            <Link to="/products" className="details-back">
              ← Continue Shopping
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProductDetails;

