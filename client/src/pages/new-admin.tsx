import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ShoppingBag, MapPin, Thermometer, Trash2, Edit, Plus, Minus, Check, X, Camera, BarChart3, TrendingUp } from "lucide-react";
import { type Product, type InsertProduct } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { formatCurrency } from "@/lib/currency";
import type { UploadResult } from "@uppy/core";

export default function NewAdmin() {
  const [activeTab, setActiveTab] = useState<'inventory' | 'sales'>('inventory');
  const [newProduct, setNewProduct] = useState<Omit<InsertProduct, 'id'>>({
    name: '',
    price: '',
    stock: 0,
    description: '',
    imageUrl: '',
    lowStockThreshold: 5
  });
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);
  const [salesPeriod, setSalesPeriod] = useState<'today' | 'week' | 'month' | 'all'>('today');

  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  const { data: salesData, isLoading: isSalesLoading } = useQuery({
    queryKey: ['/api/sales/summary', salesPeriod],
    enabled: activeTab === 'sales',
  });

  const { data: transactions, isLoading: isTransactionsLoading } = useQuery({
    queryKey: ['/api/sales/transactions'],
    enabled: activeTab === 'sales',
  });

  const addProductMutation = useMutation({
    mutationFn: async (product: Omit<InsertProduct, 'id'>) => {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Failed to add product: ${errorData}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setNewProduct({
        name: '',
        price: '',
        stock: 0,
        description: '',
        imageUrl: '',
        lowStockThreshold: 5
      });
    },
    onError: (error) => {
      console.error('Add product error:', error);
      alert(`Error adding product: ${error.message}`);
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete product');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    },
    onError: (error) => {
      console.error('Delete product error:', error);
      alert(`Error deleting product: ${error.message}`);
    },
  });

  const updateStockMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
      const response = await fetch('/api/inventory/restock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      if (!response.ok) throw new Error('Failed to update stock');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    },
  });

  const updateImageMutation = useMutation({
    mutationFn: async ({ productId, imageURL }: { productId: string; imageURL: string }) => {
      const response = await fetch(`/api/products/${productId}/image`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageURL }),
      });
      if (!response.ok) throw new Error('Failed to update product image');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    },
  });

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newProduct.name && newProduct.price) {
      try {
        await addProductMutation.mutateAsync(newProduct);
      } catch (error) {
        console.error('Error in handleAddProduct:', error);
      }
    } else {
      alert('Please fill in product name and price');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProductMutation.mutateAsync(productId);
      } catch (error) {
        console.error('Error in handleDeleteProduct:', error);
      }
    }
  };

  const handleEditStock = (productId: string, currentStock: number) => {
    setEditingStock(productId);
    setTempStock(currentStock);
  };



  const handleSaveStock = (productId: string) => {
    const product = products?.find(p => p.id === productId);
    if (product) {
      const difference = tempStock - product.stock;
      updateStockMutation.mutate({ productId, quantity: difference });
    }
    setEditingStock(null);
  };

  const handleCancelStock = () => {
    setEditingStock(null);
    setTempStock(0);
  };

  // Image upload handlers
  const handleGetUploadParameters = async () => {
    const response = await fetch('/api/objects/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error('Failed to get upload URL');
    const data = await response.json();
    return {
      method: 'PUT' as const,
      url: data.uploadURL,
    };
  };

  const handleImageUploadComplete = (productId: string) => (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      updateImageMutation.mutate({ 
        productId, 
        imageURL: uploadedFile.uploadURL as string 
      });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#1a1a2e] text-white overflow-hidden">
      {/* Header */}
      <header className="px-6 py-4 bg-[#16213e] border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#4fd3da] rounded-lg flex items-center justify-center">
              <ShoppingBag className="text-white" size={24} />
            </div>
            <h1 className="text-2xl font-bold text-[#4fd3da]">VENDEXA</h1>
          </div>
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-white">WiFi Connected</span>
            </div>
            <div className="flex items-center space-x-2">
              <Thermometer size={16} className="text-white" />
              <span className="text-white">18°C</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin size={16} className="text-white" />
              <span className="text-white">Building A, Floor 2</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[#4fd3da] text-2xl font-bold">Admin Dashboard</h2>
          <Link href="/">
            <Button className="bg-red-600 hover:bg-red-700 text-white">
              Logout
            </Button>
          </Link>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-6">
          <Button
            onClick={() => setActiveTab('inventory')}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'inventory'
                ? 'bg-[#4fd3da] text-white'
                : 'bg-[#16213e] text-gray-300 hover:bg-[#1a1f3a]'
            }`}
          >
            <ShoppingBag className="mr-2" size={18} />
            Inventory Management
          </Button>
          <Button
            onClick={() => setActiveTab('sales')}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'sales'
                ? 'bg-[#4fd3da] text-white'
                : 'bg-[#16213e] text-gray-300 hover:bg-[#1a1f3a]'
            }`}
          >
            <BarChart3 className="mr-2" size={18} />
            Sales Reports
          </Button>
        </div>

        {/* Inventory Tab Content */}
        {activeTab === 'inventory' && (
          <>
            {/* Add New Product Section */}
            <div className="bg-black border border-gray-600 rounded-xl p-6 mb-6">
              <h3 className="text-[#4fd3da] text-xl font-semibold mb-4">Add New Product</h3>
              <form onSubmit={handleAddProduct} className="flex space-x-4">
                <Input
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-[#16213e] border-gray-600 text-white placeholder-gray-400"
                  required
                />
                <Input
                  placeholder="Price"
                  type="number"
                  step="0.01"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                  className="bg-[#16213e] border-gray-600 text-white placeholder-gray-400"
                  required
                />
                <Input
                  placeholder="Stock"
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, stock: Number(e.target.value) }))}
                  className="bg-[#16213e] border-gray-600 text-white placeholder-gray-400"
                  required
                />
                <Button 
                  type="submit" 
                  className="bg-[#4fd3da] hover:bg-[#3bc9d0] text-white"
                  disabled={addProductMutation.isPending}
                >
                  Add Product
                </Button>
              </form>
            </div>

            {/* Inventory Management Section */}
            <div className="bg-black border border-gray-600 rounded-xl p-6">
              <h3 className="text-[#4fd3da] text-xl font-semibold mb-4">Inventory Management</h3>
          
          {/* Table Header */}
          <div className="bg-[#4fd3da] text-black font-semibold p-4 rounded-t-lg grid grid-cols-7 gap-4">
            <div>Product</div>
            <div>Price</div>
            <div>Image</div>
            <div>Stock</div>
            <div>Status</div>
            <div>Edit Stock</div>
            <div>Delete</div>
          </div>

          {/* Table Body */}
          <div className="space-y-0">
            {isLoading ? (
              <div className="p-8 text-center text-gray-400">Loading products...</div>
            ) : products?.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No products found</div>
            ) : (
              products?.map((product, index) => (
                <div 
                  key={product.id} 
                  className={`p-4 grid grid-cols-7 gap-4 items-center border-b border-gray-600 ${
                    index % 2 === 0 ? 'bg-[#16213e]' : 'bg-black'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-b from-red-500 to-red-700 rounded flex items-center justify-center">
                      <div className="w-6 h-6 bg-red-600 rounded-sm"></div>
                    </div>
                    <span className="text-white font-medium">{product.name}</span>
                  </div>
                  <div className="text-white">{formatCurrency(product.price)}</div>
                  
                  {/* Image Upload */}
                  <div className="flex items-center space-x-2">
                    {product.imageUrl && (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-8 h-8 object-cover rounded"
                      />
                    )}
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={5242880} // 5MB
                      onGetUploadParameters={handleGetUploadParameters}
                      onComplete={handleImageUploadComplete(product.id)}
                      buttonClassName="bg-[#4fd3da] hover:bg-[#3bc9d0] text-white text-xs px-2 py-1 h-7"
                    >
                      <Camera size={14} />
                    </ObjectUploader>
                  </div>
                  
                  {/* Stock Display/Edit */}
                  <div className="text-white">
                    {editingStock === product.id ? (
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          value={tempStock}
                          onChange={(e) => setTempStock(Number(e.target.value))}
                          className="w-16 h-8 text-center bg-[#1a1a2e] border-gray-500 text-white text-sm"
                          min="0"
                        />
                      </div>
                    ) : (
                      <span className="font-bold text-lg">{product.stock}</span>
                    )}
                  </div>
                  
                  {/* Status */}
                  <div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      product.stock > 10 ? 'bg-green-600 text-white' : 
                      product.stock > 5 ? 'bg-yellow-600 text-white' : 
                      'bg-red-600 text-white'
                    }`}>
                      {product.stock > 10 ? 'In Stock' : 
                       product.stock > 5 ? 'Low Stock' : 
                       'Critical'}
                    </span>
                  </div>
                  

                  
                  {/* Edit Stock */}
                  <div>
                    {editingStock === product.id ? (
                      <div className="flex items-center space-x-1">
                        <Button
                          onClick={() => handleSaveStock(product.id)}
                          className="bg-green-600 hover:bg-green-700 text-white text-xs px-2 py-1 h-7"
                          disabled={updateStockMutation.isPending}
                          title="Save"
                        >
                          <Check size={14} />
                        </Button>
                        <Button
                          onClick={handleCancelStock}
                          className="bg-gray-600 hover:bg-gray-700 text-white text-xs px-2 py-1 h-7"
                          title="Cancel"
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleEditStock(product.id, product.stock)}
                        className="bg-[#4fd3da] hover:bg-[#3bc9d0] text-white text-xs px-3 py-1"
                        disabled={updateStockMutation.isPending}
                      >
                        <Edit size={14} />
                      </Button>
                    )}
                  </div>
                  
                  {/* Delete */}
                  <div>
                    <Button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1"
                      disabled={deleteProductMutation.isPending}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
            </div>
          </>
        )}

        {/* Sales Report Tab Content */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            {/* Period Selector */}
            <div className="bg-black border border-gray-600 rounded-xl p-6">
              <h3 className="text-[#4fd3da] text-xl font-semibold mb-4">Sales Analytics</h3>
              <div className="flex space-x-4 mb-6">
                {(['today', 'week', 'month', 'all'] as const).map((period) => (
                  <Button
                    key={period}
                    onClick={() => setSalesPeriod(period)}
                    className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                      salesPeriod === period
                        ? 'bg-[#4fd3da] text-white'
                        : 'bg-[#16213e] text-gray-300 hover:bg-[#1a1f3a]'
                    }`}
                  >
                    {period === 'all' ? 'All Time' : period}
                  </Button>
                ))}
              </div>

              {/* Sales Summary Cards */}
              {isSalesLoading ? (
                <div className="text-center text-gray-400 py-8">Loading sales data...</div>
              ) : salesData ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-[#16213e] p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Total Revenue</p>
                        <p className="text-[#4fd3da] text-2xl font-bold">
                          {formatCurrency(salesData.totalRevenue || 0)}
                        </p>
                      </div>
                      <TrendingUp className="text-green-400" size={24} />
                    </div>
                  </div>
                  <div className="bg-[#16213e] p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Total Orders</p>
                        <p className="text-white text-2xl font-bold">{salesData.totalOrders || 0}</p>
                      </div>
                      <ShoppingBag className="text-blue-400" size={24} />
                    </div>
                  </div>
                  <div className="bg-[#16213e] p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Average Order</p>
                        <p className="text-white text-2xl font-bold">
                          {formatCurrency(salesData.averageOrderValue || 0)}
                        </p>
                      </div>
                      <BarChart3 className="text-purple-400" size={24} />
                    </div>
                  </div>
                  <div className="bg-[#16213e] p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Top Product Sales</p>
                        <p className="text-white text-lg font-bold">
                          {salesData.topProducts?.[0]?.quantity || 0} units
                        </p>
                      </div>
                      <TrendingUp className="text-orange-400" size={24} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-400 py-8">No sales data available</div>
              )}
            </div>

            {/* Recent Transactions */}
            <div className="bg-black border border-gray-600 rounded-xl p-6">
              <h3 className="text-[#4fd3da] text-xl font-semibold mb-4">Recent Transactions</h3>
              {isTransactionsLoading ? (
                <div className="text-center text-gray-400 py-8">Loading transactions...</div>
              ) : transactions?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-600">
                        <th className="text-left text-gray-400 py-2">Transaction ID</th>
                        <th className="text-left text-gray-400 py-2">Date</th>
                        <th className="text-left text-gray-400 py-2">Amount</th>
                        <th className="text-left text-gray-400 py-2">Status</th>
                        <th className="text-left text-gray-400 py-2">Payment Method</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.slice(0, 10).map((transaction: any) => (
                        <tr key={transaction.id} className="border-b border-gray-700">
                          <td className="text-white py-3 font-mono text-sm">
                            {transaction.id.substring(0, 8)}...
                          </td>
                          <td className="text-gray-300 py-3">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </td>
                          <td className="text-[#4fd3da] py-3 font-semibold">
                            {formatCurrency(transaction.totalAmount)}
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              transaction.status === 'completed' ? 'bg-green-600 text-white' :
                              transaction.status === 'pending' ? 'bg-yellow-600 text-white' :
                              'bg-red-600 text-white'
                            }`}>
                              {transaction.status}
                            </span>
                          </td>
                          <td className="text-gray-300 py-3">
                            {transaction.paymentMethod || 'Razorpay'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center text-gray-400 py-8">No transactions found</div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}