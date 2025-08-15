/**
 * Currency formatting utilities for Indian Rupee (INR)
 */

export function formatCurrency(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numAmount);
}

export function formatCurrencyWithoutSymbol(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numAmount);
}

export function convertToINR(amount: number | string): number {
  // Convert from USD to INR (assuming current exchange rate ~83 INR = 1 USD)
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return numAmount * 83;
}