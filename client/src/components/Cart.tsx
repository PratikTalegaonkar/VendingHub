import { motion } from "framer-motion";
import { CreditCard, Trash2 } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";

interface CartProps {
  cart: CartItem[];
  onRemoveItem: (productId: string) => void;
  onProceedToPayment: () => void;
  totalAmount: number;
}

export default function Cart({ cart, onRemoveItem, onProceedToPayment, totalAmount }: CartProps) {
  if (cart.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl p-6 border border-border"
    >
      <h3 className="text-xl font-bold mb-2 text-foreground">Your Order</h3>
      <p className="text-sm text-muted-foreground mb-4">
        {cart.reduce((total, item) => total + item.quantity, 0)}/5 items (maximum)
      </p>
      <div className="space-y-3 mb-4">
        {cart.map((item) => (
          <div key={item.productId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div className="flex items-center space-x-3">
              {item.imageUrl && (
                <img 
                  src={item.imageUrl} 
                  alt={item.name}
                  className="w-12 h-12 object-cover rounded-lg"
                />
              )}
              <div>
                <p className="font-medium text-foreground">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(item.price)} x {item.quantity}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-foreground">{formatCurrency(item.price * item.quantity)}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemoveItem(item.productId)}
                className="text-destructive hover:text-destructive/80 h-8 w-8"
              >
                <Trash2 size={16} />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border pt-4">
        <div className="flex justify-between items-center text-lg font-bold">
          <span className="text-foreground">Total:</span>
          <span className="text-primary">{formatCurrency(totalAmount)}</span>
        </div>
      </div>
      <Button 
        onClick={onProceedToPayment}
        className="w-full vending-button mt-4"
        size="lg"
      >
        <CreditCard className="mr-2" size={20} />
        Proceed to Payment
      </Button>
    </motion.div>
  );
}