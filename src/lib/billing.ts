import type { Offer, OrderLineItem, OrderTotals } from "@/types/restaurant";

/** Round currency reliably to 2 decimal places */
export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return "₹" + safe.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export interface CalculateTotalsInput {
  items: OrderLineItem[];
  gstPercent: number;
  couponCode?: string;
  offers?: Offer[];
  manualDiscountPercent?: number;
}

/**
 * Pure GST & discount calculator for POS billing.
 * Splits total GST equally into CGST and SGST.
 */
export function calculateOrderTotals({
  items,
  gstPercent,
  couponCode = "",
  offers = [],
  manualDiscountPercent = 0
}: CalculateTotalsInput): OrderTotals {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(0, Number(item.qty) || 0), 0)
  );

  let discount = 0;
  const matchedOffer = couponCode ? offers.find((o) => o.code === couponCode) : undefined;
  if (matchedOffer && subtotal >= (matchedOffer.minOrder || 0)) {
    if (matchedOffer.discountPercent) {
      discount += (subtotal * matchedOffer.discountPercent) / 100;
    }
    if (matchedOffer.discountFlat) {
      discount += matchedOffer.discountFlat;
    }
  }

  const clampedManual = Math.max(0, Math.min(50, Number(manualDiscountPercent) || 0));
  if (clampedManual > 0) {
    discount += (subtotal * clampedManual) / 100;
  }

  discount = Math.min(subtotal, roundCurrency(discount));
  const taxable = Math.max(0, roundCurrency(subtotal - discount));

  const safeGstRate = Math.max(0, Math.min(28, Number(gstPercent) || 0));
  const halfRate = safeGstRate / 2;
  const cgst = roundCurrency((taxable * halfRate) / 100);
  const sgst = roundCurrency((taxable * halfRate) / 100);
  const grandTotal = roundCurrency(taxable + cgst + sgst);

  return {
    subtotal,
    discount,
    taxable,
    gstRate: safeGstRate,
    cgst,
    sgst,
    grandTotal,
    couponCode: matchedOffer && subtotal >= (matchedOffer.minOrder || 0) ? matchedOffer.code : ""
  };
}

/** Prevent javascript: or malformed URLs in external Zomato/Swiggy links */
export function safeExternalUrl(url: string, fallback = "https://www.zomato.com/"): string {
  const trimmed = (url || "").trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return fallback;
}
