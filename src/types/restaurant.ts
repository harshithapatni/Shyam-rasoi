export interface RestaurantSettings {
  name: string;
  tagline: string;
  heroHeadline: string;
  heroSubtext: string;
  heroVideoUrl: string;
  phone: string;
  address: string;
  hours: string;
  gstin: string;
  gstPercent: number;
  zomatoUrl: string;
  swiggyUrl: string;
  instagramUrl: string;
  logoUrl: string;
  domain: string;
  fssai: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  bestseller: boolean;
  available: boolean;
  jainAvailable: boolean;
}

export interface Offer {
  id: string;
  badge: string;
  title: string;
  description: string;
  code: string;
  discountPercent?: number;
  discountFlat?: number;
  minOrder: number;
}

export interface GalleryItem {
  src: string;
  caption: string;
}

export type OrderType = "Dine-In" | "Takeaway";

export interface OrderLineItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  taxable: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
  couponCode: string;
}

export interface OrderRecord {
  id: string;
  kotNo: string;
  billNo: string;
  createdAt: string;
  orderType: OrderType;
  tableNo: string;
  waiterName: string;
  customerName: string;
  notes: string;
  items: OrderLineItem[];
  totals: OrderTotals;
}

export interface BackupBundle {
  exportedAt: string;
  settings: RestaurantSettings;
  categories: string[];
  menu: MenuItem[];
  offers: Offer[];
}
