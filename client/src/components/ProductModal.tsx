import { useState } from "react";
import { motion } from "framer-motion";
import { X, Minus, Plus, ShoppingCart } from "lucide-react";
import { type Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
  };

  const totalPrice = parseFloat(product.price) * quantity;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="bg-card rounded-xl p-6 max-w-md w-full border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-foreground">{product.name}</h3>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </Button>
        </div>

        <div className="mb-6">
          <img 
            src={product.imageUrl || 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300'} 
            alt={product.name}
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
          <p className="text-muted-foreground mb-4">
            {product.description || 'Premium quality product available for purchase.'}
          </p>
          <p className="text-sm text-muted-foreground">
            Available stock: {product.stock} units
          </p>
        </div>
        
        <div className="mb-6">
          <p className="text-muted-foreground mb-4">Select quantity:</p>
          <div className="flex items-center justify-center space-x-4">
            <Button 
              variant="outline"
              size="icon"
              onClick={decreaseQuantity}
              disabled={quantity <= 1}
              className="w-12 h-12 rounded-xl"
            >
              <Minus size={16} />
            </Button>
            <span className="text-2xl font-bold w-12 text-center text-foreground">{quantity}</span>
            <Button 
              variant="outline"
              size="icon"
              onClick={increaseQuantity}
              disabled={quantity >= product.stock}
              className="w-12 h-12 rounded-xl"
            >
              <Plus size={16} />
            </Button>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center text-lg">
            <span className="text-foreground">Price per item:</span>
            <span className="text-primary font-bold">{formatCurrency(product.price)}</span>
          </div>
          <div className="flex justify-between items-center text-xl font-bold mt-2">
            <span className="text-foreground">Total:</span>
            <span className="text-primary">{formatCurrency(totalPrice)}</span>
          </div>
        </div>

        <Button 
          onClick={handleAddToCart}
          className="w-full vending-button"
          size="lg"
        >
          <ShoppingCart className="mr-2" size={20} />
          Add to Cart
        </Button>
      </motion.div>
    </motion.div>
  );
}