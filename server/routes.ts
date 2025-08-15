import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTransactionSchema, insertTransactionItemSchema } from "@shared/schema";
import { razorpayService } from "./razorpay";
import { z } from "zod";

const createTransactionRequestSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1),
  })),
  paymentMethod: z.string(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all products
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Get single product
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Create new product
  app.post("/api/products", async (req, res) => {
    try {
      const { insertProductSchema } = await import("@shared/schema");
      const validatedData = insertProductSchema.parse(req.body);
      
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Delete product
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Create transaction and process order
  app.post("/api/transactions", async (req, res) => {
    try {
      const validatedData = createTransactionRequestSchema.parse(req.body);
      
      // Calculate total and validate stock
      let totalAmount = 0;
      const orderItems = [];
      
      for (const item of validatedData.items) {
        const product = await storage.getProduct(item.productId);
        if (!product) {
          return res.status(400).json({ message: `Product ${item.productId} not found` });
        }
        
        if (product.stock < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
        }
        
        const unitPrice = parseFloat(product.price);
        const totalPrice = unitPrice * item.quantity;
        totalAmount += totalPrice;
        
        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price,
          totalPrice: totalPrice.toFixed(2),
          product: product,
        });
      }

      // Create transaction
      const transaction = await storage.createTransaction({
        totalAmount: totalAmount.toFixed(2),
        paymentMethod: validatedData.paymentMethod,
        status: "pending",
      });

      // Create transaction items
      for (const item of orderItems) {
        await storage.createTransactionItem({
          transactionId: transaction.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
        });
      }

      res.json({ 
        transaction,
        items: orderItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          name: item.product.name,
        }))
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  // Complete transaction (simulate payment processing)
  app.post("/api/transactions/:id/complete", async (req, res) => {
    try {
      const transaction = await storage.getTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      if (transaction.status !== "pending") {
        return res.status(400).json({ message: "Transaction already processed" });
      }

      // Get transaction items to update stock
      const transactionItems = await storage.getTransactionItems(transaction.id);
      
      // Update product stock using inventory management - reduce stock for sales
      for (const item of transactionItems) {
        await storage.updateStock(item.productId, -item.quantity, 'sale', transaction.id);
      }

      // Update transaction status
      const completedTransaction = await storage.updateTransactionStatus(
        transaction.id, 
        "completed", 
        new Date()
      );

      res.json({ 
        transaction: completedTransaction,
        items: transactionItems 
      });
    } catch (error) {
      console.error("Error completing transaction:", error);
      res.status(500).json({ message: "Failed to complete transaction" });
    }
  });

  // Inventory Management Routes
  
  // Get low stock products
  app.get("/api/inventory/low-stock", async (req, res) => {
    try {
      const lowStockProducts = await storage.getLowStockProducts();
      res.json(lowStockProducts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch low stock products" });
    }
  });

  // Get inventory logs
  app.get("/api/inventory/logs", async (req, res) => {
    try {
      const productId = req.query.productId as string;
      const logs = await storage.getInventoryLogs(productId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch inventory logs" });
    }
  });

  // Restock product
  app.post("/api/inventory/restock", async (req, res) => {
    try {
      const { productId, quantity, notes } = req.body;
      
      if (!productId || quantity === undefined || quantity === null) {
        return res.status(400).json({ message: "Invalid restock data" });
      }

      const success = await storage.updateStock(productId, quantity, 'restock', undefined, notes);
      
      if (!success) {
        return res.status(404).json({ message: "Product not found" });
      }

      const updatedProduct = await storage.getProduct(productId);
      res.json({ success: true, product: updatedProduct });
    } catch (error) {
      res.status(500).json({ message: "Failed to restock product" });
    }
  });

  // Adjust inventory
  app.post("/api/inventory/adjust", async (req, res) => {
    try {
      const { productId, quantity, notes } = req.body;
      
      if (!productId || quantity === undefined) {
        return res.status(400).json({ message: "Invalid adjustment data" });
      }

      const success = await storage.updateStock(productId, quantity, 'adjustment', undefined, notes);
      
      if (!success) {
        return res.status(404).json({ message: "Product not found or invalid adjustment" });
      }

      const updatedProduct = await storage.getProduct(productId);
      res.json({ success: true, product: updatedProduct });
    } catch (error) {
      res.status(500).json({ message: "Failed to adjust inventory" });
    }
  });

  // Razorpay Payment Routes

  // Create Razorpay order
  app.post("/api/payments/razorpay/create-order", async (req, res) => {
    try {
      const { amount, currency, receipt } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const order = await razorpayService.createOrder({
        amount: Math.round(amount * 100), // Convert to paise
        currency: currency || "INR",
        receipt: receipt || `order_${Date.now()}`,
      });

      res.json(order);
    } catch (error) {
      console.error("Razorpay order creation error:", error);
      res.status(500).json({ message: "Failed to create Razorpay order" });
    }
  });

  // Verify Razorpay payment
  app.post("/api/payments/razorpay/verify", async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, transaction_id } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !transaction_id) {
        return res.status(400).json({ message: "Missing payment verification data" });
      }

      const isValid = await razorpayService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValid) {
        return res.status(400).json({ message: "Payment verification failed" });
      }

      // Update transaction with Razorpay details
      const transaction = await storage.getTransaction(transaction_id);
      if (transaction) {
        await storage.updateTransactionStatus(transaction_id, "completed", new Date());
        
        // Update stock for completed transaction - reduce stock for sales
        const transactionItems = await storage.getTransactionItems(transaction_id);
        for (const item of transactionItems) {
          await storage.updateStock(item.productId, -item.quantity, 'sale', transaction_id);
        }
      }

      res.json({ 
        success: true, 
        message: "Payment verified successfully",
        transaction_id 
      });
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ message: "Payment verification failed" });
    }
  });

  // Check stock before purchase
  app.post("/api/inventory/check-stock", async (req, res) => {
    try {
      const { items } = req.body;
      
      if (!Array.isArray(items)) {
        return res.status(400).json({ message: "Items must be an array" });
      }

      const stockStatus = [];
      
      for (const item of items) {
        const hasStock = await storage.checkStock(item.productId, item.quantity);
        const product = await storage.getProduct(item.productId);
        
        stockStatus.push({
          productId: item.productId,
          requestedQuantity: item.quantity,
          available: hasStock,
          currentStock: product?.stock || 0,
          productName: product?.name || "Unknown",
        });
      }

      res.json(stockStatus);
    } catch (error) {
      res.status(500).json({ message: "Failed to check stock" });
    }
  });

  // Get transaction details
  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      const items = await storage.getTransactionItems(transaction.id);
      res.json({ transaction, items });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transaction" });
    }
  });

  // Get all transactions (for sales report)
  app.get("/api/transactions", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const status = req.query.status as string;
      
      const transactions = await storage.getAllTransactions({ limit, offset, status });
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Get sales summary/analytics
  app.get("/api/sales/summary", async (req, res) => {
    try {
      const period = req.query.period as string || 'today'; // today, week, month, all
      const summary = await storage.getSalesSummary(period);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching sales summary:", error);
      res.status(500).json({ message: "Failed to fetch sales summary" });
    }
  });

  // Direct Razorpay Integration Routes (for checkout flow)
  app.post("/api/razorpay/create-order", async (req, res) => {
    try {
      const { default: Razorpay } = await import('razorpay');
      
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const { amount, currency = 'INR', cart } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const options = {
        amount: amount, // amount in paise
        currency: currency,
        receipt: `receipt_${Date.now()}`,
        notes: {
          cart_items: JSON.stringify(cart),
          vendor: 'VENDEXA'
        }
      };

      const order = await razorpay.orders.create(options);
      res.json(order);
    } catch (error) {
      console.error('Razorpay order creation error:', error);
      res.status(500).json({ message: "Failed to create payment order" });
    }
  });

  const httpServer = createServer(app);
  // Object Storage Routes for Product Images
  
  // Serve public objects (product images)
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const { ObjectStorageService } = await import('./objectStorage');
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve private objects (uploaded product images)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const { ObjectStorageService, ObjectNotFoundError } = await import('./objectStorage');
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get upload URL for product images
  app.post("/api/objects/upload", async (req, res) => {
    const { ObjectStorageService } = await import('./objectStorage');
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Update product image
  app.put("/api/products/:productId/image", async (req, res) => {
    try {
      const { productId } = req.params;
      const { imageURL } = req.body;

      if (!imageURL) {
        return res.status(400).json({ error: "imageURL is required" });
      }

      const { ObjectStorageService } = await import('./objectStorage');
      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(imageURL);

      // Update product with new image URL
      const success = await storage.updateProductImage(productId, objectPath);
      
      if (!success) {
        return res.status(404).json({ error: "Product not found" });
      }

      const updatedProduct = await storage.getProduct(productId);
      res.status(200).json({
        success: true,
        product: updatedProduct,
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error updating product image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Sales reporting routes
  app.get('/api/sales/summary', async (req, res) => {
    try {
      const period = req.query.period as string || 'today';
      const summary = await storage.getSalesSummary(period);
      res.json(summary);
    } catch (error) {
      console.error('Error fetching sales summary:', error);
      res.status(500).json({ error: 'Failed to fetch sales summary' });
    }
  });

  app.get('/api/sales/transactions', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const status = req.query.status as string;
      
      const transactions = await storage.getAllTransactions({ limit, offset, status });
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  return httpServer;
}
