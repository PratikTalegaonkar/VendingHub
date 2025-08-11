import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { type Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="vending-card touch-target"
      onClick={() => onSelect(product)}
    >
      <img 
        src={product.imageUrl || 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300'} 
        alt={product.name}
        className="w-full h-32 object-cover rounded-lg mb-3"
      />
      <h3 className="font-semibold mb-1 text-foreground">{product.name}</h3>
      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
        {product.description || 'Premium quality product'}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold text-primary">${parseFloat(product.price).toFixed(2)}</span>
        <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full flex items-center">
          <Check size={12} className="mr-1" />
          {product.stock} left
        </span>
      </div>
    </motion.div>
  );
}