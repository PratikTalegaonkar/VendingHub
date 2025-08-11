import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, Package, Receipt, RefreshCw } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface SuccessScreenProps {
  cart: CartItem[];
  onViewReceipt: () => void;
  onStartOver: () => void;
}

export default function SuccessScreen({ cart, onViewReceipt, onStartOver }: SuccessScreenProps) {
  const [dispensingItems, setDispensingItems] = useState<string[]>([]);

  useEffect(() => {
    // Simulate dispensing animation
    cart.forEach((item, index) => {
      setTimeout(() => {
        setDispensingItems(prev => [...prev, item.name]);
      }, (index + 1) * 1000);
    });
  }, [cart]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="h-full flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="max-w-md">
        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="text-white" size={32} />
        </div>
        <h2 className="text-3xl font-bold mb-4 text-foreground">Payment Successful!</h2>
        <p className="text-lg text-muted-foreground mb-8">
          Your products are being dispensed. Please collect them from the dispensing area below.
        </p>
        
        {/* Dispensing Animation */}
        <div className="bg-card rounded-xl p-6 border border-border mb-6">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Package className="text-primary animate-bounce" size={24} />
            <span className="text-lg font-semibold text-foreground">Dispensing Products...</span>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            {cart.map((item) => (
              <motion.div
                key={item.productId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ 
                  opacity: dispensingItems.includes(item.name) ? 1 : 0.3,
                  x: 0 
                }}
                className="flex items-center justify-center"
              >
                {dispensingItems.includes(item.name) && (
                  <Check className="text-green-500 mr-2" size={16} />
                )}
                <span className={dispensingItems.includes(item.name) ? "text-foreground" : "text-muted-foreground"}>
                  Dispensed: {item.name} x{item.quantity}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
        
        <Button 
          onClick={onViewReceipt}
          className="w-full vending-button mb-4"
          size="lg"
        >
          <Receipt className="mr-2" size={20} />
          View Receipt
        </Button>
        
        <Button 
          onClick={onStartOver}
          variant="secondary"
          className="w-full vending-button-secondary"
          size="lg"
        >
          <RefreshCw className="mr-2" size={16} />
          Start New Order
        </Button>
      </div>
    </motion.div>
  );
}