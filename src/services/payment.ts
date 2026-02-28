import { stripePromise, createCheckoutSessionData, handleStripeError } from '@/lib/stripe';

/** Minimal shape of errors thrown by Stripe.js and fetch calls. */
interface StripeError {
  message?: string;
}

/** Result returned by all PaymentService methods. */
export interface PaymentResult {
  /** Whether the payment action succeeded without errors. */
  success: boolean;
  /** Human-readable error message when `success` is false. */
  error?: string;
  /** Stripe Checkout session ID returned on success. */
  sessionId?: string;
}

export class PaymentService {
  /**
   * Redirects the user to Stripe Checkout to complete a premium upgrade.
   *
   * Uses the publishable Stripe key from the environment and the
   * pre-configured line items from {@link createCheckoutSessionData}.
   *
   * @param userEmail - Optional email pre-filled on the Stripe checkout page
   * @returns A {@link PaymentResult} indicating success or failure
   */
  static async redirectToCheckout(userEmail?: string): Promise<PaymentResult> {
    try {
      const stripe = await stripePromise;

      if (!stripe) {
        throw new Error('Stripe failed to initialize');
      }

      // Create checkout session data
      const sessionData = createCheckoutSessionData(userEmail);

      // For demo purposes, we'll use Stripe's test mode with a simple redirect
      // In production, you'd create the session on your backend
      const { error } = await stripe.redirectToCheckout({
        mode: sessionData.mode,
        lineItems: sessionData.line_items.map(item => ({
          price: 'price_1234567890', // Replace with your actual Stripe Price ID
          quantity: item.quantity,
        })),
        successUrl: sessionData.success_url,
        cancelUrl: sessionData.cancel_url,
        customerEmail: sessionData.customer_email,
      });

      if (error) {
        console.error('Stripe checkout error:', error);
        return {
          success: false,
          error: handleStripeError(error),
        };
      }

      return { success: true };
    } catch (error: unknown) {
      const err = error as StripeError;
      console.error('Payment service error:', err);
      return {
        success: false,
        error: err.message || 'Payment initialization failed',
      };
    }
  }

  /**
   * Creates a Stripe Checkout session via the backend API and redirects to it.
   *
   * In production this calls `POST /api/create-checkout-session` with the
   * user's email and product details, then redirects to the returned session.
   *
   * @param userEmail - Optional email sent to the backend for session creation
   * @returns A {@link PaymentResult} with the session ID on success
   */
  static async createPaymentSession(userEmail?: string): Promise<PaymentResult> {
    try {
      // This would be your backend API call
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userEmail,
          product: 'premium_analysis',
          priceId: 'price_1234567890', // Your Stripe Price ID
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment session');
      }

      const { sessionId } = await response.json();

      const stripe = await stripePromise;
      if (!stripe) {
        throw new Error('Stripe failed to initialize');
      }

      const { error } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (error) {
        return {
          success: false,
          error: handleStripeError(error),
        };
      }

      return { success: true, sessionId };
    } catch (error: unknown) {
      const err = error as StripeError;
      console.error('Create payment session error:', err);
      return {
        success: false,
        error: err.message || 'Failed to create payment session',
      };
    }
  }

  /**
   * Simulates a payment flow for demo and testing purposes.
   *
   * Introduces a 2-second artificial delay and resolves successfully ~90% of
   * the time. **Remove or gate this method before going to production.**
   *
   * @returns A {@link PaymentResult} with a synthetic session ID on success
   */
  static async simulatePayment(): Promise<PaymentResult> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // For demo, randomly succeed or fail
    const success = Math.random() > 0.1; // 90% success rate

    if (success) {
      return {
        success: true,
        sessionId: 'demo_session_' + Date.now(),
      };
    } else {
      return {
        success: false,
        error: 'Demo payment failed. Please try again.',
      };
    }
  }
}