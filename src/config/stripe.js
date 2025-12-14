import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with your publishable key
// Get this from your Stripe dashboard: https://dashboard.stripe.com/apikeys
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_publishable_key_here'
);

export default stripePromise;

