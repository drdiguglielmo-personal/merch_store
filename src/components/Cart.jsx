import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import './Cart.css';

const Cart = () => {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <h1>Shopping Cart</h1>
        <p>Your cart is empty</p>
        <Link to="/" className="continue-shopping-btn">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1>Shopping Cart ({getTotalItems()} items)</h1>
      <div className="cart-items">
        {cartItems.map((item, index) => {
          const itemKey = item.selectedSize ? `${item.id}-${item.selectedSize}` : item.id;
          return (
            <div key={itemKey || index} className="cart-item">
              <div className="cart-item-image">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} />
              ) : (
                <img src="/NROTClogo.png" alt="ND Navy ROTC" className="placeholder-image small" />
              )}
              </div>
              <div className="cart-item-info">
                <h3>{item.name}</h3>
                {item.selectedSize && (
                  <p className="cart-item-size">Size: {item.selectedSize}</p>
                )}
                <p className="cart-item-price">${item.price.toFixed(2)} each</p>
              </div>
              <div className="cart-item-quantity">
                <div>
                  <label>Qty:</label>
                  <input
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={(e) => {
                      const newQuantity = parseInt(e.target.value) || 0;
                      updateQuantity(item, newQuantity);
                    }}
                  />
                </div>
                <small className="quantity-hint">(0 to remove)</small>
              </div>
              <div className="cart-item-total">
                <p>${(item.price * item.quantity).toFixed(2)}</p>
              </div>
              <button
                onClick={() => removeFromCart(item)}
                className="remove-btn"
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>
      <div className="cart-summary">
        <div className="cart-total">
          <h2>Total: ${getTotalPrice().toFixed(2)}</h2>
        </div>
        <div className="cart-actions">
          <button onClick={clearCart} className="clear-cart-btn">
            Clear Cart
          </button>
          <Link to="/checkout" className="checkout-btn">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;

