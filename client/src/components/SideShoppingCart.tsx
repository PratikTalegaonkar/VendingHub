import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";

interface SideShoppingCartProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
  totalAmount: number;
}

export default function SideShoppingCart({ 
  cart, 
  onUpdateQuantity, 
  onRemoveItem, 
  onCheckout, 
  totalAmount 
}: SideShoppingCartProps) {
  const getTotalQuantity = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleQuantityChange = (productId: string, delta: number) => {
    const item = cart.find(item => item.productId === productId);
    if (!item) return;

    const currentTotalQuantity = getTotalQuantity();
    const newItemQuantity = item.quantity + delta;
    
    // Check if reducing quantity
    if (delta < 0) {
      if (newItemQuantity <= 0) {
        onRemoveItem(productId);
      } else {
        onUpdateQuantity(productId, newItemQuantity);
      }
      return;
    }
    
    // Check if adding quantity would exceed limit
    if (currentTotalQuantity + delta > 5) {
      alert('Maximum 5 items allowed in cart');
      return;
    }
    
    onUpdateQuantity(productId, newItemQuantity);
  };

  return (
    <AnimatePresence>
      {cart.length > 0 && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          className="w-80 bg-[#16213e] border-l border-gray-600 p-6 flex flex-col h-full"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#4fd3da]">Shopping Cart</h2>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-6">
            {cart.map((item) => (
              <motion.div
                key={item.productId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-[#1a1a2e] rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-white font-semibold text-sm">{item.name}</h3>
                    <p className="text-gray-400 text-xs">
                      {formatCurrency(item.price)} x {item.quantity}
                    </p>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.productId)}
                    className="text-gray-400 hover:text-red-400 transition-colors ml-2"
                  >
                    <X size={16} />
                  </button>
                </div>
                
                {/* Quantity Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleQuantityChange(item.productId, -1)}
                      className="w-7 h-7 bg-[#4fd3da] hover:bg-[#3bc9d0] text-white rounded flex items-center justify-center transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    
                    <span className="text-white font-semibold w-6 text-center text-sm">
                      {item.quantity}
                    </span>
                    
                    <button
                      onClick={() => handleQuantityChange(item.productId, 1)}
                      className="w-7 h-7 bg-[#4fd3da] hover:bg-[#3bc9d0] text-white rounded flex items-center justify-center transition-colors"
                      disabled={getTotalQuantity() >= 5}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-[#4fd3da] font-bold text-sm">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Divider and Total */}
          <div className="border-t border-gray-600 pt-4 mb-6">
            <div className="flex items-center justify-between text-lg">
              <span className="text-white font-semibold">Total:</span>
              <span className="text-[#4fd3da] font-bold text-xl">
                {formatCurrency(totalAmount)}
              </span>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              {getTotalQuantity()}/5 items
            </p>
          </div>

          {/* Checkout Button */}
          <Button
            onClick={onCheckout}
            className="w-full bg-[#4fd3da] hover:bg-[#3bc9d0] text-white font-semibold py-3 text-base"
          >
            Checkout
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}