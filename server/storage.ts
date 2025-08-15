import { type Product, type InsertProduct, type Transaction, type InsertTransaction, type TransactionItem, type InsertTransactionItem, type InventoryLog, type InsertInventoryLog } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProductStock(id: string, newStock: number): Promise<Product | undefined>;
  updateProductImage(id: string, imageUrl: string): Promise<boolean>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Stock Management
  updateStock(productId: string, quantity: number, changeType: 'sale' | 'restock' | 'adjustment', transactionId?: string, notes?: string): Promise<boolean>;
  checkStock(productId: string, quantity: number): Promise<boolean>;
  getLowStockProducts(): Promise<Product[]>;
  
  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  updateTransactionStatus(id: string, status: string, completedAt?: Date): Promise<Transaction | undefined>;
  
  // Transaction Items
  createTransactionItem(item: InsertTransactionItem): Promise<TransactionItem>;
  getTransactionItems(transactionId: string): Promise<TransactionItem[]>;
  
  // Inventory Logs
  getInventoryLogs(productId?: string): Promise<InventoryLog[]>;
  addInventoryLog(log: InsertInventoryLog): Promise<InventoryLog>;
  
  // Sales Reporting
  getAllTransactions(options?: { limit?: number; offset?: number; status?: string }): Promise<Transaction[]>;
  getSalesSummary(period: string): Promise<any>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private transactions: Map<string, Transaction>;
  private transactionItems: Map<string, TransactionItem>;
  private inventoryLogs: Map<string, InventoryLog>;

  constructor() {
    this.products = new Map();
    this.transactions = new Map();
    this.transactionItems = new Map();
    this.inventoryLogs = new Map();
    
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
        lowStockThreshold: 5,
        category: "skincare",
        isActive: true,
      },
      {
        name: "Vitamin C Brightening Serum",
        description: "Anti-aging treatment serum with vitamin C",
        price: "24.99",
        imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 8,
        lowStockThreshold: 3,
        category: "skincare",
        isActive: true,
      },
      {
        name: "Gentle Foaming Cleanser",
        description: "Daily face wash for all skin types",
        price: "12.99",
        imageUrl: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 15,
        lowStockThreshold: 5,
        category: "skincare",
        isActive: true,
      },
      {
        name: "SPF 50 Daily Sunscreen",
        description: "Broad spectrum UV protection",
        price: "18.99",
        imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 6,
        lowStockThreshold: 3,
        category: "skincare",
        isActive: true,
      },
      {
        name: "Organic Vegetable Chips",
        description: "Healthy snack made from organic vegetables",
        price: "4.99",
        imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 20,
        lowStockThreshold: 8,
        category: "snacks",
        isActive: true,
      },
      {
        name: "Protein Energy Bar",
        description: "Post-workout fuel with natural ingredients",
        price: "3.49",
        imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        stock: 25,
        lowStockThreshold: 10,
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
      lowStockThreshold: insertProduct.lowStockThreshold || 5,
      isActive: insertProduct.isActive ?? true,
      category: insertProduct.category ?? "general",
      description: insertProduct.description ?? null,
      imageUrl: insertProduct.imageUrl ?? null,
      lastRestocked: new Date(),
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

  async updateProductImage(id: string, imageUrl: string): Promise<boolean> {
    const product = this.products.get(id);
    if (product) {
      const updatedProduct = { ...product, imageUrl };
      this.products.set(id, updatedProduct);
      return true;
    }
    return false;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Stock Management
  async updateStock(productId: string, quantity: number, changeType: 'sale' | 'restock' | 'adjustment', transactionId?: string, notes?: string): Promise<boolean> {
    const product = this.products.get(productId);
    if (!product) return false;

    const previousStock = product.stock;
    let newStock: number;

    if (changeType === 'sale') {
      newStock = previousStock - Math.abs(quantity);
    } else {
      newStock = previousStock + Math.abs(quantity);
    }

    if (newStock < 0) return false;

    // Update product stock
    const updatedProduct = { ...product, stock: newStock };
    if (changeType === 'restock') {
      updatedProduct.lastRestocked = new Date();
    }
    this.products.set(productId, updatedProduct);

    // Log the inventory change
    await this.addInventoryLog({
      productId,
      changeType,
      quantity: changeType === 'sale' ? -Math.abs(quantity) : Math.abs(quantity),
      previousStock,
      newStock,
      transactionId,
      notes,
    });

    return true;
  }

  async checkStock(productId: string, quantity: number): Promise<boolean> {
    const product = this.products.get(productId);
    return product ? product.stock >= quantity : false;
  }

  async getLowStockProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => 
      p.isActive && p.stock <= p.lowStockThreshold
    );
  }

  // Transactions
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      status: insertTransaction.status || "pending",
      paymentGateway: insertTransaction.paymentGateway || null,
      razorpayOrderId: insertTransaction.razorpayOrderId || null,
      razorpayPaymentId: insertTransaction.razorpayPaymentId || null,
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

  // Inventory Logs
  async getInventoryLogs(productId?: string): Promise<InventoryLog[]> {
    const logs = Array.from(this.inventoryLogs.values());
    return productId ? logs.filter(log => log.productId === productId) : logs;
  }

  async addInventoryLog(insertLog: InsertInventoryLog): Promise<InventoryLog> {
    const id = randomUUID();
    const log: InventoryLog = {
      ...insertLog,
      id,
      transactionId: insertLog.transactionId || null,
      notes: insertLog.notes || null,
      createdAt: new Date(),
    };
    this.inventoryLogs.set(id, log);
    return log;
  }

  // Sales Reporting
  async getAllTransactions(options?: { limit?: number; offset?: number; status?: string }): Promise<Transaction[]> {
    let transactions = Array.from(this.transactions.values());
    
    // Filter by status if provided
    if (options?.status) {
      transactions = transactions.filter(t => t.status === options.status);
    }
    
    // Sort by creation date (newest first)
    transactions.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
    
    // Apply pagination
    const offset = options?.offset || 0;
    const limit = options?.limit || 50;
    
    return transactions.slice(offset, offset + limit);
  }

  async getSalesSummary(period: string): Promise<any> {
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'all':
      default:
        startDate = new Date(0);
        break;
    }
    
    const transactions = Array.from(this.transactions.values())
      .filter(t => t.status === 'completed' && t.createdAt! >= startDate);
    
    const totalRevenue = transactions.reduce((sum, t) => sum + parseFloat(t.totalAmount), 0);
    const totalOrders = transactions.length;
    
    const productSales = new Map<string, { quantity: number; revenue: number; name: string }>();
    
    // Calculate product-wise sales
    for (const transaction of transactions) {
      const items = await this.getTransactionItems(transaction.id);
      for (const item of items) {
        const product = this.products.get(item.productId);
        const existing = productSales.get(item.productId) || { quantity: 0, revenue: 0, name: product?.name || 'Unknown' };
        existing.quantity += item.quantity;
        existing.revenue += parseFloat(item.totalPrice);
        productSales.set(item.productId, existing);
      }
    }
    
    const topProducts = Array.from(productSales.entries())
      .map(([productId, data]) => ({ productId, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
    
    return {
      period,
      totalRevenue,
      totalOrders,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      topProducts,
      transactionsByDay: this.getTransactionsByDay(transactions),
    };
  }

  private getTransactionsByDay(transactions: Transaction[]): { date: string; count: number; revenue: number }[] {
    const dailyData = new Map<string, { count: number; revenue: number }>();
    
    transactions.forEach(t => {
      const date = t.createdAt!.toISOString().split('T')[0];
      const existing = dailyData.get(date) || { count: 0, revenue: 0 };
      existing.count += 1;
      existing.revenue += parseFloat(t.totalAmount);
      dailyData.set(date, existing);
    });
    
    return Array.from(dailyData.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  private db: any;

  constructor() {
    import('./db').then(module => {
      this.db = module.db;
    });
  }

  // Products
  async getProducts(): Promise<Product[]> {
    const { products } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    return this.db.select().from(products).where(eq(products.isActive, true));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const { products } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    const [product] = await this.db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const { products } = await import('../shared/schema');
    const [product] = await this.db
      .insert(products)
      .values(insertProduct)
      .returning();
    return product;
  }

  async updateProductStock(id: string, newStock: number): Promise<Product | undefined> {
    const { products } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    const [product] = await this.db
      .update(products)
      .set({ stock: newStock })
      .where(eq(products.id, id))
      .returning();
    return product || undefined;
  }

  async updateProductImage(id: string, imageUrl: string): Promise<boolean> {
    const { products } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    const result = await this.db
      .update(products)
      .set({ imageUrl })
      .where(eq(products.id, id));
    return result.rowCount > 0;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const { products } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    const result = await this.db
      .delete(products)
      .where(eq(products.id, id));
    return result.rowCount > 0;
  }

  // Stock Management
  async updateStock(productId: string, quantity: number, changeType: 'sale' | 'restock' | 'adjustment', transactionId?: string, notes?: string): Promise<boolean> {
    const { products } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    
    const product = await this.getProduct(productId);
    if (!product) return false;

    const previousStock = product.stock;
    let newStock: number;

    if (changeType === 'sale') {
      newStock = previousStock - Math.abs(quantity);
    } else {
      newStock = previousStock + Math.abs(quantity);
    }

    if (newStock < 0) return false;

    // Update product stock
    const updateData: any = { stock: newStock };
    if (changeType === 'restock') {
      updateData.lastRestocked = new Date();
    }

    await this.db
      .update(products)
      .set(updateData)
      .where(eq(products.id, productId));

    // Log the inventory change
    await this.addInventoryLog({
      productId,
      changeType,
      quantity: changeType === 'sale' ? -Math.abs(quantity) : Math.abs(quantity),
      previousStock,
      newStock,
      transactionId,
      notes,
    });

    return true;
  }

  async checkStock(productId: string, quantity: number): Promise<boolean> {
    const product = await this.getProduct(productId);
    return product ? product.stock >= quantity : false;
  }

  async getLowStockProducts(): Promise<Product[]> {
    const { products } = await import('../shared/schema');
    const { and, eq, lte } = await import('drizzle-orm');
    return this.db.select().from(products).where(
      and(
        eq(products.isActive, true),
        lte(products.stock, products.lowStockThreshold)
      )
    );
  }

  // Transactions
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const { transactions } = await import('../shared/schema');
    const [transaction] = await this.db
      .insert(transactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const { transactions } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    const [transaction] = await this.db.select().from(transactions).where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async updateTransactionStatus(id: string, status: string, completedAt?: Date): Promise<Transaction | undefined> {
    const { transactions } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    const [transaction] = await this.db
      .update(transactions)
      .set({ status, completedAt })
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  // Transaction Items
  async createTransactionItem(insertItem: InsertTransactionItem): Promise<TransactionItem> {
    const { transactionItems } = await import('../shared/schema');
    const [item] = await this.db
      .insert(transactionItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async getTransactionItems(transactionId: string): Promise<TransactionItem[]> {
    const { transactionItems } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');
    return this.db.select().from(transactionItems).where(eq(transactionItems.transactionId, transactionId));
  }

  // Inventory Logs
  async getInventoryLogs(productId?: string): Promise<InventoryLog[]> {
    const { inventoryLogs } = await import('../shared/schema');
    const { eq, desc } = await import('drizzle-orm');
    
    if (productId) {
      return this.db.select().from(inventoryLogs)
        .where(eq(inventoryLogs.productId, productId))
        .orderBy(desc(inventoryLogs.createdAt));
    }
    
    return this.db.select().from(inventoryLogs)
      .orderBy(desc(inventoryLogs.createdAt));
  }

  async addInventoryLog(insertLog: InsertInventoryLog): Promise<InventoryLog> {
    const { inventoryLogs } = await import('../shared/schema');
    const [log] = await this.db
      .insert(inventoryLogs)
      .values(insertLog)
      .returning();
    return log;
  }

  // Sales Reporting
  async getAllTransactions(options?: { limit?: number; offset?: number; status?: string }): Promise<Transaction[]> {
    const { transactions } = await import('../shared/schema');
    const { eq, desc } = await import('drizzle-orm');
    
    let query = this.db.select().from(transactions);
    
    if (options?.status) {
      query = query.where(eq(transactions.status, options.status));
    }
    
    query = query.orderBy(desc(transactions.createdAt));
    
    if (options?.limit) {
      query = query.limit(options.limit);
    }
    
    if (options?.offset) {
      query = query.offset(options.offset);
    }
    
    return query;
  }

  async getSalesSummary(period: string): Promise<any> {
    const { transactions, transactionItems } = await import('../shared/schema');
    const { eq, gte, and, sql } = await import('drizzle-orm');
    
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'all':
      default:
        startDate = new Date(0);
        break;
    }
    
    // Get completed transactions in the period
    const periodTransactions = await this.db.select().from(transactions).where(
      and(
        eq(transactions.status, 'completed'),
        gte(transactions.createdAt, startDate)
      )
    );
    
    const totalRevenue = periodTransactions.reduce((sum: number, t: any) => sum + parseFloat(t.totalAmount), 0);
    const totalOrders = periodTransactions.length;
    
    // Get top products
    const topProductsQuery = await this.db
      .select({
        productId: transactionItems.productId,
        totalQuantity: sql<number>`sum(${transactionItems.quantity})`,
        totalRevenue: sql<number>`sum(${transactionItems.totalPrice})`
      })
      .from(transactionItems)
      .innerJoin(transactions, eq(transactionItems.transactionId, transactions.id))
      .where(
        and(
          eq(transactions.status, 'completed'),
          gte(transactions.createdAt, startDate)
        )
      )
      .groupBy(transactionItems.productId)
      .orderBy(sql`sum(${transactionItems.totalPrice}) desc`)
      .limit(5);
    
    return {
      period,
      totalRevenue,
      totalOrders,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      topProducts: topProductsQuery,
      transactionsByDay: await this.getTransactionsByDayFromDB(startDate),
    };
  }

  private async getTransactionsByDayFromDB(startDate: Date): Promise<{ date: string; count: number; revenue: number }[]> {
    const { transactions } = await import('../shared/schema');
    const { gte, eq, sql, and } = await import('drizzle-orm');
    
    const dailyData = await this.db
      .select({
        date: sql<string>`date(${transactions.createdAt})`,
        count: sql<number>`count(*)`,
        revenue: sql<number>`sum(${transactions.totalAmount})`
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.status, 'completed'),
          gte(transactions.createdAt, startDate)
        )
      )
      .groupBy(sql`date(${transactions.createdAt})`)
      .orderBy(sql`date(${transactions.createdAt})`);
    
    return dailyData;
  }
}

// Choose storage implementation based on environment
export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : new MemStorage();
