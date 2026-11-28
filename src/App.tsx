import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MedicinesPage } from './pages/MedicinesPage.tsx';
import { MedicineDetailPage } from './pages/MedicineDetailPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

// Admin Pages
import { AdminLogin } from './pages/admin/AdminLogin.tsx';
import { AdminLayout } from './pages/admin/AdminLayout.tsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.tsx';
import { AdminMedicines } from './pages/admin/AdminMedicines.tsx';
import { AdminCategories } from './pages/admin/AdminCategories.tsx';
import { AdminInquiries } from './pages/admin/AdminInquiries.tsx';
import { AdminSettings } from './pages/admin/AdminSettings.tsx';

import type { SiteSettings } from './types.ts';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Public Layout with Navbar & Footer
function PublicLayout({ settings }: { settings: SiteSettings | null }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-navy font-sans">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer settings={settings} />
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Failed to load settings');
      })
      .then((data) => setSettings(data))
      .catch((err) => console.error('Could not load site settings:', err));
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* Public Storefront Routes */}
          <Route element={<PublicLayout settings={settings} />}>
            <Route index element={<HomePage settings={settings} />} />
            <Route path="medicines" element={<MedicinesPage />} />
            <Route path="medicines/:slug" element={<MedicineDetailPage />} />
            <Route path="about" element={<AboutPage settings={settings} />} />
            <Route path="contact" element={<ContactPage settings={settings} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Authentication */}
          <Route path="admin/login" element={<AdminLogin />} />

          {/* Protected Admin Dashboard */}
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="medicines" element={<AdminMedicines />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="inquiries" element={<AdminInquiries />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}