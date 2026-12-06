
import { Link } from 'react-router-dom';
import { useCart } from '../context/cart-context';
import './Cart.css';

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <div className="cart-page">
      <header className="cart-header">
        <Link to="/products" className="cart-logo">
          ShopSphere
        </Link>

        <nav>
          <Link to="/products">Continue Shopping</Link>
          <Link to="/profile">My Profile</Link>
        </nav>
      </header>

      <main className="cart-container">
        <div className="cart-title">
          <div>
            <h1>Shopping Cart</h1>
            <p>{cartCount} item(s) in your cart</p>
          </div>

          {cartItems.length > 0 && (
            <button
              className="clear-cart"
              onClick={clearCart}
            >
              Clear Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <section className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>
              Looks like you haven't added any products yet.
            </p>
            <Link to="/products" className="continue-button">
              Explore Products
            </Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-product-image">
                    {item.category}
                  </div>

                  <div className="cart-product-info">
                    <span>{item.category}</span>
                    <h3>{item.name}</h3>
                    <p>SKU: {item.sku}</p>

                    <strong>{formatPrice(item.price)}</strong>

                    <button
                      className="remove-button"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="quantity-section">
                    <label htmlFor={`quantity-${item.id}`}>
                      Quantity
                    </label>

                    <div className="quantity-control">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <span id={`quantity-${item.id}`}>
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stockQuantity}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>

                    <p className="item-subtotal">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </article>
              ))}
            </section>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Items ({cartCount})</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Subtotal</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>

              <button
                className="checkout-button"
                onClick={() =>
                  alert('Checkout will be implemented next.')
                }
              >
                Proceed to Checkout
              </button>

              <Link to="/products" className="back-shopping">
                ← Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default Cart;

