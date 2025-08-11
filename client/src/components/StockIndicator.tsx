import { AlertTriangle, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type Product } from "@shared/schema";

interface StockIndicatorProps {
  product: Product;
  className?: string;
}

export default function StockIndicator({ product, className = "" }: StockIndicatorProps) {
  const isLowStock = product.stock <= (product.lowStockThreshold || 5);
  const isOutOfStock = product.stock <= 0;

  if (isOutOfStock) {
    return (
      <Badge variant="destructive" className={`${className} flex items-center gap-1`}>
        <AlertTriangle className="w-3 h-3" />
        Out of Stock
      </Badge>
    );
  }

  if (isLowStock) {
    return (
      <Badge variant="secondary" className={`${className} flex items-center gap-1 bg-yellow-500/20 text-yellow-400 border-yellow-500/30`}>
        <Package className="w-3 h-3" />
        Low Stock ({product.stock})
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className={`${className} flex items-center gap-1 bg-green-500/20 text-green-400 border-green-500/30`}>
      <Package className="w-3 h-3" />
      In Stock ({product.stock})
    </Badge>
  );
}