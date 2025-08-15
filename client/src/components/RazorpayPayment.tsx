import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/currency";

interface RazorpayPaymentProps {
  cartItems: CartItem[];
  totalAmount: number;
  onSuccess: (transactionId: string) => void;
  onError: (error: string) => void;
  onCancel: () => void;
}

// Razorpay types (since we don't have official types)
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function RazorpayPayment({ cartItems, totalAmount, onSuccess, onError, onCancel }: RazorpayPaymentProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    const loadRazorpay = async () => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => setRazorpayLoaded(true);
      script.onerror = () => onError('Failed to load Razorpay SDK');
      document.body.appendChild(script);
    };

    loadRazorpay();

    return () => {
      const script = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (script) {
        document.body.removeChild(script);
      }
    };
  }, [onError]);

  const handlePayment = async () => {
    if (!razorpayLoaded) {
      onError('Razorpay SDK not loaded');
      return;
    }

    setIsProcessing(true);

    try {
      // First, create a transaction
      const transactionResponse = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          paymentMethod: 'razorpay',
        }),
      });

      const transactionData = await transactionResponse.json();
      
      if (!transactionResponse.ok) {
        throw new Error(transactionData.message || 'Failed to create transaction');
      }

      // Create Razorpay order
      const orderResponse = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totalAmount,
          currency: 'INR',
          receipt: `receipt_${transactionData.transaction.id}`,
        }),
      });

      const orderData = await orderResponse.json();
      
      if (!orderResponse.ok) {
        throw new Error(orderData.message || 'Failed to create Razorpay order');
      }

      // Configure Razorpay options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXXX', // Your test key ID
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Vending Machine',
        description: 'Product Purchase',
        order_id: orderData.id,
        handler: async (response: any) => {
          try {
            // Verify payment with backend
            const verificationResponse = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                transaction_id: transactionData.transaction.id,
              }),
            });

            const verificationData = await verificationResponse.json();

            if (verificationResponse.ok && verificationData.success) {
              onSuccess(transactionData.transaction.id);
            } else {
              onError(verificationData.message || 'Payment verification failed');
            }
          } catch (error) {
            onError('Payment verification failed');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
          contact: '9999999999'
        },
        notes: {
          transaction_id: transactionData.transaction.id
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            onCancel();
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      setIsProcessing(false);
      onError(error instanceof Error ? error.message : 'Payment failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <CreditCard className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-blue-400">Razorpay Payment</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Secure payment processing via Razorpay. Test mode active.
        </p>
        <div className="text-lg font-bold text-white mb-4">
          Total: {formatCurrency(totalAmount)}
        </div>
      </div>

      <div className="flex gap-4">
        <Button
          onClick={handlePayment}
          disabled={isProcessing || !razorpayLoaded}
          className="flex-1 vending-button"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 mr-2" />
              Pay with Razorpay
            </>
          )}
        </Button>
        
        <Button
          onClick={onCancel}
          variant="outline"
          disabled={isProcessing}
          className="vending-button-secondary"
        >
          Cancel
        </Button>
      </div>

      {!razorpayLoaded && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span className="text-sm text-muted-foreground">Loading Razorpay SDK...</span>
        </div>
      )}
    </div>
  );
}