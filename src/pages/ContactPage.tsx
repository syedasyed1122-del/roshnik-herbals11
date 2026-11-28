import React, { useState } from 'react';
import type { SiteSettings } from '../types.ts';
import { Mail, Phone, MapPin, Clock, MessageSquare, CheckCircle2, Send, ExternalLink } from 'lucide-react';
import { validateInquiry } from '../utils/product-logic.ts';

interface ContactPageProps {
  settings?: SiteSettings | null;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    honeypot: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const contactEmail =
  settings?.contactEmail || 'samanhasni5@gmail.com';

  const contactPhone =
    settings?.contactPhone || '(+92) 345 096-2848';
  
  const contactWhatsApp =
    settings?.contactWhatsApp || '(+92) 345 096-2848';
  
  const address =
    settings?.businessAddress ||
    'Chock #02, Street #7, 200RB Lathianwala, Sub-district, Faisalabad';
  
  const businessHours =
    settings?.businessHours || 'Monday – Friday: 9:00 AM – 6:00 PM EST';
  
  const cleanWhatsAppNumber =
  contactWhatsApp.replace(/[^0-9]/g, '');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateInquiry(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit inquiry');

      setSuccess(true);
      setFormData({ name: '', email: '', phone: '', message: '', honeypot: '' });
    } catch (err: any) {
      setServerError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Page Header */}
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#294C45]">
          <span>Botanical Guidance & Inquiries</span>
          <span aria-hidden="true">·</span>
          <span>Direct Sanctuary Access</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#153957]">
          Connect With Us
        </h1>
        <p className="text-sm sm:text-base text-[#64746F] leading-relaxed">
          Whether you have questions about specific herbal interactions, batch availability, or bespoke orders, our certified botanical specialists are here to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-10 rounded-2xl border border-[#D9E8E1] shadow-xs">
          <div className="border-b border-[#D9E8E1] pb-4 mb-6">
            <h2 className="font-serif text-2xl font-bold text-[#153957]">Send an Inquiry</h2>
            <p className="text-xs text-[#64746F] mt-1">
              All messages are securely logged and reviewed by our herbal team.
            </p>
          </div>

          {success ? (
            <div className="p-8 text-center space-y-4 bg-[#F2FBF7] rounded-xl border border-[#B9F0DF]">
              <CheckCircle2 className="w-12 h-12 text-[#294C45] mx-auto" />
              <h3 className="font-serif text-2xl font-bold text-[#153957]">
                Thank You for Reaching Out
              </h3>
              <p className="text-sm text-[#64746F] max-w-md mx-auto">
                Your message has been safely recorded in our inquiry registry. We will review your questions and respond to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="mt-4 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Spam Honeypot */}
              <input
                type="text"
                name="honeypot"
                value={formData.honeypot}
                onChange={handleChange}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              {serverError && (
                <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
                  {serverError}
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-[#153957] mb-1">
                  Full Name *
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Dr. Ayesha Khan"
                  className={`w-full text-xs px-3.5 py-2.5 rounded-lg border ${
                    errors.name ? 'border-red-400 bg-red-50/20' : 'border-[#D9E8E1]'
                  } focus:ring-2 focus:ring-[#153957] outline-none`}
                />
                {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-[#153957] mb-1">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="ayesha@example.com"
                    className={`w-full text-xs px-3.5 py-2.5 rounded-lg border ${
                      errors.email ? 'border-red-400 bg-red-50/20' : 'border-[#D9E8E1]'
                    } focus:ring-2 focus:ring-[#153957] outline-none`}
                  />
                  {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-[#153957] mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-semibold text-[#153957] mb-1">
                  Your Message or Botanical Inquiry *
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Describe your questions regarding ingredients, batch testing, or wellness guidance..."
                  className={`w-full text-xs px-3.5 py-2.5 rounded-lg border ${
                    errors.message ? 'border-red-400 bg-red-50/20' : 'border-[#D9E8E1]'
                  } focus:ring-2 focus:ring-[#153957] outline-none resize-none`}
                />
                {errors.message && (
                  <p className="text-[11px] text-red-600 mt-1">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors shadow-sm disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Contact Details & Direct WhatsApp */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-6">
            <h3 className="font-serif text-xl font-bold text-[#153957]">
              Sanctuary Information
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F2FBF7] text-[#294C45] flex items-center justify-center shrink-0 border border-[#D9E8E1]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#153957]">Physical Address</h4>
                  <p className="text-[#64746F] mt-0.5">{address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F2FBF7] text-[#294C45] flex items-center justify-center shrink-0 border border-[#D9E8E1]">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#153957]">Electronic Correspondence</h4>
                  <a href={`mailto:${contactEmail}`} className="text-[#294C45] hover:underline mt-0.5 block">
                    {contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F2FBF7] text-[#294C45] flex items-center justify-center shrink-0 border border-[#D9E8E1]">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#153957]">Telephone</h4>
                  <a href={`tel:${contactPhone.replace(/[^+0-9]/g, '')}`}>
                      {contactPhone}
                 </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F2FBF7] text-[#294C45] flex items-center justify-center shrink-0 border border-[#D9E8E1]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#153957]">Consultation Hours</h4>
                  <p className="text-[#64746F] mt-0.5">{businessHours}</p>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp link */}
            {cleanWhatsAppNumber && (
              <div className="pt-4 border-t border-[#D9E8E1]">
                <a
                  href={`https://wa.me/${cleanWhatsAppNumber}?text=${encodeURIComponent(
                    'Hello Roshnik Herbals, I would like to inquire about your herbal medicines.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#B9F0DF] hover:bg-[#9fe7d1] rounded-lg transition-colors shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  Direct WhatsApp Inquiry
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </div>
            )}
          </div>

          {/* Herbal Disclaimer Box */}
          <div className="p-5 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1] text-xs text-[#64746F] leading-relaxed">
            <span className="font-semibold text-[#153957] block mb-1">Notice to Inquirers:</span>
            Inquiries regarding personal medical conditions will receive general herbal education and ingredient descriptions. For diagnosis, emergency conditions, or prescription drug interaction guidance, please consult your personal medical physician.
          </div>
        </div>
      </div>
    </div>
  );
};
