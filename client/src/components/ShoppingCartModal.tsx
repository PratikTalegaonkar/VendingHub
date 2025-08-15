import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus } from "lucide-react";
import { type CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface ShoppingCartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
  totalAmount: number;
}

export default function ShoppingCartModal({ 
  isOpen, 
  onClose, 
  cart, 
  onUpdateQuantity, 
  onRemoveItem, 
  onCheckout, 
  totalAmount 
}: ShoppingCartModalProps) {
  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative bg-[#1a1a2e] border border-gray-600 rounded-xl p-6 w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#4fd3da]">Shopping Cart</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-[#4fd3da] transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Cart Items */}
        {cart.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            Your cart is empty
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {cart.map((item) => (
                <div key={item.productId} className="bg-[#16213e] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-white font-semibold">{item.name}</h3>
                      <p className="text-gray-400 text-sm">
                        ${item.price.toFixed(2)} x {item.quantity}
                      </p>
                    </div>
                  </div>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleQuantityChange(item.productId, -1)}
                        className="w-8 h-8 bg-[#4fd3da] hover:bg-[#3bc9d0] text-white rounded flex items-center justify-center transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      
                      <span className="text-white font-semibold w-8 text-center">
                        {item.quantity}
                      </span>
                      
                      <button
                        onClick={() => handleQuantityChange(item.productId, 1)}
                        className="w-8 h-8 bg-[#4fd3da] hover:bg-[#3bc9d0] text-white rounded flex items-center justify-center transition-colors"
                        disabled={getTotalQuantity() >= 5}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-[#4fd3da] font-bold">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="border-t border-gray-600 pt-4 mb-6">
              <div className="flex items-center justify-between text-lg">
                <span className="text-white font-semibold">Total:</span>
                <span className="text-[#4fd3da] font-bold text-xl">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-1">
                {getTotalQuantity()}/5 items
              </p>
            </div>

            {/* Checkout Button */}
            <Button
              onClick={onCheckout}
              className="w-full bg-[#4fd3da] hover:bg-[#3bc9d0] text-white font-semibold py-4 text-lg"
            >
              Checkout
            </Button>
          </>
        )}
      </motion.div>
    </div>
  );
}