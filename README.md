# Roshnik Herbal’s — Premium Herbal Medicine & Natural Wellness Platform

A production-grade, responsive, full-stack web application with persistent database storage, server-verified JWT authentication, image uploads, dynamic medicine catalog management, and customer inquiry inbox.

---

## 1. Brand Identity & Design System

- **Primary Mint Green**: `#B9F0DF` (Hero sections, subtle highlights, badge accents)
- **Primary Dark Navy**: `#153957` (Headings, primary buttons, navigation, typography)
- **Botanical Green**: `#294C45` (Botanical badges, icons, nature highlights)
- **Background Canvas**: `#F2FBF7` (Clean, calming organic tone)
- **Borders & Dividers**: `#D9E8E1` (Hairline structural borders)
- **Secondary Text**: `#64746F`
- **Typography**: Playfair Display & Cormorant Garamond for headings; Plus Jakarta Sans & Inter for body, controls, and dashboard.

---

## 2. Technology Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons.
- **Backend**: Node.js, Express (`server.ts`), Vite middleware.
- **Authentication**: JSON Web Tokens (JWT) with HTTP Authorization Bearer headers, bcryptjs password hashing (10 salt rounds), rate limiting on brute-force attempts.
- **Database**: Persistent JSON store with thread-safe atomic file swapping (`fs.renameSync`) in `.data/db.json`.
- **Media Storage**: Local static asset serving via Express (`/uploads`) handled with `multer` supporting JPEG, PNG, WebP, and SVG up to 10MB.
- **Testing**: Native Node.js test runner (`node:test`, `node:assert/strict`) for pure business logic.

---

## 3. Initial Administrator Credentials

The database is pre-seeded with the owner's administrator account:

- **Login URL**: `/admin/login`
- **Email**: `syedasyed1122@gmail.com`
- **Default Password**: `admin12345`

*Note: You can change this password at any time inside the **Admin Dashboard → Website Settings → Update Administrator Password** section.*

---

## 4. How to Manage Medicines & Content

### Adding a Medicine:
1. Log in to the Admin Dashboard at `/admin/login`.
2. Click **Medicines** in the sidebar, then click **Add New Medicine**.
3. Enter the medicine name (e.g. *Ashwagandha Restorative Elixir*). The URL slug will generate automatically (you can customize it).
4. Select the category, price, and stock status (*Available in Stock*, *Limited Harvest*, *Made to Order*, *Out of Stock*).
5. Choose **Published** (visible immediately on the public website) or **Draft** (kept private in the dashboard).
6. Upload a product photo or enter an asset path.
7. Fill in the botanical parameters:
   - **Short Description**: 1–2 sentence summary for cards.
   - **Full Description**: Botanical heritage, harvest details, and extraction technique.
   - **Ingredients**: Full binomial scientific plant names and milligram concentrations.
   - **Intended Purpose**: Traditional herbal wellness use.
   - **Directions for Use**: Dosage recommendations or steeping instructions.
   - **Warnings & Precautions**: Contraindications, pregnancy advisories, and physician consultation notices.
   - **Storage Instructions**: Preservation requirements.
8. Click **Live Preview** to check the customer view, then click **Publish Medicine**.

### Editing or Unpublishing a Medicine:
- In the medicines table, click the **Status toggle button** (*Published* ↔ *Draft*) to instantly publish or hide any product without modifying its content.
- Click the **Pencil icon** to edit any details.
- Click the **Trash icon** to delete a medicine after confirmation.

### Managing Categories:
- Go to `/admin/categories`.
- Add new categories with a custom name, slug, and description.
- To protect catalog integrity, categories with active assigned products cannot be deleted until those products are reassigned.

### Managing Inquiries:
- When visitors submit the form on the `/contact` page or click *Inquire About This Medicine* on any product detail page, inquiries appear immediately in `/admin/inquiries`.
- Filter by status (*New*, *In Progress*, *Resolved*).
- Use the quick status dropdown to organize in-progress correspondence.

### Managing Website Copy & Settings:
- Go to `/admin/settings` to update hero text, about us story, contact email, phone, direct WhatsApp hotline, footer disclaimer, and FAQs.

---

## 5. Verification Checklist

- [x] **Top Bar Contract**: Wordmark logo — 4 single-line links — 1 primary action button.
- [x] **Zero-Pill Discipline**: Metadata rendered with typographic `·` separators; no candy badge clusters.
- [x] **Public Catalog**: Filter by category, real-time search, sorting by name/price, and empty state.
- [x] **Medicine Detail View**: Image gallery, pricing, botanical specifications, herbal disclaimers, and related products.
- [x] **Inquiry Workflow**: Contact form validation, honeypot spam protection, server-side persistence, and admin inbox.
- [x] **Authentication & Security**: Protected routes, JWT verification, rate-limited login, password hashing, and password recovery.
- [x] **Mobile Responsiveness**: Clean hamburger menu, fluid 1-column layouts, touch-friendly buttons.
- [x] **Unit Testing**: 5 pure-logic unit tests passing with Node.js test runner.
