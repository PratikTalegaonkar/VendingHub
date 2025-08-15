import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CreditCard } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayCheckoutProps {
  cart: CartItem[];
  totalAmount: number;
  onBack: () => void;
  onPaymentSuccess: (transactionId: string) => void;
  onPaymentError: (error: string) => void;
}

export default function RazorpayCheckout({ 
  cart, 
  totalAmount, 
  onBack, 
  onPaymentSuccess, 
  onPaymentError 
}: RazorpayCheckoutProps) {
  
  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      console.log('Razorpay script loaded successfully');
    };
    script.onerror = () => {
      console.error('Failed to load Razorpay script');
    };
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handlePayment = async () => {
    try {
      // Check if Razorpay is available
      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not loaded');
      }

      console.log('Creating Razorpay order...');
      
      // Create order on backend
      const response = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(totalAmount * 100), // Convert to paise
          currency: 'INR',
          cart: cart
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create order');
      }

      const order = await response.json();
      console.log('Order created:', order);

      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      console.log('Using Razorpay key:', razorpayKey ? 'Key loaded' : 'No key found');
      
      const options = {
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency,
        name: 'VENDEXA',
        description: 'Vending Machine Purchase',
        order_id: order.id,
        handler: function (response: any) {
          console.log('Payment successful:', response);
          onPaymentSuccess(response.razorpay_payment_id);
        },
        prefill: {
          name: 'Test Customer',
          email: 'test@example.com',
          contact: '9999999999'
        },
        theme: {
          color: '#4fd3da'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal dismissed');
            onPaymentError('Payment was cancelled by user');
          },
          confirm_close: true
        },
        retry: {
          enabled: true,
          max_count: 3
        }
      };

      console.log('Opening Razorpay with options:', options);
      
      try {
        const razorpay = new window.Razorpay(options);
        
        // Add error event listener
        razorpay.on('payment.failed', function (response: any) {
          console.error('Payment failed:', response.error);
          onPaymentError(`Payment failed: ${response.error.description}`);
        });
        
        razorpay.open();
        console.log('Razorpay modal opened successfully');
      } catch (modalError) {
        console.error('Failed to open Razorpay modal:', modalError);
        onPaymentError(`Failed to open payment modal: ${modalError}`);
      }
    } catch (error) {
      console.error('Payment error:', error);
      onPaymentError(error instanceof Error ? error.message : 'Failed to initiate payment');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="p-6 h-full overflow-y-auto"
    >
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={onBack}
          className="text-[#4fd3da] hover:text-[#3bc9d0] mb-4 p-0"
        >
          <ArrowLeft className="mr-2" size={16} />
          Back to Products
        </Button>
        <h2 className="text-2xl font-bold mb-2 text-white">Secure Payment</h2>
        <p className="text-gray-400">Complete your purchase with Razorpay</p>
      </div>

      {/* Order Summary */}
      <div className="bg-black border border-gray-600 rounded-xl p-6 mb-6">
        <h3 className="text-[#4fd3da] text-lg font-semibold mb-4">Order Summary</h3>
        <div className="space-y-3">
          {cart.map((item) => (
            <div key={item.productId} className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <span className="text-white font-medium">{item.name}</span>
                <span className="text-gray-400">×{item.quantity}</span>
              </div>
              <span className="text-white">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="border-t border-gray-600 pt-3 mt-3">
            <div className="flex justify-between items-center text-lg font-bold">
              <span className="text-white">Total</span>
              <span className="text-[#4fd3da]">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Button */}
      <div className="space-y-4">
        <Button
          onClick={handlePayment}
          className="w-full bg-[#4fd3da] hover:bg-[#3bc9d0] text-white py-6 text-lg font-semibold rounded-xl"
          disabled={!window.Razorpay}
        >
          <CreditCard className="mr-3" size={24} />
          {!window.Razorpay ? 'Loading Payment...' : `Pay ${formatCurrency(totalAmount)} with Razorpay`}
        </Button>
        
        <div className="text-center">
          <p className="text-gray-400 text-sm">
            Secure payment powered by Razorpay
          </p>
          <p className="text-gray-500 text-xs mt-1">
            Test Mode - No actual payment will be charged
          </p>
        </div>
      </div>

      {/* Security Info */}
      <div className="mt-8 bg-[#16213e] border border-gray-600 rounded-xl p-4">
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-white text-sm font-medium">Secure Payment</span>
        </div>
        <p className="text-gray-400 text-xs">
          Your payment information is encrypted and secure. This is a test environment.
        </p>
      </div>
    </motion.div>
  );
}