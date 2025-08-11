import Razorpay from "razorpay";

// Razorpay test credentials - user needs to provide these
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_XXXXXXXXXXXXXXX", // Test key ID
  key_secret: process.env.RAZORPAY_KEY_SECRET || "XXXXXXXXXXXXXXXXXXXXXXXX", // Test key secret
});

export interface RazorpayOrderRequest {
  amount: number; // Amount in paise (multiply by 100)
  currency: string;
  receipt: string;
}

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  offer_id: string | null;
  status: string;
  attempts: number;
  notes: Record<string, any>;
  created_at: number;
}

export class RazorpayService {
  async createOrder(orderData: RazorpayOrderRequest): Promise<RazorpayOrder> {
    try {
      const order = await razorpay.orders.create({
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        receipt: orderData.receipt,
        payment_capture: true, // Auto capture payment
      });
      return order as RazorpayOrder;
    } catch (error) {
      console.error("Razorpay order creation failed:", error);
      throw new Error("Failed to create Razorpay order");
    }
  }

  async verifyPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string): Promise<boolean> {
    try {
      const crypto = require("crypto");
      const generated_signature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(razorpayOrderId + "|" + razorpayPaymentId)
        .digest("hex");

      return generated_signature === razorpaySignature;
    } catch (error) {
      console.error("Payment verification failed:", error);
      return false;
    }
  }

  async getPayment(paymentId: string) {
    try {
      return await razorpay.payments.fetch(paymentId);
    } catch (error) {
      console.error("Failed to fetch payment:", error);
      throw error;
    }
  }
}

export const razorpayService = new RazorpayService();