export interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string;
  gallery_images: string[];
  category_id: string;
  ingredients: string;
  intended_use: string;
  directions: string;
  warnings: string;
  storage_instructions: string;
  price: number | null;
  availability_status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order';
  is_featured: boolean;
  status: 'published' | 'draft';
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  productCount?: number;
  publishedCount?: number;
  created_at: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  created_at: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl?: string;
  heroHeading: string;
  heroSubtitle: string;
  aboutMission: string;
  aboutStory: string;
  aboutValues: string[];
  contactEmail: string;
  contactPhone: string;
  contactWhatsApp: string;
  businessAddress: string;
  businessHours: string;
  socialInstagram: string;
  socialFacebook: string;
  socialTwitter: string;
  footerDisclaimer: string;
  faqs: FAQItem[];
  updated_at?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
}
