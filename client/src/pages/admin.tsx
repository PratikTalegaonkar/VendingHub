import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  Package, 
  Plus, 
  Minus, 
  RotateCcw, 
  AlertTriangle, 
  TrendingUp, 
  Eye, 
  Edit3, 
  Save,
  X,
  ArrowLeft,
  BarChart3,
  Calendar,
  DollarSign,
  ShoppingCart,
  Users,
  Activity,
  Download,
  Upload,
  Settings,
  Clock,
  Truck
} from "lucide-react";
import { type Product, type InventoryLog } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import VendexaLogo from "@assets/Vendexa_logo_1755263221622.jpg";

export default function AdminPanel() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState<number>(0);
  const [adjustmentType, setAdjustmentType] = useState<'restock' | 'adjustment'>('restock');
  const [notes, setNotes] = useState('');
  const [showLogs, setShowLogs] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch products
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  // Fetch low stock products
  const { data: lowStockProducts } = useQuery<Product[]>({
    queryKey: ['/api/inventory/low-stock'],
  });

  // Fetch inventory logs
  const { data: inventoryLogs } = useQuery<InventoryLog[]>({
    queryKey: ['/api/inventory/logs', selectedProductId],
    enabled: !!selectedProductId,
  });

  // Stock adjustment mutation
  const adjustStockMutation = useMutation({
    mutationFn: async (data: {
      productId: string;
      quantity: number;
      changeType: string;
      notes?: string;
    }) => {
      const response = await fetch(`/api/inventory/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to adjust stock');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/low-stock'] });
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/logs'] });
      toast({
        title: "Stock Updated",
        description: "Inventory has been successfully adjusted.",
      });
      setSelectedProduct(null);
      setStockAdjustment(0);
      setNotes('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update inventory. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStockAdjustment = () => {
    if (!selectedProduct || stockAdjustment === 0) return;
    
    adjustStockMutation.mutate({
      productId: selectedProduct.id,
      quantity: stockAdjustment,
      changeType: adjustmentType,
      notes: notes || undefined,
    });
  };

  const getStockStatus = (product: Product) => {
    if (product.stock <= 0) return { status: 'out', color: 'bg-red-500', text: 'Out of Stock' };
    if (product.stock <= product.lowStockThreshold) return { status: 'low', color: 'bg-yellow-500', text: 'Low Stock' };
    return { status: 'good', color: 'bg-green-500', text: 'In Stock' };
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return 'Never';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img 
              src={VendexaLogo} 
              alt="Vendexa Tech Solution" 
              className="h-10 w-auto object-contain"
            />
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2" size={16} />
                Back to Vending Machine
              </Button>
            </Link>
            <div className="h-6 w-px bg-border"></div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Inventory Management Dashboard</h1>
              <p className="text-muted-foreground">Complete operator dashboard for inventory control and analytics</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-120px)] flex flex-col">
        <Tabs defaultValue="dashboard" className="space-y-6 flex-1 flex flex-col">
          <TabsList className="flex-shrink-0 grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="logs">Activity</TabsTrigger>
          </TabsList>

          {/* Dashboard Overview */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto pr-2 admin-scroll">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Products</p>
                      <p className="text-2xl font-bold">{products?.length || 0}</p>
                    </div>
                    <Package className="h-8 w-8 text-primary" />
                  </div>
                </Card>
                
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Inventory Value</p>
                      <p className="text-2xl font-bold">
                        ${products?.reduce((total, product) => 
                          total + (parseFloat(product.price) * product.stock), 0
                        ).toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <DollarSign className="h-8 w-8 text-green-500" />
                  </div>
                </Card>
                
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Low Stock Items</p>
                      <p className="text-2xl font-bold text-yellow-600">{lowStockProducts?.length || 0}</p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-yellow-500" />
                  </div>
                </Card>
                
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Recent Activities</p>
                      <p className="text-2xl font-bold">{inventoryLogs?.length || 0}</p>
                    </div>
                    <Activity className="h-8 w-8 text-blue-500" />
                  </div>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center">
                    <Truck className="mr-2" size={16} />
                    Quick Restock
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Quickly restock low inventory items
                  </p>
                  <Button 
                    className="w-full" 
                    size="sm"
                    onClick={() => {
                      if (lowStockProducts && lowStockProducts.length > 0) {
                        setSelectedProduct(lowStockProducts[0]);
                      }
                    }}
                    disabled={!lowStockProducts?.length}
                  >
                    Restock Items
                  </Button>
                </Card>
                
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center">
                    <Download className="mr-2" size={16} />
                    Export Data
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Download inventory and activity reports
                  </p>
                  <Button variant="outline" className="w-full" size="sm">
                    Export Reports
                  </Button>
                </Card>
                
                <Card className="p-4">
                  <h3 className="font-semibold mb-3 flex items-center">
                    <Settings className="mr-2" size={16} />
                    Machine Settings
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Configure machine parameters
                  </p>
                  <Button variant="outline" className="w-full" size="sm">
                    Configure
                  </Button>
                </Card>
              </div>

              {/* Recent Activity Summary */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4 flex items-center">
                  <Clock className="mr-2" size={16} />
                  Recent Activity Summary
                </h3>
                <div className="space-y-3">
                  {inventoryLogs?.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-1.5 rounded-full ${
                          log.changeType === 'sale' ? 'bg-red-100 text-red-600' :
                          log.changeType === 'restock' ? 'bg-green-100 text-green-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {log.changeType === 'sale' ? <Minus size={12} /> :
                           log.changeType === 'restock' ? <Plus size={12} /> :
                           <RotateCcw size={12} />}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{log.changeType}</p>
                          <p className="text-sm text-muted-foreground">
                            {log.quantity > 0 ? '+' : ''}{log.quantity} units
                          </p>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(log.createdAt)}
                      </span>
                    </div>
                  )) || (
                    <div className="text-center py-6 text-muted-foreground">
                      <Activity size={32} className="mx-auto mb-2 opacity-50" />
                      <p>No recent activity</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Inventory Management */}
          <TabsContent value="inventory" className="space-y-6">
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto pr-2 admin-scroll">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <Card key={i} className="p-4 animate-pulse">
                      <div className="w-full h-32 bg-muted rounded-lg mb-3" />
                      <div className="h-4 bg-muted rounded mb-2" />
                      <div className="h-3 bg-muted rounded mb-3 w-2/3" />
                      <div className="flex justify-between items-center">
                        <div className="h-4 bg-muted rounded w-16" />
                        <div className="h-6 bg-muted rounded w-20" />
                      </div>
                    </Card>
                  ))
                ) : (
                  products?.map((product) => {
                    const stockStatus = getStockStatus(product);
                    return (
                    <Card key={product.id} className="p-4 hover:shadow-lg transition-shadow">
                      {product.imageUrl && (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          className="w-full h-32 object-cover rounded-lg mb-3"
                        />
                      )}
                      <h3 className="font-semibold mb-1">{product.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">${product.price}</p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${stockStatus.color}`}></div>
                          <span className="text-sm font-medium">{product.stock} units</span>
                        </div>
                        <Badge 
                          variant={stockStatus.status === 'out' ? 'destructive' : 
                                  stockStatus.status === 'low' ? 'default' : 'secondary'}
                        >
                          {stockStatus.text}
                        </Badge>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedProduct(product)}
                          className="flex-1"
                        >
                          <Edit3 className="mr-1" size={14} />
                          Adjust
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => {
                            setSelectedProductId(product.id);
                            setShowLogs(true);
                          }}
                        >
                          <Eye size={14} />
                        </Button>
                      </div>
                    </Card>
                    );
                  })
                )}
              </div>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="max-h-[calc(100vh-250px)] overflow-y-auto pr-2 admin-scroll">
              {/* Analytics Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center">
                    <BarChart3 className="mr-2" size={16} />
                    Inventory Distribution
                  </h3>
                  <div className="space-y-3">
                    {products?.map((product) => {
                      const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
                      const percentage = totalStock > 0 ? (product.stock / totalStock) * 100 : 0;
                      
                      return (
                        <div key={product.id} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{product.name}</span>
                            <span className="text-muted-foreground">{product.stock} units ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${Math.max(percentage, 2)}%` }}
                            />
                          </div>
                        </div>
                      );
                    }) || (
                      <div className="text-center py-4 text-muted-foreground">
                        <BarChart3 size={32} className="mx-auto mb-2 opacity-50" />
                        <p>No inventory data available</p>
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center">
                    <TrendingUp className="mr-2" size={16} />
                    Stock Performance
                  </h3>
                  <div className="space-y-4">
                    {products?.map((product) => {
                      const stockStatus = getStockStatus(product);
                      const value = parseFloat(product.price) * product.stock;
                      
                      return (
                        <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className={`w-3 h-3 rounded-full ${stockStatus.color}`}></div>
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-muted-foreground">
                                ${product.price} × {product.stock} = ${value.toFixed(2)}
                              </p>
                            </div>
                          </div>
                          <Badge variant={stockStatus.status === 'out' ? 'destructive' : 
                                        stockStatus.status === 'low' ? 'default' : 'secondary'}>
                            {stockStatus.text}
                          </Badge>
                        </div>
                      );
                    }) || (
                      <div className="text-center py-4 text-muted-foreground">
                        <TrendingUp size={32} className="mx-auto mb-2 opacity-50" />
                        <p>No performance data available</p>
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Operator Tools */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4 flex items-center">
                  <Users className="mr-2" size={16} />
                  Operator Tools
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-16 flex flex-col">
                    <Calendar className="mb-1" size={20} />
                    <span className="text-sm">Schedule Maintenance</span>
                  </Button>
                  <Button variant="outline" className="h-16 flex flex-col">
                    <Upload className="mb-1" size={20} />
                    <span className="text-sm">Bulk Import</span>
                  </Button>
                  <Button variant="outline" className="h-16 flex flex-col">
                    <BarChart3 className="mb-1" size={20} />
                    <span className="text-sm">Generate Report</span>
                  </Button>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Stock Alerts */}
          <TabsContent value="alerts" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <AlertTriangle className="text-yellow-500" size={24} />
                <h2 className="text-xl font-semibold">Low Stock Alerts</h2>
                <Badge variant="secondary">
                  {lowStockProducts?.length || 0} items
                </Badge>
              </div>
              
              <div className="max-h-[calc(100vh-320px)] overflow-y-auto pr-2 admin-scroll">
                {!lowStockProducts?.length ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package size={48} className="mx-auto mb-3 opacity-50" />
                    <p>All products are well stocked!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {lowStockProducts.map((product) => (
                      <div key={product.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <div className="flex-1">
                          <h4 className="font-medium">{product.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {product.stock} units left • Threshold: {product.lowStockThreshold}
                          </p>
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => setSelectedProduct(product)}
                        >
                          Restock
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Activity Logs */}
          <TabsContent value="logs" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Recent Activity</h2>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">
                    {inventoryLogs?.length || 0} total logs
                  </Badge>
                </div>
              </div>
              
              <div className="max-h-[calc(100vh-320px)] overflow-y-auto pr-2 admin-scroll">
                <div className="space-y-3">
                  {!inventoryLogs?.length ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <TrendingUp size={48} className="mx-auto mb-3 opacity-50" />
                      <p>No inventory activity recorded yet</p>
                    </div>
                  ) : (
                    inventoryLogs.map((log) => (
                      <div key={log.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className={`p-2 rounded-full ${
                          log.changeType === 'sale' ? 'bg-red-100 text-red-600' :
                          log.changeType === 'restock' ? 'bg-green-100 text-green-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {log.changeType === 'sale' ? <Minus size={16} /> :
                           log.changeType === 'restock' ? <Plus size={16} /> :
                           <RotateCcw size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium capitalize">{log.changeType}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            Quantity: {log.quantity > 0 ? '+' : ''}{log.quantity} • 
                            Stock: {log.previousStock} → {log.newStock}
                            {log.notes && ` • ${log.notes}`}
                          </p>
                        </div>
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          {formatDate(log.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Stock Adjustment Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Stock - {selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Current Stock</label>
              <div className="text-2xl font-bold">{selectedProduct?.stock} units</div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Adjustment Type</label>
              <Select value={adjustmentType} onValueChange={(value: 'restock' | 'adjustment') => setAdjustmentType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="restock">Restock</SelectItem>
                  <SelectItem value="adjustment">Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Quantity Change</label>
              <Input
                type="number"
                value={stockAdjustment || ''}
                onChange={(e) => setStockAdjustment(parseInt(e.target.value) || 0)}
                placeholder="Enter positive or negative number"
              />
              <p className="text-xs text-muted-foreground mt-1">
                New stock: {(selectedProduct?.stock || 0) + stockAdjustment} units
              </p>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Notes (Optional)</label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Reason for adjustment..."
              />
            </div>
            
            <div className="flex space-x-3">
              <Button 
                onClick={handleStockAdjustment}
                disabled={stockAdjustment === 0 || adjustStockMutation.isPending}
                className="flex-1"
              >
                <Save className="mr-2" size={16} />
                {adjustStockMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button 
                variant="outline"
                onClick={() => setSelectedProduct(null)}
              >
                <X className="mr-2" size={16} />
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Inventory Logs Modal */}
      <Dialog open={showLogs} onOpenChange={setShowLogs}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              Inventory History {selectedProductId && `- ${products?.find(p => p.id === selectedProductId)?.name}`}
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2 admin-scroll">
            <div className="space-y-2">
              {!inventoryLogs?.length ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package size={48} className="mx-auto mb-3 opacity-50" />
                  <p>No inventory history for this product</p>
                </div>
              ) : (
                inventoryLogs.map((log) => (
                  <div key={log.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className={`p-2 rounded-full flex-shrink-0 ${
                      log.changeType === 'sale' ? 'bg-red-100 text-red-600' :
                      log.changeType === 'restock' ? 'bg-green-100 text-green-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {log.changeType === 'sale' ? <Minus size={14} /> :
                       log.changeType === 'restock' ? <Plus size={14} /> :
                       <RotateCcw size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium capitalize">{log.changeType}</p>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {log.quantity > 0 ? '+' : ''}{log.quantity} • 
                        Stock: {log.previousStock} → {log.newStock}
                        {log.notes && ` • ${log.notes}`}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}