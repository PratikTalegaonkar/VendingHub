import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, MapPin, Thermometer, ShoppingBag, Play, LogIn } from "lucide-react";
import VendexaLogo from "@assets/Vendexa_logo_1755263221622.jpg";
import { type Product } from "@shared/schema";
import { type CartItem, type AppScreen } from "@/lib/types";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";
import Cart from "../components/Cart";
import SideShoppingCart from "../components/SideShoppingCart";
import PaymentScreen from "../components/PaymentScreen";
import RazorpayCheckout from "../components/RazorpayCheckout";
import ProcessingScreen from "../components/ProcessingScreen";
import SuccessScreen from "../components/SuccessScreen";
import ReceiptScreen from "../components/ReceiptScreen";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "wouter";

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('products');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);


  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
    refetchOnWindowFocus: true, // Refetch when user returns to tab
  });

  const addToCart = (product: Product, quantity: number) => {
    console.log('Adding to cart:', { product: product.name, productId: product.id, quantity });
    
    const currentTotalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
    console.log('Current total quantity in cart:', currentTotalQuantity);
    
    // Check if adding this quantity would exceed the limit of 5
    if (currentTotalQuantity + quantity > 5) {
      const remainingSlots = 5 - currentTotalQuantity;
      if (remainingSlots <= 0) {
        alert('Maximum 5 items allowed in cart');
        return;
      } else {
        alert(`Only ${remainingSlots} more items can be added to cart (maximum 5 total)`);
        quantity = remainingSlots;
      }
    }

    const existingItem = cart.find(item => item.productId === product.id);
    if (existingItem) {
      console.log('Updating existing item in cart');
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      console.log('Adding new item to cart');
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: parseFloat(product.price),
        quantity,
        imageUrl: product.imageUrl || undefined,
      }]);
    }
    setSelectedProduct(null);
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateCartQuantity = (productId: string, newQuantity: number) => {
    setCart(cart.map(item => 
      item.productId === productId 
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const startOver = () => {
    setCurrentScreen('welcome');
    setCart([]);
    setSelectedProduct(null);
    setTransactionId(null);
    setPaymentMethod('');
  };

  const screenVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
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
      <main className="flex-1 overflow-hidden flex">
        <div className={`flex-1 transition-all duration-300 ${cart.length > 0 ? 'pr-0' : ''}`}>
          <AnimatePresence mode="wait">
          
          {/* Welcome Screen */}
          {currentScreen === 'welcome' && (
            <motion.div
              key="welcome"
              variants={screenVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="h-full flex flex-col items-center justify-center p-8 text-center cursor-pointer"
              onClick={() => setCurrentScreen('products')}
              data-testid="welcome-screen"
            >
              <div className="max-w-md">
                <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShoppingBag className="text-primary-foreground" size={32} />
                </div>
                <h2 className="text-3xl font-bold mb-4 text-foreground">Welcome to Vendexa</h2>
                <p className="text-lg text-muted-foreground mb-8">Touch anywhere to start shopping</p>
                <Button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentScreen('products');
                  }}
                  className="w-full vending-button"
                  size="lg"
                  data-testid="button-start-shopping"
                >
                  <Play className="mr-2" size={20} />
                  Start Shopping
                </Button>
              </div>
            </motion.div>
          )}

          {/* Product Selection Screen */}
          {currentScreen === 'products' && (
            <motion.div
              key="products"
              variants={screenVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="p-6 h-full overflow-y-auto"
            >
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold mb-2 text-white">Select Your Products</h2>
                    <p className="text-gray-400">Touch a product to add it to your order</p>
                  </div>
                  <button
                    onClick={() => setShowAdminLogin(true)}
                    className="bg-[#4fd3da] hover:bg-[#3bc9d0] text-white px-3 py-2 rounded-lg transition-colors text-sm md:text-xs lg:px-4"
                    title="Admin Access"
                  >
                    <Settings size={18} className="md:mr-2" />
                    <span className="hidden md:inline">Admin</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-black border border-gray-600 rounded-xl p-6 animate-pulse">
                      <div className="w-full h-32 bg-gray-700 rounded-lg mb-4" />
                      <div className="h-4 bg-gray-700 rounded mb-2" />
                      <div className="h-3 bg-gray-700 rounded mb-3 w-2/3" />
                      <div className="flex justify-between items-center">
                        <div className="h-4 bg-gray-700 rounded w-16" />
                        <div className="h-6 bg-gray-700 rounded w-20" />
                      </div>
                    </div>
                  ))
                ) : (
                  products?.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={setSelectedProduct}
                    />
                  )) || []
                )}
              </div>


            </motion.div>
          )}

          {/* Payment Screen */}
          {currentScreen === 'payment' && (
            <RazorpayCheckout
              cart={cart}
              totalAmount={getTotalAmount()}
              onBack={() => setCurrentScreen('products')}
              onPaymentSuccess={(txnId) => {
                setTransactionId(txnId);
                setCurrentScreen('success');
              }}
              onPaymentError={(error) => {
                console.error('Payment error:', error);
                alert('Payment failed: ' + error);
                setCurrentScreen('products');
              }}
            />
          )}

          {/* Processing Screen */}
          {currentScreen === 'processing' && (
            <ProcessingScreen
              cart={cart}
              paymentMethod={paymentMethod}
              onSuccess={(txId: string) => {
                setTransactionId(txId);
                setCurrentScreen('success');
              }}
              onError={() => setCurrentScreen('payment')}
            />
          )}

          {/* Success Screen */}
          {currentScreen === 'success' && (
            <SuccessScreen
              cart={cart}
              onViewReceipt={() => setCurrentScreen('receipt')}
              onStartOver={startOver}
            />
          )}

          {/* Receipt Screen */}
          {currentScreen === 'receipt' && transactionId && (
            <ReceiptScreen
              transactionId={transactionId}
              cart={cart}
              totalAmount={getTotalAmount()}
              paymentMethod={paymentMethod}
              onBack={() => setCurrentScreen('success')}
              onStartOver={startOver}
            />
          )}

          </AnimatePresence>

          {/* Product Selection Modal */}
          {selectedProduct && (
            <ProductModal
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
              onAddToCart={addToCart}
            />
          )}
        </div>

        {/* Side Shopping Cart */}
        <SideShoppingCart
          cart={cart}
          onUpdateQuantity={updateCartQuantity}
          onRemoveItem={removeFromCart}
          onCheckout={() => {
            setPaymentMethod('razorpay');
            setCurrentScreen('payment');
          }}
          totalAmount={getTotalAmount()}
        />
      </main>

      {/* Bottom Status Bar */}
      <footer className="bg-[#16213e] px-6 py-4 border-t border-gray-700 min-h-[60px]">
        <div className="flex items-center justify-center">
          <button 
            className="bg-[#4fd3da] hover:bg-[#3bc9d0] text-white px-6 py-2 rounded-lg font-medium transition-colors text-base md:text-sm"
            onClick={() => setShowAdminLogin(true)}
          >
            <Settings className="inline mr-2" size={18} />
            Admin Access
          </button>
        </div>
      </footer>



      {/* Admin Login Modal */}
      <Dialog open={showAdminLogin} onOpenChange={setShowAdminLogin}>
        <DialogContent className="bg-[#16213e] border border-gray-600 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#4fd3da] text-xl text-center">Admin Login</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Username</label>
              <input 
                type="text" 
                placeholder="Enter username"
                className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-[#4fd3da] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Password</label>
              <input 
                type="password" 
                placeholder="Enter password"
                className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-[#4fd3da] focus:outline-none"
              />
            </div>
            <div className="flex space-x-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1 bg-gray-600 border-gray-500 text-white hover:bg-gray-500"
                onClick={() => setShowAdminLogin(false)}
              >
                Cancel
              </Button>
              <Link href="/admin" className="flex-1">
                <Button 
                  className="w-full bg-[#4fd3da] hover:bg-[#3bc9d0] text-white"
                  onClick={() => setShowAdminLogin(false)}
                >
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}