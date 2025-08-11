import { motion } from "framer-motion";
import { ArrowLeft, CreditCard, Smartphone, QrCode, Banknote } from "lucide-react";
import { type CartItem, type PaymentMethod } from "@/lib/types";
import { Button } from "@/components/ui/button";
import RazorpayPayment from "./RazorpayPayment";

interface PaymentScreenProps {
  cart: CartItem[];
  totalAmount: number;
  onBack: () => void;
  onSelectPayment: (method: PaymentMethod) => void;
  onPaymentSuccess?: (transactionId: string) => void;
  onPaymentError?: (error: string) => void;
}

export default function PaymentScreen({ cart, totalAmount, onBack, onSelectPayment, onPaymentSuccess, onPaymentError }: PaymentScreenProps) {
  const paymentMethods = [
    {
      id: 'razorpay' as PaymentMethod,
      name: 'Razorpay Payment',
      description: 'Secure online payment',
      icon: CreditCard,
      component: RazorpayPayment,
    },
    {
      id: 'card' as PaymentMethod,
      name: 'Credit/Debit Card',
      description: 'Visa, Mastercard, Amex',
      icon: CreditCard,
    },
    {
      id: 'mobile' as PaymentMethod,
      name: 'Mobile Payment',
      description: 'Apple Pay, Google Pay',
      icon: Smartphone,
    },
    {
      id: 'qr' as PaymentMethod,
      name: 'QR Code Payment',
      description: 'Scan with banking app',
      icon: QrCode,
    },
    {
      id: 'cash' as PaymentMethod,
      name: 'Cash Payment',
      description: 'Insert bills and coins',
      icon: Banknote,
    },
  ];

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
          className="text-primary hover:text-primary/80 mb-4 p-0"
        >
          <ArrowLeft className="mr-2" size={16} />
          Back to Products
        </Button>
        <h2 className="text-2xl font-bold mb-2 text-foreground">Payment Method</h2>
        <p className="text-muted-foreground">Choose your preferred payment option</p>
      </div>

      {/* Payment Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {paymentMethods.map((method) => {
          const IconComponent = method.icon;
          
          // Special handling for Razorpay
          if (method.id === 'razorpay' && method.component) {
            const RazorpayComponent = method.component;
            return (
              <div key={method.id} className="md:col-span-2">
                <RazorpayComponent
                  cartItems={cart}
                  totalAmount={totalAmount}
                  onSuccess={onPaymentSuccess || (() => {})}
                  onError={onPaymentError || (() => {})}
                  onCancel={onBack}
                />
              </div>
            );
          }
          
          return (
            <motion.div
              key={method.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="vending-card touch-target"
              onClick={() => onSelectPayment(method.id)}
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                  <IconComponent className="text-primary-foreground" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{method.name}</h3>
                  <p className="text-sm text-muted-foreground">{method.description}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Order Summary */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="text-lg font-bold mb-4 text-foreground">Order Summary</h3>
        <div className="space-y-2 mb-4">
          {cart.map((item) => (
            <div key={item.productId} className="flex justify-between items-center">
              <span className="text-foreground">{item.name} x{item.quantity}</span>
              <span className="text-foreground">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-4">
          <div className="flex justify-between items-center text-xl font-bold">
            <span className="text-foreground">Total Amount:</span>
            <span className="text-primary">${totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}