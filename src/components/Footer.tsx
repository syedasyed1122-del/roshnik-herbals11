import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo.tsx';
import { ShieldCheck, Mail, Phone, MapPin, Lock } from 'lucide-react';
import type { SiteSettings } from '../types.ts';

interface FooterProps {
  settings?: SiteSettings | null;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const currentYear = new Date().getFullYear();

  const brandName = settings?.brandName || 'Roshnik Herbals';

const contactEmail =
  settings?.contactEmail || 'samanhasni5@gmail.com';

const contactPhone =
  settings?.contactPhone || '(+92) 345 096-2848';

const address =
  settings?.businessAddress ||
  'Chock #02, Street #7, 200RB Lathianwala, Sub-district, Faisalabad';

  const disclaimer =
    settings?.footerDisclaimer ||
    'The statements on this website are for traditional herbal and educational purposes only. They have not been evaluated by regulatory food and drug administrations and are not intended to diagnose, treat, cure, or prevent any disease. Please consult a qualified healthcare practitioner.';

  return (
    <footer className="bg-[#153957] text-[#D9E8E1] border-t border-[#294C45]">
      {/* Top Botanical Assurance Strip */}
      <div className="border-b border-[#294C45]/80 bg-[#102d45] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#B9F0DF]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B9F0DF]" />
              <span className="font-medium">100% Single-Origin Botanical Sourcing</span>
            </div>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">·</span>
            <div>Zero Artificial Preservatives or Fillers</div>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">·</span>
            <div>Ethically Wildcrafted with Generational Growers</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <Logo variant="dark" size="md" />
            <p className="text-sm text-[#D9E8E1]/80 leading-relaxed font-normal">
              Rooted in centuries of botanical wisdom and dedicated to transparent, verified herbal formulations for holistic wellness.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-[#B9F0DF] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/medicines" className="hover:text-[#B9F0DF] transition-colors">
                  Our Medicines Catalog
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#B9F0DF] transition-colors">
                  About Our Sourcing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#B9F0DF] transition-colors">
                  Contact & Inquiries
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          {/* Contact Details */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Sanctuary & Contact
            </h3>
          
            <ul className="space-y-3 text-sm text-[#D9E8E1]/90">
          
              {/* Business Address */}
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B9F0DF] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
          
              {/* Email */}
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B9F0DF] shrink-0" />
                <a href={`mailto:${contactEmail}`}
                   className="hover:text-[#B9F0DF] transition-colors">
                  {contactEmail}
                </a>
              </li>
          
              {/* Phone */}
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B9F0DF] shrink-0" />
                <a
                  href={`tel:${contactPhone.replace(/[^+0-9]/g, '')}`}
                  className="hover:text-[#B9F0DF] transition-colors"
                >
                  {contactPhone}
                </a>
              </li>
          
            </ul>
          </div>

          {/* Owner & Administration Portal */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Website Management
            </h3>
            <p className="text-xs text-[#D9E8E1]/70 mb-4 leading-relaxed">
              Authorized portal for Roshnik Herbals management to update medicine listings, categories, and customer inquiries.
            </p>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#B9F0DF] rounded-md hover:bg-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              Owner Admin Login
            </Link>
          </div>
        </div>

        {/* Botanical Compliance Disclaimer */}
        <div className="mt-12 pt-8 border-t border-[#294C45] text-xs text-[#D9E8E1]/60 leading-relaxed">
          <p className="italic">
            <span className="font-semibold not-italic text-[#B9F0DF]">Herbal Notice: </span>
            {disclaimer}
          </p>
        </div>

        {/* Copyright */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D9E8E1]/60">
          <p>© {currentYear} {brandName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-white transition-colors">Product Philosophy</Link>
            <span aria-hidden="true">·</span>
            <Link to="/contact" className="hover:text-white transition-colors">Inquiries</Link>
            <span aria-hidden="true">·</span>
            <Link to="/admin" className="hover:text-white transition-colors">Admin Area</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
