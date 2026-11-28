import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import type { SiteSettings, FAQItem } from '../../types.ts';
import { Save, Lock, Plus, Trash2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { token } = useAuth();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const loadSettings = () => {
    setLoading(true);
    fetch('/api/admin/settings', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setSettings(data.settings))
      .catch((err) => {
        console.error(err);
        setErrorMessage('Failed to load website settings.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSettings();
  }, [token]);

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings');

      setSuccessMessage('Website settings successfully saved and applied to public pages.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving settings.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New password confirmation does not match.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password update failed');

      setPasswordMessage('Administrator password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordMessage(null), 3000);
    } catch (err: any) {
      setPasswordError(err.message || 'Error changing password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleAddFaq = () => {
    if (!settings) return;
    const newFaq: FAQItem = {
      id: `faq-${Date.now()}`,
      question: 'New Question',
      answer: 'Detailed botanical answer...',
    };
    setSettings({
      ...settings,
      faqs: [...(settings.faqs || []), newFaq],
    });
  };

  const handleRemoveFaq = (index: number) => {
    if (!settings) return;
    const updated = [...(settings.faqs || [])];
    updated.splice(index, 1);
    setSettings({ ...settings, faqs: updated });
  };

  const handleFaqChange = (index: number, field: 'question' | 'answer', val: string) => {
    if (!settings) return;
    const updated = [...(settings.faqs || [])];
    updated[index] = { ...updated[index], [field]: val };
    setSettings({ ...settings, faqs: updated });
  };

  if (loading || !settings) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-5xl">
      {/* Page Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#153957]">
          Website Configuration & Branding
        </h1>
        <p className="text-xs text-[#64746F] mt-1">
          Customize brand headlines, hero copy, about us content, contact coordinates, and security keys.
        </p>
      </div>

      {successMessage && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSettingsSubmit} className="space-y-8">
        {/* Brand & Identity */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#153957] border-b border-[#D9E8E1] pb-3">
            Brand Identity & Tagline
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">Brand Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Homepage Hero Settings */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#153957] border-b border-[#D9E8E1] pb-3">
            Homepage Hero Section
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Hero Main Headline
            </label>
            <input
              type="text"
              value={settings.heroHeading}
              onChange={(e) => setSettings({ ...settings, heroHeading: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Hero Supporting Subtitle
            </label>
            <textarea
              rows={3}
              value={settings.heroSubtitle}
              onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>
        </div>

        {/* About Us Content */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#153957] border-b border-[#D9E8E1] pb-3">
            About Us Narrative
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Brand Mission Statement
            </label>
            <textarea
              rows={3}
              value={settings.aboutMission}
              onChange={(e) => setSettings({ ...settings, aboutMission: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Botanical Heritage Story
            </label>
            <textarea
              rows={4}
              value={settings.aboutStory}
              onChange={(e) => setSettings({ ...settings, aboutStory: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>
        </div>

        {/* Contact Coordinates */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#153957] border-b border-[#D9E8E1] pb-3">
            Contact Information & Direct WhatsApp
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">
                Sanctuary Email
              </label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">
                Telephone Number
              </label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">
                WhatsApp Hotline
              </label>
              <input
                type="text"
                value={settings.contactWhatsApp}
                onChange={(e) => setSettings({ ...settings, contactWhatsApp: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">
                Physical Address
              </label>
              <input
                type="text"
                value={settings.businessAddress}
                onChange={(e) => setSettings({ ...settings, businessAddress: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">
                Working Hours
              </label>
              <input
                type="text"
                value={settings.businessHours}
                onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer Medical Disclaimer */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#153957] border-b border-[#D9E8E1] pb-3">
            Botanical Regulatory Notice & Disclaimer
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Footer Compliance Text
            </label>
            <textarea
              rows={3}
              value={settings.footerDisclaimer}
              onChange={(e) => setSettings({ ...settings, footerDisclaimer: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>
        </div>

        {/* FAQs Manager */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#D9E8E1] pb-3">
            <h2 className="font-serif text-lg font-bold text-[#153957]">
              Frequently Asked Questions (FAQ)
            </h2>
            <button
              type="button"
              onClick={handleAddFaq}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#F2FBF7] border border-[#D9E8E1] hover:bg-[#B9F0DF]/40 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Question
            </button>
          </div>

          <div className="space-y-4">
            {(settings.faqs || []).map((faq, idx) => (
              <div
                key={faq.id || idx}
                className="p-4 rounded-xl bg-[#F2FBF7]/50 border border-[#D9E8E1] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => handleFaqChange(idx, 'question', e.target.value)}
                    placeholder="Question prompt"
                    className="flex-1 text-xs font-bold px-3 py-1.5 rounded border border-[#D9E8E1] bg-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveFaq(idx)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    title="Remove Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => handleFaqChange(idx, 'answer', e.target.value)}
                  placeholder="Detailed answer"
                  className="w-full text-xs px-3 py-1.5 rounded border border-[#D9E8E1] bg-white outline-none resize-none"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-xl transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Website Settings...' : 'Save Website Settings'}
          </button>
        </div>
      </form>

      {/* Password Change Form */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-5">
        <div className="flex items-center gap-2 border-b border-[#D9E8E1] pb-3 text-[#153957]">
          <Lock className="w-5 h-5 text-[#294C45]" />
          <h2 className="font-serif text-lg font-bold">Update Administrator Password</h2>
        </div>

        {passwordMessage && (
          <div className="p-3 text-xs bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200">
            {passwordMessage}
          </div>
        )}

        {passwordError && (
          <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
            {passwordError}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#153957] mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={passwordSaving}
            className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors shadow-xs disabled:opacity-50"
          >
            {passwordSaving ? 'Updating Password...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
};
