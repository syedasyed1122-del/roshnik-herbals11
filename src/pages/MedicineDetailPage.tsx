import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard.tsx';
import type { Product, Category } from '../types.ts';
import { formatPrice } from '../utils/product-logic.ts';
import {
  ShieldAlert,
  Leaf,
  Info,
  Calendar,
  Compass,
  ArrowLeft,
  Mail,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

export const MedicineDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Gallery state
  const [selectedImage, setSelectedImage] = useState<string>('');

  // Inquiry modal state
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);

    fetch(`/api/products/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Medicine not found');
        return res.json();
      })
      .then((data) => {
        setProduct(data.product);
        setCategory(data.category);
        setRelated(data.related || []);
        setSelectedImage(data.product.image_url);
        setInquiryMessage(
          `Hello, I would like to inquire about "${data.product.name}" regarding batch availability and herbal guidance.`
        );
      })
      .catch((err) => {
        console.error(err);
        setError('Herbal medicine formulation could not be loaded.');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySubmitting(true);
    setInquiryError(null);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inquiryName,
          email: inquiryEmail,
          phone: inquiryPhone,
          message: inquiryMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit inquiry');

      setInquirySuccess(true);
      setTimeout(() => {
        setInquiryModalOpen(false);
        setInquirySuccess(false);
      }, 3000);
    } catch (err: any) {
      setInquiryError(err.message || 'An error occurred. Please try again.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="animate-pulse space-y-8">
          <div className="h-6 w-48 bg-slate-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 h-96 bg-slate-200 rounded-xl" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-10 w-3/4 bg-slate-200 rounded" />
              <div className="h-24 bg-slate-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#153957]">Herbal Formulation Not Found</h2>
        <p className="text-sm text-[#64746F]">
          The medicine you are searching for might be in draft formulation or has been archived.
        </p>
        <Link
          to="/medicines"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Medicines Catalog
        </Link>
      </div>
    );
  }

  const galleryList = [product.image_url, ...(product.gallery_images || [])];

  const availabilityLabels = {
    in_stock: 'Available in Stock',
    low_stock: 'Limited Harvest Left',
    out_of_stock: 'Currently Preparing Batch',
    made_to_order: 'Handcrafted on Request',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-[#64746F]">
        <Link to="/" className="hover:text-[#153957]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/medicines" className="hover:text-[#153957]">Medicines</Link>
        <span aria-hidden="true">/</span>
        {category && (
          <>
            <span>{category.name}</span>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span className="text-[#153957] font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#D9E8E1] bg-[#F2FBF7] shadow-sm">
            <img
              src={selectedImage || product.image_url}
              alt={product.name}
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Thumbnails */}
          {galleryList.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {galleryList.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === img
                      ? 'border-[#153957] ring-2 ring-[#B9F0DF]'
                      : 'border-[#D9E8E1] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Purchasing & Botanical Overview */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            {/* Unboxed Metadata */}
            <div className="flex items-center gap-2 text-xs font-semibold text-[#294C45] uppercase tracking-wider mb-2">
              <span>{category?.name || 'Herbal Remedy'}</span>
              <span aria-hidden="true">·</span>
              <span>Single-Origin Sourced</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#153957] leading-tight">
              {product.name}
            </h1>

            <p className="text-sm text-[#64746F] mt-3 leading-relaxed">
              {product.short_description}
            </p>
          </div>

          {/* Price & Availability Strip */}
          <div className="p-4 rounded-xl bg-white border border-[#D9E8E1] flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-[#64746F] block">Pricing</span>
              <span className="text-2xl font-bold text-[#153957] tabular-nums font-serif">
                {formatPrice(product.price)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#64746F] block">Status</span>
              <span className="text-xs font-semibold text-[#294C45] bg-[#B9F0DF]/40 px-2.5 py-1 rounded">
                {availabilityLabels[product.availability_status]}
              </span>
            </div>
          </div>

          {/* Inquiry / Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setInquiryModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-xl transition-all shadow-sm"
            >
              <Mail className="w-4 h-4" />
              Inquire About This Medicine
            </button>
            <p className="text-[11px] text-[#64746F] text-center mt-2">
              Personalized guidance & batch dispatch inquiries answered within 24 hours.
            </p>
          </div>

          {/* Full Detailed Description */}
          <div className="pt-4 border-t border-[#D9E8E1] space-y-2">
            <h3 className="font-serif text-lg font-bold text-[#153957]">Formulation Overview</h3>
            <div className="text-xs text-[#64746F] leading-relaxed whitespace-pre-line">
              {product.full_description}
            </div>
          </div>
        </div>
      </div>

      {/* Structured Botanical Specifications (Tabs/Grids) */}
      <div className="bg-white rounded-2xl border border-[#D9E8E1] p-6 sm:p-10 shadow-xs space-y-8">
        <div className="border-b border-[#D9E8E1] pb-4">
          <h2 className="font-serif text-2xl font-bold text-[#153957]">
            Botanical Specifications & Responsible Guidance
          </h2>
          <p className="text-xs text-[#64746F] mt-1">
            Complete ingredient transparency and verified herbal parameters for informed health choices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Ingredients */}
          <div className="space-y-3 p-5 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153957]">
              <Leaf className="w-4 h-4 text-[#294C45]" />
              <span>Full Botanical Ingredients</span>
            </div>
            <p className="text-xs text-[#64746F] leading-relaxed whitespace-pre-line">
              {product.ingredients || '100% pure herbal formulation with no artificial preservatives.'}
            </p>
          </div>

          {/* Intended Use */}
          <div className="space-y-3 p-5 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153957]">
              <Compass className="w-4 h-4 text-[#294C45]" />
              <span>Intended Purpose & Traditional Use</span>
            </div>
            <p className="text-xs text-[#64746F] leading-relaxed whitespace-pre-line">
              {product.intended_use || 'Traditionally consumed to support physiological vitality.'}
            </p>
          </div>

          {/* Directions for Use */}
          <div className="space-y-3 p-5 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153957]">
              <Clock className="w-4 h-4 text-[#294C45]" />
              <span>Suggested Directions for Use</span>
            </div>
            <p className="text-xs text-[#64746F] leading-relaxed whitespace-pre-line">
              {product.directions || 'Consult a qualified herbalist or follow the package instructions.'}
            </p>
          </div>

          {/* Storage Instructions */}
          <div className="space-y-3 p-5 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153957]">
              <Info className="w-4 h-4 text-[#294C45]" />
              <span>Storage & Preservation</span>
            </div>
            <p className="text-xs text-[#64746F] leading-relaxed whitespace-pre-line">
              {product.storage_instructions || 'Keep in a cool, dry place away from direct sunlight.'}
            </p>
          </div>
        </div>

        {/* Warnings and Precautions (Highlighted Box) */}
        <div className="p-6 rounded-xl bg-[#FFF9F5] border border-[#FADCCB] text-[#93370D] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Precautions & Healthcare Consultation</span>
          </div>
          <p className="text-xs leading-relaxed">
            {product.warnings ||
              'Consult a qualified physician or healthcare provider prior to using herbal supplements, particularly if you are pregnant, nursing, taking medications, or have an existing health condition.'}
          </p>
          <p className="text-[11px] text-[#93370D]/80 italic pt-1">
            Traditional herbal knowledge is educational and should not replace personalized medical advice or prescribed clinical care.
          </p>
        </div>
      </div>

      {/* Related Products from same category */}
      {related.length > 0 && (
        <div className="space-y-6 pt-6">
          <div className="border-b border-[#D9E8E1] pb-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#294C45]">
              Related Formulations
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#153957]">
              More in {category?.name || 'This Category'}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {related.map((rel) => (
              <ProductCard key={rel.id} product={rel} category={category || undefined} />
            ))}
          </div>
        </div>
      )}

      {/* Inquiry Modal */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#D9E8E1] max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#D9E8E1] pb-4">
              <div>
                <span className="text-xs font-semibold text-[#294C45] uppercase tracking-wider">
                  Medicine Inquiry
                </span>
                <h3 className="font-serif text-xl font-bold text-[#153957]">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInquiryModalOpen(false)}
                className="text-[#64746F] hover:text-[#153957] text-lg font-bold p-1"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {inquirySuccess ? (
              <div className="p-6 text-center space-y-3 bg-[#F2FBF7] rounded-xl border border-[#B9F0DF]">
                <CheckCircle2 className="w-10 h-10 text-[#294C45] mx-auto" />
                <h4 className="font-serif text-lg font-bold text-[#153957]">Inquiry Dispatched</h4>
                <p className="text-xs text-[#64746F]">
                  Thank you! Our herbal apothecary team has received your inquiry for {product.name} and will get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                {inquiryError && (
                  <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
                    {inquiryError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="e.g. Dr. Sophia Martinez"
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#153957] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={inquiryEmail}
                      onChange={(e) => setInquiryEmail(e.target.value)}
                      placeholder="sophia@example.com"
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#153957] mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Your Inquiry or Batch Requirement *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D9E8E1]">
                  <button
                    type="button"
                    onClick={() => setInquiryModalOpen(false)}
                    className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#64746F] hover:text-[#153957]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={inquirySubmitting}
                    className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors disabled:opacity-50"
                  >
                    {inquirySubmitting ? 'Sending...' : 'Submit Inquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
