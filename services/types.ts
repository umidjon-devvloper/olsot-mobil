/**
 * TypeScript type ta'riflari
 */

export type Language = 'uz' | 'ru' | 'en';

export type ProductGrade = 's_plus' | 's1' | 'cpo' | 'as_is';

export interface MultiLangText {
  uz: string;
  ru: string;
  en: string;
}

export type Market = 'dubai_b2b' | 'uzb_b2b' | 'shaxsiy';

export interface User {
  _id: string;
  phone: string;
  name: string;
  avatar: string;
  role: 'user' | 'admin' | 'super_admin';
  market?: Market;
  language: Language;
  pushToken?: string | null;
  notificationSettings: {
    newProducts: boolean;
    promotions: boolean;
    adminMessages: boolean;
  };
  isActive: boolean;
  isBlocked: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: MultiLangText;
  slug: string;
  description: MultiLangText;
  icon: string;
  image: string;
  parent: string | null;
  order: number;
  isActive: boolean;
  productCount: number;
}

export interface ProductImage {
  url: string;
  key?: string;
  order: number;
}

export interface SellerContact {
  _id: string;
  name: string;
  phone: string;
  telegram?: string;
  isDefault: boolean;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  title: MultiLangText;
  description: MultiLangText;
  slug: string;
  category: Category | string;
  brand: string;
  price: number;
  discountPrice: number | null;
  currency: 'UZS' | 'USD';
  images: ProductImage[];
  thumbnail: string;
  condition: 'new' | 'used' | 'refurbished';
  grade: ProductGrade;
  specifications: Record<string, string>;
  sellerContact?: SellerContact | string;
  inStock: boolean;
  quantity: number;
  tags: string[];
  favoritesCount: number;
  status: 'active' | 'inactive' | 'draft' | 'sold';
  isFeatured: boolean;
  isNew: boolean;
  isFavorite?: boolean;
  discountPercent?: number;
  finalPrice?: number;
  createdAt: string;
}

export interface WholesaleOffer {
  condition: string;
  variant: string;
  priceUSD: number;
  extraUSD?: number; // Rastamojka + IMEI + Cargo birlashgan (0 = global sozlamadan)
}

export interface WholesaleProduct {
  _id: string;
  name: string;
  brand: string;
  note: string;
  image?: string;
  market?: Market;
  priceUSD: number | null;
  offers: WholesaleOffer[];
  order: number;
  isActive: boolean;
  createdAt: string;
}

export interface WholesaleSettings {
  customsPercent: number;
  imeiUSD: number;
  cargoUSD: number;
  usdToUzs: number;
  minOrderQty: number;
}

export interface CargoPrice {
  _id?: string;
  name: string;
  storage: string;
  priceUSD: number;
  order?: number;
  isActive?: boolean;
}

export interface PaymentMethod {
  label: string;
  enabled: boolean;
}

export interface GradeText {
  badge?: string;
  description?: string;
  condition?: string;
  audience?: string;
}

export interface ServiceSettings {
  gradeFees: { s_plus: number; s1: number; cpo: number; as_is: number };
  deliveryCity: number;
  deliveryRegion: number;
  warranty: { s_plus: string; s1: string; cpo: string; as_is: string };
  paymentMethods: PaymentMethod[];
  gradeTexts?: { s_plus?: GradeText; s1?: GradeText; cpo?: GradeText; as_is?: GradeText };
}

export interface WholesaleOrderItem {
  product?: string;
  name: string;
  condition?: string;
  variant?: string;
  priceUSD?: number | null;
  quantity: number;
}

export interface WholesaleOrder {
  _id: string;
  user?: string;
  phone: string;
  shopName: string;
  items: WholesaleOrderItem[];
  totalQuantity: number;
  note: string;
  telegramSent: boolean;
  status: 'new' | 'processing' | 'done' | 'cancelled';
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  recommendedProducts?: WholesaleProduct[];
  timestamp?: number;
}
