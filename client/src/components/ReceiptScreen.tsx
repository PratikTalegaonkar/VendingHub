import { motion } from "framer-motion";
import { ArrowLeft, Mail, RefreshCw } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ReceiptScreenProps {
  transactionId: string;
  cart: CartItem[];
  totalAmount: number;
  paymentMethod: string;
  onBack: () => void;
  onStartOver: () => void;
}

export default function ReceiptScreen({ 
  transactionId, 
  cart, 
  totalAmount, 
  paymentMethod, 
  onBack, 
  onStartOver 
}: ReceiptScreenProps) {
  const { toast } = useToast();

  const handleEmailReceipt = () => {
    toast({
      title: "Email Receipt",
      description: "Receipt email feature would be implemented here.",
    });
  };

  const formatPaymentMethod = (method: string) => {
    switch (method) {
      case 'card': return 'Credit Card';
      case 'mobile': return 'Mobile Payment';
      case 'qr': return 'QR Code';
      case 'cash': return 'Cash';
      default: return method;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="p-6 h-full overflow-y-auto"
    >
      <div className="max-w-md mx-auto">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="text-primary hover:text-primary/80 mb-4 p-0"
          >
            <ArrowLeft className="mr-2" size={16} />
            Back
          </Button>
          <h2 className="text-2xl font-bold mb-2 text-foreground">Transaction Receipt</h2>
          <p className="text-muted-foreground">Keep this for your records</p>
        </div>

        {/* Receipt Content */}
        <div className="bg-white text-black rounded-xl p-6 font-mono text-sm mb-6">
          <div className="text-center mb-4">
            <h3 className="font-bold text-lg">VendTouch</h3>
            <p>Smart Vending Solutions</p>
            <p>Shopping Mall - Level 2</p>
            <div className="border-t border-gray-300 my-2"></div>
          </div>
          
          <div className="mb-4">
            <p><strong>Transaction ID:</strong> {transactionId}</p>
            <p><strong>Date:</strong> {new Date().toLocaleString()}</p>
            <p><strong>Machine ID:</strong> VM-2024-001</p>
            <div className="border-t border-gray-300 my-2"></div>
          </div>
          
          <div className="mb-4">
            {cart.map((item) => (
              <div key={item.productId} className="flex justify-between mb-1">
                <span>{item.name} x{item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-gray-300 pt-2">
            <div className="flex justify-between font-bold">
              <span>TOTAL:</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            <p className="mt-2">
              <strong>Payment Method:</strong> {formatPaymentMethod(paymentMethod)}
            </p>
          </div>
          
          <div className="text-center mt-4 text-xs">
            <p>Thank you for using VendTouch!</p>
            <p>Follow us @vendtouch</p>
          </div>
        </div>

        <div className="flex space-x-4">
          <Button 
            onClick={handleEmailReceipt}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            <Mail className="mr-2" size={16} />
            Email Receipt
          </Button>
          <Button 
            onClick={onStartOver}
            className="flex-1 vending-button"
            size="lg"
          >
            <RefreshCw className="mr-2" size={16} />
            New Order
          </Button>
        </div>
      </div>
    </motion.div>
  );
}