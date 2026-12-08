export interface SanityImage {
  asset: { _ref: string };
  hotspot?: { x: number; y: number };
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  photos: SanityImage[];
  category: { name: string; slug: string };
  price: number;
  compareAtPrice?: number;
  sizes?: string[];
  quantity: number;
  featured?: boolean;
  description?: string;
}

export interface Category {
  name: string;
  slug: string;
}

export interface SiteSettings {
  brandName: string;
  whatsappNumber: string;
  announcement?: string;
  freeShippingThreshold?: number;
  deliveryNote?: string;
}
