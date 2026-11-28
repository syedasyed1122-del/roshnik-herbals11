/**
 * Pure business logic for Roshnik Herbals products, search, filtering, and validation.
 */

export interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string;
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
  created_at: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  created_at: string;
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || isNaN(price)) {
    return 'Consult for pricing';
  }
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
  }).format(price);
}

export function filterAndSortProducts(
  products: Product[],
  options: {
    search?: string;
    categoryId?: string;
    sortBy?: 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc' | 'newest';
    statusFilter?: 'all' | 'published' | 'draft';
  }
): Product[] {
  let result = [...products];

  // Status filtering
  if (options.statusFilter && options.statusFilter !== 'all') {
    result = result.filter((p) => p.status === options.statusFilter);
  }

  // Category filtering
  if (options.categoryId && options.categoryId !== 'all') {
    result = result.filter((p) => p.category_id === options.categoryId);
  }

  // Search filtering
  if (options.search && options.search.trim()) {
    const q = options.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.ingredients.toLowerCase().includes(q) ||
        p.intended_use.toLowerCase().includes(q)
    );
  }

  // Sorting
  const sortBy = options.sortBy || 'newest';
  result.sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'price-asc':
        return (a.price ?? 0) - (b.price ?? 0);
      case 'price-desc':
        return (b.price ?? 0) - (a.price ?? 0);
      case 'newest':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  return result;
}

export function validateInquiry(input: {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Please provide your full name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email || !emailRegex.test(input.email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!input.message || input.message.trim().length < 10) {
    errors.message = 'Inquiry message must be at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeInput(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}


