export type ProductCategory =
  | 'todos'
  | 'vestidos'
  | 'alfaiataria'
  | 'saias'
  | 'bolsas'
  | 'calcados'
  | 'joias';

export interface ProductColorVariant {
  id: string;
  name: string;
  hex: string;
  imageUrl?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  purchasedSize?: string;
  purchasedColor?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'todos'>;
  priceCents: number;
  originalPriceCents?: number;
  installments: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  badgeLabel?: string;
  description: string;
  composition: string[];
  careInstructions: string[];
  images: string[];
  colors: ProductColorVariant[];
  sizes: string[];
  ratingAverage: number;
  reviewCount: number;
  stockCount: number;
  keywords: string[];
}

export interface HeroBannerSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  imageAlt: string;
  targetCategory?: ProductCategory;
  targetSlug?: string;
  campaignTag?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  priceCents: number;
  originalPriceCents?: number;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface IncidentReport {
  id: string;
  moduleName: string;
  message: string;
  timestamp: string;
  recovered: boolean;
}
