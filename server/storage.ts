import { type Product, type InsertProduct, type Transaction, type InsertTransaction, type TransactionItem, type InsertTransactionItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProductStock(id: string, newStock: number): Promise<Product | undefined>;
  
  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  updateTransactionStatus(id: string, status: string, completedAt?: Date): Promise<Transaction | undefined>;
  
  // Transaction Items
  createTransactionItem(item: InsertTransactionItem): Promise<TransactionItem>;
  getTransactionItems(transactionId: string): Promise<TransactionItem[]>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private transactions: Map<string, Transaction>;
  private transactionItems: Map<string, TransactionItem>;

  constructor() {
    this.products = new Map();
    this.transactions = new Map();
    this.transactionItems = new Map();
    
    // Initialize with sample products
    this.initializeSampleProducts();
  }

  private async initializeSampleProducts() {
    const sampleProducts: InsertProduct[] = [
      {
        name: "Hydrating Face Moisturizer",
        description: "Premium skincare moisturizer for daily hydration",
        price: "15.99",
        imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 12,
        category: "skincare",
        isActive: true,
      },
      {
        name: "Vitamin C Brightening Serum",
        description: "Anti-aging treatment serum with vitamin C",
        price: "24.99",
        imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 8,
        category: "skincare",
        isActive: true,
      },
      {
        name: "Gentle Foaming Cleanser",
        description: "Daily face wash for all skin types",
        price: "12.99",
        imageUrl: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 15,
        category: "skincare",
        isActive: true,
      },
      {
        name: "SPF 50 Daily Sunscreen",
        description: "Broad spectrum UV protection",
        price: "18.99",
        imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 6,
        category: "skincare",
        isActive: true,
      },
      {
        name: "Organic Vegetable Chips",
        description: "Healthy snack made from organic vegetables",
        price: "4.99",
        imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 20,
        category: "snacks",
        isActive: true,
      },
      {
        name: "Protein Energy Bar",
        description: "Post-workout fuel with natural ingredients",
        price: "3.49",
        imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 25,
        category: "snacks",
        isActive: true,
      },
    ];

    for (const product of sampleProducts) {
      await this.createProduct(product);
    }
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.isActive);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id,
      stock: insertProduct.stock || 0,
      isActive: insertProduct.isActive ?? true,
      category: insertProduct.category ?? "general",
      description: insertProduct.description ?? null,
      imageUrl: insertProduct.imageUrl ?? null,
    };
    this.products.set(id, product);
    return product;
  }

  async updateProductStock(id: string, newStock: number): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (product) {
      const updatedProduct = { ...product, stock: newStock };
      this.products.set(id, updatedProduct);
      return updatedProduct;
    }
    return undefined;
  }

  // Transactions
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      status: insertTransaction.status || "pending",
      createdAt: new Date(),
      completedAt: null,
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async updateTransactionStatus(id: string, status: string, completedAt?: Date): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (transaction) {
      const updatedTransaction = { 
        ...transaction, 
        status, 
        completedAt: completedAt || null 
      };
      this.transactions.set(id, updatedTransaction);
      return updatedTransaction;
    }
    return undefined;
  }

  // Transaction Items
  async createTransactionItem(insertItem: InsertTransactionItem): Promise<TransactionItem> {
    const id = randomUUID();
    const item: TransactionItem = { ...insertItem, id };
    this.transactionItems.set(id, item);
    return item;
  }

  async getTransactionItems(transactionId: string): Promise<TransactionItem[]> {
    return Array.from(this.transactionItems.values()).filter(item => item.transactionId === transactionId);
  }
}

export const storage = new MemStorage();
