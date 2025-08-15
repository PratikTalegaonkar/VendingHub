import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Store, MapPin, Thermometer, HelpCircle, AlertTriangle, ShoppingBag, Play } from "lucide-react";
import VendexaLogo from "@assets/Vendexa_logo_1755263221622.jpg";
import { type Product } from "@shared/schema";
import { type CartItem, type AppScreen } from "@/lib/types";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";
import Cart from "../components/Cart";
import PaymentScreen from "../components/PaymentScreen";
import ProcessingScreen from "../components/ProcessingScreen";
import SuccessScreen from "../components/SuccessScreen";
import ReceiptScreen from "../components/ReceiptScreen";
import InventoryStatus from "../components/InventoryStatus";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('');

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  const addToCart = (product: Product, quantity: number) => {
    const existingItem = cart.find(item => item.productId === product.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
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
    <div className="h-screen flex flex-col bg-background text-foreground font-inter overflow-hidden">
      {/* Header */}
      <header className="bg-card px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src={VendexaLogo} 
              alt="Vendexa Tech Solution" 
              className="h-10 w-auto object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-foreground">Smart Vending Machine</h1>
              <p className="text-sm text-muted-foreground">Machine ID: VM-2024-001</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Location</p>
            <p className="font-medium flex items-center text-foreground">
              <MapPin size={16} className="mr-1" />
              Shopping Mall - Level 2
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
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
                <h2 className="text-2xl font-bold mb-2 text-foreground">Select Your Products</h2>
                <p className="text-muted-foreground">Touch a product to add it to your order</p>
              </div>
              
              <InventoryStatus />

              {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-card rounded-xl p-4 border animate-pulse">
                      <div className="w-full h-32 bg-muted rounded-lg mb-3" />
                      <div className="h-4 bg-muted rounded mb-2" />
                      <div className="h-3 bg-muted rounded mb-3 w-2/3" />
                      <div className="flex justify-between items-center">
                        <div className="h-4 bg-muted rounded w-16" />
                        <div className="h-6 bg-muted rounded w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {products?.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={setSelectedProduct}
                    />
                  ))}
                </div>
              )}

              {cart.length > 0 && (
                <Cart
                  cart={cart}
                  onRemoveItem={removeFromCart}
                  onProceedToPayment={() => setCurrentScreen('payment')}
                  totalAmount={getTotalAmount()}
                />
              )}
            </motion.div>
          )}

          {/* Payment Screen */}
          {currentScreen === 'payment' && (
            <PaymentScreen
              cart={cart}
              totalAmount={getTotalAmount()}
              onBack={() => setCurrentScreen('products')}
              onSelectPayment={(method: string) => {
                setPaymentMethod(method);
                if (method === 'razorpay') {
                  // Razorpay will handle the payment flow internally
                  return;
                }
                setCurrentScreen('processing');
              }}
              onPaymentSuccess={(txnId) => {
                setTransactionId(txnId);
                setCurrentScreen('success');
              }}
              onPaymentError={(error) => {
                console.error('Payment error:', error);
                setCurrentScreen('payment');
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
      </main>

      {/* Bottom Status Bar */}
      <footer className="bg-card px-6 py-3 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-muted-foreground">Online</span>
            </div>
            <div className="flex items-center space-x-2">
              <Thermometer className="text-muted-foreground" size={16} />
              <span className="text-muted-foreground">Temperature: 18°C</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/admin">
              <button className="text-muted-foreground hover:text-primary transition-colors flex items-center">
                <Store className="mr-1" size={16} />
                Admin
              </button>
            </Link>
            <button className="text-muted-foreground hover:text-primary transition-colors flex items-center">
              <HelpCircle className="mr-1" size={16} />
              Help
            </button>
            <button className="text-muted-foreground hover:text-destructive transition-colors flex items-center">
              <AlertTriangle className="mr-1" size={16} />
              Report Issue
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}