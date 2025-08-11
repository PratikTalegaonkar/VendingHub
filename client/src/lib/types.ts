export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface TransactionRequest {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  paymentMethod: string;
}

export interface TransactionResponse {
  transaction: {
    id: string;
    totalAmount: string;
    paymentMethod: string;
    status: string;
    createdAt: string;
  };
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: string;
    totalPrice: string;
    name: string;
  }>;
}

export type PaymentMethod = 'card' | 'mobile' | 'qr' | 'cash' | 'razorpay';

export type AppScreen = 'welcome' | 'products' | 'payment' | 'processing' | 'success' | 'receipt';
