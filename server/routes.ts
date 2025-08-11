import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTransactionSchema, insertTransactionItemSchema } from "@shared/schema";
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
      
      // Update product stock
      for (const item of transactionItems) {
        const product = await storage.getProduct(item.productId);
        if (product) {
          await storage.updateProductStock(item.productId, product.stock - item.quantity);
        }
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
      res.status(500).json({ message: "Failed to complete transaction" });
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

  const httpServer = createServer(app);
  return httpServer;
}
