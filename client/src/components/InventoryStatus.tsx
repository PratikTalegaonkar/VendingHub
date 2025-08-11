import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Package, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { type Product } from "@shared/schema";

export default function InventoryStatus() {
  const { data: lowStockProducts, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/inventory/low-stock'],
  });

  if (isLoading || !lowStockProducts || lowStockProducts.length === 0) {
    return null;
  }

  return (
    <Card className="p-4 mb-4 bg-yellow-500/10 border-yellow-500/20">
      <div className="flex items-center gap-3 mb-3">
        <TrendingDown className="w-5 h-5 text-yellow-400" />
        <h3 className="text-sm font-semibold text-yellow-400">Low Stock Alert</h3>
        <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
          {lowStockProducts.length} {lowStockProducts.length === 1 ? 'item' : 'items'}
        </Badge>
      </div>
      <div className="space-y-2">
        {lowStockProducts.slice(0, 3).map(product => (
          <div key={product.id} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{product.name}</span>
            <div className="flex items-center gap-2">
              <Package className="w-3 h-3 text-yellow-400" />
              <span className="text-yellow-400 font-medium">{product.stock} left</span>
            </div>
          </div>
        ))}
        {lowStockProducts.length > 3 && (
          <p className="text-xs text-muted-foreground">
            +{lowStockProducts.length - 3} more items need restocking
          </p>
        )}
      </div>
    </Card>
  );
}