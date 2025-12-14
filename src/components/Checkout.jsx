import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import stripePromise from '../config/stripe';
import Parse from '../config/parse';
import { useCart } from '../context/CartContext';
import { OrderService } from '../services/orderService';
import './Checkout.css';

// Inner component that uses Stripe hooks
const CheckoutInner = ({ clientSecret: clientSecretProp, paymentError: paymentErrorProp }) => {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Use clientSecret and paymentError from props (managed by parent)
  const clientSecret = clientSecretProp;
  const paymentError = paymentErrorProp;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(null);
  };

  // Payment initialization is now handled by parent component

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (cartItems.length === 0) {
      setError('Your cart is empty');
      setLoading(false);
      return;
    }

    // Only require stripe/elements if we have clientSecret (payment processing enabled)
    if (clientSecret && (!stripe || !elements)) {
      setError('Stripe is not loaded. Please wait...');
      setLoading(false);
      return;
    }

    // Validate address fields
    if (!formData.streetAddress || !formData.city || !formData.state || !formData.zipCode) {
      setError('Please fill in all address fields');
      setLoading(false);
      return;
    }

    try {
      // For now, we'll process the order without Stripe payment
      // Once you set up your backend, uncomment the Stripe payment code below
      
      // If clientSecret is available, process payment with Stripe
      if (clientSecret) {
        const { error: stripeError } = await stripe.confirmPayment({
          elements,
          clientSecret,
          confirmParams: {
            return_url: `${window.location.origin}/order-success`,
            payment_method_data: {
              billing_details: {
                name: formData.customerName,
                email: formData.customerEmail,
                address: {
                  line1: formData.streetAddress,
                  city: formData.city,
                  state: formData.state,
                  postal_code: formData.zipCode,
                  country: formData.country,
                },
              },
            },
          },
        });

        if (stripeError) {
          setError(stripeError.message);
          setLoading(false);
          return;
        }
      } else {
        // Fallback: Create order without payment (for testing)
        // Remove this once Stripe is fully configured
        const shippingAddress = `${formData.streetAddress}, ${formData.city}, ${formData.state} ${formData.zipCode}`;
        
        const orderData = {
          items: cartItems.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
          })),
          totalAmount: getTotalPrice(),
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          shippingAddress: shippingAddress,
          paymentStatus: 'pending', // Will be 'paid' once Stripe is configured
        };

        await OrderService.createOrder(orderData);
        clearCart();
        navigate('/order-success');
      }
    } catch (err) {
      setError(err.message || 'Failed to process order. Please try again.');
      console.error(err);
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="checkout-empty">
        <p>Your cart is empty</p>
        <button onClick={() => navigate('/')}>Continue Shopping</button>
      </div>
    );
  }

  return (
    <div className="checkout">
      <h1>Checkout</h1>
      <div className="checkout-content">
        <div className="checkout-form-container">
          <form onSubmit={handleSubmit} className="checkout-form">
            <h2>Shipping Information</h2>
            <div className="form-group">
              <label htmlFor="customerName">Full Name *</label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
                placeholder="John Doe"
              />
            </div>
            <div className="form-group">
              <label htmlFor="customerEmail">Email *</label>
              <input
                type="email"
                id="customerEmail"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
                required
                placeholder="john@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="streetAddress">Street Address *</label>
              <input
                type="text"
                id="streetAddress"
                name="streetAddress"
                value={formData.streetAddress}
                onChange={handleChange}
                required
                placeholder="123 Main St"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City *</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="New York"
                />
              </div>
              <div className="form-group">
                <label htmlFor="state">State *</label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  placeholder="NY"
                  maxLength="2"
                />
              </div>
              <div className="form-group">
                <label htmlFor="zipCode">ZIP Code *</label>
                <input
                  type="text"
                  id="zipCode"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  required
                  placeholder="10001"
                  pattern="[0-9]{5}(-[0-9]{4})?"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="country">Country *</label>
              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
              >
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="MX">Mexico</option>
              </select>
            </div>

            <h2 style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>Payment Information</h2>
            
            {clientSecret && stripe && elements ? (
              <div className="payment-element-container">
                <PaymentElement />
              </div>
            ) : (
              <div className="payment-notice">
                <p>💳 <strong>Payment Processing</strong></p>
                <p className="notice-small">
                  {paymentError || 'Payment form will appear here once your Cloud Function is deployed.'}
                </p>
                {paymentError && paymentError.includes('not yet configured') && (
                  <div className="notice-small" style={{ marginTop: '0.5rem' }}>
                    <p style={{ marginBottom: '0.5rem' }}>To enable Stripe payments:</p>
                    <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem', marginBottom: '0.5rem' }}>
                      <li>Deploy your `createPaymentIntent` function in Back4App</li>
                      <li>Add `stripe` to `cloud/package.json`</li>
                      <li>Set `STRIPE_SECRET_KEY` in Back4App Environment Variables</li>
                    </ul>
                  </div>
                )}
                <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#7f8c8d', fontStyle: 'italic' }}>
                  You can still place orders - payment will be processed separately.
                </p>
              </div>
            )}

            {error && <div className="error-message">{error}</div>}
            <button 
              type="submit" 
              disabled={loading || (clientSecret && !stripe)} 
              className="submit-order-btn"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
            {!clientSecret && (
              <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#7f8c8d', textAlign: 'center' }}>
                Order will be created without payment processing
              </p>
            )}
          </form>
        </div>
        <div className="checkout-summary">
          <h2>Order Summary</h2>
          <div className="order-items">
            {cartItems.map((item, index) => {
              const itemKey = item.selectedSize ? `${item.id}-${item.selectedSize}` : item.id;
              return (
                <div key={itemKey || index} className="order-item">
                  <div>
                    <span>{item.name}</span>
                    {item.selectedSize && <span className="item-size"> (Size: {item.selectedSize})</span>}
                    <span> x {item.quantity}</span>
                  </div>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>
          <div className="order-total">
            <h3>Total: ${getTotalPrice().toFixed(2)}</h3>
          </div>
        </div>
      </div>
    </div>
  );
};

// Outer component that manages clientSecret and wraps with Elements
const Checkout = () => {
  const { cartItems, getTotalPrice } = useCart();
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentError, setPaymentError] = useState(null);

  useEffect(() => {
    const initializePayment = async () => {
      if (cartItems.length === 0) {
        setClientSecret(null);
        return;
      }
      
      setPaymentError(null);
      try {
        const result = await Parse.Cloud.run('createPaymentIntent', {
          amount: getTotalPrice()
        });
        
        if (result && result.clientSecret) {
          setClientSecret(result.clientSecret);
          setPaymentError(null);
        } else {
          setPaymentError('Payment intent created but no client secret returned');
        }
      } catch (err) {
        const errorMessage = err.message || err.toString();
        if (errorMessage.includes('Invalid function') || errorMessage.includes('createPaymentIntent')) {
          setPaymentError('Payment processing not yet configured. Orders can still be placed.');
          console.log('Payment function not available yet. This is normal until Cloud Function is deployed.');
        } else {
          console.error('Error initializing payment:', err);
          setPaymentError(errorMessage || 'Payment processing unavailable. Orders can still be placed.');
        }
        setClientSecret(null);
      }
    };

    initializePayment();
  }, [cartItems, getTotalPrice]);

  // If we have clientSecret, wrap with Elements that includes it
  // Otherwise, wrap with Elements without clientSecret (PaymentElement won't render)
  return (
    <Elements 
      stripe={stripePromise} 
      options={clientSecret ? { clientSecret, appearance: { theme: 'stripe' } } : { appearance: { theme: 'stripe' } }}
      key={clientSecret || 'no-secret'}
    >
      <CheckoutInner clientSecret={clientSecret} paymentError={paymentError} />
    </Elements>
  );
};

export default Checkout;
