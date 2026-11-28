import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import crypto from 'crypto';
import {
  loadDatabase,
  saveDatabase,
  UPLOAD_DIR,
  ProductRecord,
  CategoryRecord,
  InquiryRecord,
  SiteSettings,
} from './server/db.ts';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'roshnik-herbals-super-secure-secret-key-2026';

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static uploads
app.use('/uploads', express.static(UPLOAD_DIR));

// Configure Multer for image uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, `${cleanName}_${uniqueSuffix}${ext || '.jpg'}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|svg/;
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    const mime = file.mimetype.toLowerCase();
    if (allowed.test(ext) || allowed.test(mime)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, and SVG images are allowed.'));
    }
  },
});

// Rate limiter for login protection
interface LoginAttempt {
  count: number;
  firstAttempt: number;
  lockedUntil?: number;
}
const loginAttempts = new Map<string, LoginAttempt>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function checkRateLimit(ip: string): { allowed: boolean; remainingMs?: number } {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (!attempt) return { allowed: true };

  if (attempt.lockedUntil && attempt.lockedUntil > now) {
    return { allowed: false, remainingMs: attempt.lockedUntil - now };
  }

  // Reset window if older than 15 min
  if (now - attempt.firstAttempt > LOCKOUT_MS) {
    loginAttempts.delete(ip);
    return { allowed: true };
  }

  return { allowed: true };
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  const attempt = loginAttempts.get(ip) || { count: 0, firstAttempt: now };
  attempt.count += 1;
  if (attempt.count >= MAX_ATTEMPTS) {
    attempt.lockedUntil = now + LOCKOUT_MS;
  }
  loginAttempts.set(ip, attempt);
}

function clearAttempts(ip: string) {
  loginAttempts.delete(ip);
}

// Authentication Middleware
interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. No token provided.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      email: string;
      role: string;
    };
    if (decoded.role !== 'admin') {
      res.status(403).json({ error: 'Access forbidden: Administrator privileges required.' });
      return;
    }
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

// ==========================================
// PUBLIC API ROUTES
// ==========================================

// Get published products
app.get('/api/products', (req: Request, res: Response) => {
  const db = loadDatabase();
  const { category, search, sort, featured } = req.query;

  let list = db.products.filter((p) => p.status === 'published');

  if (category && category !== 'all') {
    list = list.filter((p) => p.category_id === category || p.slug === category);
  }

  if (featured === 'true') {
    list = list.filter((p) => p.is_featured);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.ingredients.toLowerCase().includes(q) ||
        p.intended_use.toLowerCase().includes(q)
    );
  }

  const sortBy = (sort as string) || 'newest';
  list.sort((a, b) => {
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
    if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
    if (sortBy === 'price-asc') return (a.price ?? 0) - (b.price ?? 0);
    if (sortBy === 'price-desc') return (b.price ?? 0) - (a.price ?? 0);
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  res.json({
    products: list,
    total: list.length,
  });
});

// Get single product by slug
app.get('/api/products/:slug', (req: Request, res: Response): void => {
  const db = loadDatabase();
  const { slug } = req.params;

  const product = db.products.find(
    (p) => p.slug === slug && p.status === 'published'
  );

  if (!product) {
    res.status(404).json({ error: 'Herbal medicine not found or currently unavailable.' });
    return;
  }

  const category = db.categories.find((c) => c.id === product.category_id);

  // Related products from same category
  const related = db.products
    .filter(
      (p) =>
        p.status === 'published' &&
        p.category_id === product.category_id &&
        p.id !== product.id
    )
    .slice(0, 3);

  res.json({
    product,
    category,
    related,
  });
});

// Get public categories with active counts
app.get('/api/categories', (_req: Request, res: Response) => {
  const db = loadDatabase();
  const publishedProducts = db.products.filter((p) => p.status === 'published');

  const categoriesWithCounts = db.categories.map((c) => {
    const count = publishedProducts.filter((p) => p.category_id === c.id).length;
    return {
      ...c,
      productCount: count,
    };
  });

  res.json({ categories: categoriesWithCounts });
});

// Get public site settings
app.get('/api/settings', (_req: Request, res: Response) => {
  const db = loadDatabase();
  const {
    brandName,
    tagline,
    logoUrl,
    heroHeading,
    heroSubtitle,
    aboutMission,
    aboutStory,
    aboutValues,
    contactEmail,
    contactPhone,
    contactWhatsApp,
    businessAddress,
    businessHours,
    socialInstagram,
    socialFacebook,
    socialTwitter,
    footerDisclaimer,
    faqs,
  } = db.settings;

  res.json({
    brandName,
    tagline,
    logoUrl,
    heroHeading,
    heroSubtitle,
    aboutMission,
    aboutStory,
    aboutValues,
    contactEmail,
    contactPhone,
    contactWhatsApp,
    businessAddress,
    businessHours,
    socialInstagram,
    socialFacebook,
    socialTwitter,
    footerDisclaimer,
    faqs,
  });
});

// Submit contact inquiry
app.post('/api/inquiries', (req: Request, res: Response): void => {
  const { name, email, phone, message, honeypot } = req.body;

  // Spam protection honeypot
  if (honeypot) {
    res.status(200).json({ success: true, message: 'Inquiry received.' });
    return;
  }

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Please enter a valid name (at least 2 characters).' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    res.status(400).json({ error: 'Please enter an inquiry message of at least 10 characters.' });
    return;
  }

  const db = loadDatabase();
  const newInquiry: InquiryRecord = {
    id: `inq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone ? phone.trim() : undefined,
    message: message.trim(),
    status: 'new',
    created_at: new Date().toISOString(),
  };

  db.inquiries.unshift(newInquiry);
  saveDatabase(db);

  res.status(201).json({
    success: true,
    message: 'Your inquiry has been safely received. Our botanical wellness specialist will review it promptly.',
  });
});

// ==========================================
// ADMIN AUTHENTICATION
// ==========================================

// Admin Login
app.post('/api/admin/login', (req: Request, res: Response): void => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const { allowed, remainingMs } = checkRateLimit(ip);

  if (!allowed) {
    const minutes = Math.ceil((remainingMs || 0) / 60000);
    res.status(429).json({
      error: `Too many failed login attempts. Please wait ${minutes} minute(s) before trying again.`,
    });
    return;
  }

  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Please provide email and password.' });
    return;
  }

  const db = loadDatabase();
  const user = db.admin_users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );

  if (!user) {
    recordFailedAttempt(ip);
    res.status(401).json({ error: 'Invalid credentials. Please verify your email and password.' });
    return;
  }

  const isMatch = bcrypt.compareSync(password, user.password_hash);
  if (!isMatch) {
    recordFailedAttempt(ip);
    res.status(401).json({ error: 'Invalid credentials. Please verify your email and password.' });
    return;
  }

  clearAttempts(ip);

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  });
});

// Admin Verify / Me
app.get('/api/admin/me', requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ user: req.user });
});

// Admin Change Password
app.post('/api/admin/change-password', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { currentPassword, newPassword } = req.body;

  if (!newPassword || newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }

  const db = loadDatabase();
  const user = db.admin_users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }

  const isMatch = bcrypt.compareSync(currentPassword, user.password_hash);
  if (!isMatch) {
    res.status(400).json({ error: 'Current password does not match.' });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  user.password_hash = bcrypt.hashSync(newPassword, salt);
  user.updated_at = new Date().toISOString();
  saveDatabase(db);

  res.json({ success: true, message: 'Password updated successfully.' });
});

// Admin Password Reset Request
app.post('/api/admin/request-reset', (req: Request, res: Response): void => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: 'Please enter your email.' });
    return;
  }

  const db = loadDatabase();
  const user = db.admin_users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (!user) {
    // Return generic message to avoid email enumeration
    res.json({
      success: true,
      message: 'If an administrator account exists for this address, a reset token has been generated.',
    });
    return;
  }

  const resetToken = crypto.randomBytes(24).toString('hex');
  user.reset_token = resetToken;
  user.reset_token_expiry = Date.now() + 60 * 60 * 1000; // 1 hour
  saveDatabase(db);

  res.json({
    success: true,
    message: 'Reset instructions generated.',
    resetToken, // Provided directly in development for immediate administrator convenience
  });
});

// Admin Perform Password Reset
app.post('/api/admin/reset-password', (req: Request, res: Response): void => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword || newPassword.length < 8) {
    res.status(400).json({ error: 'Valid token and minimum 8-character password required.' });
    return;
  }

  const db = loadDatabase();
  const user = db.admin_users.find(
    (u) =>
      u.reset_token === token &&
      u.reset_token_expiry &&
      u.reset_token_expiry > Date.now()
  );

  if (!user) {
    res.status(400).json({ error: 'Invalid or expired password reset token.' });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  user.password_hash = bcrypt.hashSync(newPassword, salt);
  user.reset_token = null;
  user.reset_token_expiry = null;
  user.updated_at = new Date().toISOString();
  saveDatabase(db);

  res.json({ success: true, message: 'Password has been reset successfully. You may now log in.' });
});

// ==========================================
// ADMIN DASHBOARD & CRUD
// ==========================================

// Dashboard Stats
app.get('/api/admin/stats', requireAdmin, (_req: AuthRequest, res: Response) => {
  const db = loadDatabase();
  const totalPublished = db.products.filter((p) => p.status === 'published').length;
  const totalDrafts = db.products.filter((p) => p.status === 'draft').length;
  const totalCategories = db.categories.length;
  const totalInquiries = db.inquiries.length;
  const newInquiries = db.inquiries.filter((i) => i.status === 'new').length;

  res.json({
    totalPublished,
    totalDrafts,
    totalCategories,
    totalInquiries,
    newInquiries,
    recentInquiries: db.inquiries.slice(0, 5),
    recentProducts: db.products.slice(0, 5),
  });
});

// Admin: Get all medicines (including drafts)
app.get('/api/admin/products', requireAdmin, (req: AuthRequest, res: Response) => {
  const db = loadDatabase();
  const { category, status, search } = req.query;

  let list = [...db.products];

  if (category && category !== 'all') {
    list = list.filter((p) => p.category_id === category);
  }

  if (status && status !== 'all') {
    list = list.filter((p) => p.status === status);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.ingredients.toLowerCase().includes(q)
    );
  }

  list.sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime());

  res.json({ products: list });
});

// Admin: Create new medicine
app.post('/api/admin/products', requireAdmin, (req: AuthRequest, res: Response): void => {
  const {
    name,
    slug,
    short_description,
    full_description,
    image_url,
    gallery_images,
    category_id,
    ingredients,
    intended_use,
    directions,
    warnings,
    storage_instructions,
    price,
    availability_status,
    is_featured,
    status,
    seo_title,
    seo_description,
  } = req.body;

  if (!name || !name.trim()) {
    res.status(400).json({ error: 'Medicine name is required.' });
    return;
  }

  const db = loadDatabase();

  const generatedSlug = (slug && slug.trim()) || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  // Ensure unique slug
  let uniqueSlug = generatedSlug;
  let counter = 1;
  while (db.products.some((p) => p.slug === uniqueSlug)) {
    uniqueSlug = `${generatedSlug}-${counter}`;
    counter++;
  }

  const now = new Date().toISOString();
  const newProduct: ProductRecord = {
    id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    slug: uniqueSlug,
    short_description: short_description || '',
    full_description: full_description || '',
    image_url: image_url || '/src/assets/images/hero_herbal_wellness_1792313567935.jpg',
    gallery_images: Array.isArray(gallery_images) ? gallery_images : [],
    category_id: category_id || (db.categories[0]?.id ?? 'cat-general'),
    ingredients: ingredients || '',
    intended_use: intended_use || '',
    directions: directions || '',
    warnings: warnings || '',
    storage_instructions: storage_instructions || 'Store in a cool, dry place away from direct sunlight.',
    price: price !== undefined && price !== '' && price !== null ? Number(price) : null,
    availability_status: availability_status || 'in_stock',
    is_featured: Boolean(is_featured),
    status: status === 'draft' ? 'draft' : 'published',
    seo_title: seo_title || `${name.trim()} — Roshnik Herbal’s`,
    seo_description: seo_description || short_description || '',
    created_at: now,
    updated_at: now,
  };

  db.products.unshift(newProduct);
  saveDatabase(db);

  res.status(201).json({ product: newProduct, message: 'Herbal medicine created successfully.' });
});

// Admin: Edit medicine
app.put('/api/admin/products/:id', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDatabase();
  const index = db.products.findIndex((p) => p.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const existing = db.products[index];
  const body = req.body;

  let slug = existing.slug;
  if (body.slug && body.slug.trim() && body.slug !== existing.slug) {
    slug = body.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let counter = 1;
    let base = slug;
    while (db.products.some((p) => p.id !== id && p.slug === slug)) {
      slug = `${base}-${counter}`;
      counter++;
    }
  }

  const updatedProduct: ProductRecord = {
    ...existing,
    name: body.name !== undefined ? body.name.trim() : existing.name,
    slug,
    short_description: body.short_description !== undefined ? body.short_description : existing.short_description,
    full_description: body.full_description !== undefined ? body.full_description : existing.full_description,
    image_url: body.image_url !== undefined ? body.image_url : existing.image_url,
    gallery_images: Array.isArray(body.gallery_images) ? body.gallery_images : existing.gallery_images,
    category_id: body.category_id !== undefined ? body.category_id : existing.category_id,
    ingredients: body.ingredients !== undefined ? body.ingredients : existing.ingredients,
    intended_use: body.intended_use !== undefined ? body.intended_use : existing.intended_use,
    directions: body.directions !== undefined ? body.directions : existing.directions,
    warnings: body.warnings !== undefined ? body.warnings : existing.warnings,
    storage_instructions: body.storage_instructions !== undefined ? body.storage_instructions : existing.storage_instructions,
    price: body.price !== undefined && body.price !== '' && body.price !== null ? Number(body.price) : null,
    availability_status: body.availability_status !== undefined ? body.availability_status : existing.availability_status,
    is_featured: body.is_featured !== undefined ? Boolean(body.is_featured) : existing.is_featured,
    status: body.status !== undefined ? body.status : existing.status,
    seo_title: body.seo_title !== undefined ? body.seo_title : existing.seo_title,
    seo_description: body.seo_description !== undefined ? body.seo_description : existing.seo_description,
    updated_at: new Date().toISOString(),
  };

  db.products[index] = updatedProduct;
  saveDatabase(db);

  res.json({ product: updatedProduct, message: 'Herbal medicine updated successfully.' });
});

// Admin: Delete medicine
app.delete('/api/admin/products/:id', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDatabase();
  const exists = db.products.some((p) => p.id === id);

  if (!exists) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  db.products = db.products.filter((p) => p.id !== id);
  saveDatabase(db);

  res.json({ success: true, message: 'Product deleted.' });
});

// Admin: Image Upload
app.post(
  '/api/admin/upload',
  requireAdmin,
  upload.single('image'),
  (req: AuthRequest, res: Response): void => {
    if (!req.file) {
      res.status(400).json({ error: 'No image file uploaded.' });
      return;
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({
      url: fileUrl,
      filename: req.file.filename,
      size: req.file.size,
    });
  }
);

// Admin: Category Management
app.get('/api/admin/categories', requireAdmin, (_req: AuthRequest, res: Response) => {
  const db = loadDatabase();
  const categoriesWithStats = db.categories.map((c) => {
    const totalCount = db.products.filter((p) => p.category_id === c.id).length;
    const publishedCount = db.products.filter(
      (p) => p.category_id === c.id && p.status === 'published'
    ).length;
    return {
      ...c,
      productCount: totalCount,
      publishedCount,
    };
  });
  res.json({ categories: categoriesWithStats });
});

app.post('/api/admin/categories', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { name, slug, description } = req.body;
  if (!name || !name.trim()) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }

  const db = loadDatabase();
  const cleanSlug =
    (slug && slug.trim()) ||
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  if (db.categories.some((c) => c.slug === cleanSlug)) {
    res.status(400).json({ error: 'A category with this slug already exists.' });
    return;
  }

  const newCategory: CategoryRecord = {
    id: `cat-${Date.now()}`,
    name: name.trim(),
    slug: cleanSlug,
    description: description ? description.trim() : '',
    created_at: new Date().toISOString(),
  };

  db.categories.push(newCategory);
  saveDatabase(db);

  res.status(201).json({ category: newCategory, message: 'Category created.' });
});

app.put('/api/admin/categories/:id', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const { name, description } = req.body;

  const db = loadDatabase();
  const cat = db.categories.find((c) => c.id === id);
  if (!cat) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }

  if (name && name.trim()) {
    cat.name = name.trim();
  }
  if (description !== undefined) {
    cat.description = description.trim();
  }

  saveDatabase(db);
  res.json({ category: cat, message: 'Category updated.' });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDatabase();

  const linked = db.products.filter((p) => p.category_id === id);
  if (linked.length > 0) {
    res.status(400).json({
      error: `Cannot delete category: ${linked.length} product(s) are currently assigned to it. Reassign or delete products first.`,
    });
    return;
  }

  db.categories = db.categories.filter((c) => c.id !== id);
  saveDatabase(db);

  res.json({ success: true, message: 'Category removed.' });
});

// Admin: Contact Inquiries Management
app.get('/api/admin/inquiries', requireAdmin, (req: AuthRequest, res: Response) => {
  const db = loadDatabase();
  const { status, search } = req.query;

  let list = [...db.inquiries];

  if (status && status !== 'all') {
    list = list.filter((i) => i.status === status);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
    );
  }

  res.json({ inquiries: list });
});

app.put('/api/admin/inquiries/:id/status', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['new', 'in_progress', 'resolved'].includes(status)) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }

  const db = loadDatabase();
  const inquiry = db.inquiries.find((i) => i.id === id);
  if (!inquiry) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }

  inquiry.status = status;
  saveDatabase(db);

  res.json({ inquiry, message: 'Inquiry status updated.' });
});

app.delete('/api/admin/inquiries/:id', requireAdmin, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDatabase();

  const exists = db.inquiries.some((i) => i.id === id);
  if (!exists) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }

  db.inquiries = db.inquiries.filter((i) => i.id !== id);
  saveDatabase(db);

  res.json({ success: true, message: 'Inquiry removed.' });
});

// Admin: Site Settings Management
app.get('/api/admin/settings', requireAdmin, (_req: AuthRequest, res: Response) => {
  const db = loadDatabase();
  res.json({ settings: db.settings });
});

app.put('/api/admin/settings', requireAdmin, (req: AuthRequest, res: Response): void => {
  const db = loadDatabase();
  const body = req.body as Partial<SiteSettings>;

  db.settings = {
    ...db.settings,
    ...body,
    updated_at: new Date().toISOString(),
  };

  saveDatabase(db);
  res.json({ settings: db.settings, message: 'Website settings saved.' });
});

// ==========================================
// STATIC / VITE INTEGRATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Mount Vite middleware in development
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve built static files from dist
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`🌿 Roshnik Herbal’s server running at http://127.0.0.1:${PORT}`);
  });
}

startServer();
