import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { type CartItem, type TransactionRequest, type TransactionResponse } from "@/lib/types";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ProcessingScreenProps {
  cart: CartItem[];
  paymentMethod: string;
  onSuccess: (transactionId: string) => void;
  onError: () => void;
}

export default function ProcessingScreen({ cart, paymentMethod, onSuccess, onError }: ProcessingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Validating payment method...");
  const { toast } = useToast();

  const createTransactionMutation = useMutation({
    mutationFn: async (data: TransactionRequest): Promise<TransactionResponse> => {
      const response = await apiRequest('POST', '/api/transactions', data);
      return response.json();
    },
    onSuccess: (data) => {
      // Complete the transaction
      completeTransactionMutation.mutate(data.transaction.id);
    },
    onError: () => {
      toast({
        title: "Payment Failed",
        description: "Unable to process your payment. Please try again.",
        variant: "destructive",
      });
      onError();
    }
  });

  const completeTransactionMutation = useMutation({
    mutationFn: async (transactionId: string) => {
      const response = await apiRequest('POST', `/api/transactions/${transactionId}/complete`);
      return response.json();
    },
    onSuccess: (data) => {
      setProgress(100);
      setStatusText("Payment approved!");
      setTimeout(() => {
        onSuccess(data.transaction.id);
      }, 1000);
    },
    onError: () => {
      toast({
        title: "Transaction Failed",
        description: "Unable to complete your transaction. Please try again.",
        variant: "destructive",
      });
      onError();
    }
  });

  useEffect(() => {
    const steps = [
      { progress: 25, text: "Validating payment method..." },
      { progress: 50, text: "Processing transaction..." },
      { progress: 75, text: "Confirming payment..." },
    ];

    let currentStep = 0;
    
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        const step = steps[currentStep];
        setProgress(step.progress);
        setStatusText(step.text);
        currentStep++;
        
        if (currentStep === steps.length) {
          clearInterval(interval);
          // Start actual transaction
          const transactionData: TransactionRequest = {
            items: cart.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
            paymentMethod,
          };
          createTransactionMutation.mutate(transactionData);
        }
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [cart, paymentMethod, createTransactionMutation]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="max-w-md">
        <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-primary">
          <CreditCard className="text-primary-foreground" size={32} />
        </div>
        <h2 className="text-3xl font-bold mb-4 text-foreground">Processing Payment</h2>
        <p className="text-lg text-muted-foreground mb-8">
          Please wait while we process your transaction...
        </p>
        
        {/* Progress Bar */}
        <div className="w-full bg-muted rounded-full h-3 mb-4">
          <motion.div 
            className="bg-primary h-3 rounded-full transition-all duration-1000"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
          />
        </div>
        
        <p className="text-muted-foreground">{statusText}</p>
      </div>
    </motion.div>
  );
}