import { formatPrice } from '../utils/format';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard.tsx';
import type { Product, Category, SiteSettings } from '../types.ts';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  Droplets,
  BookOpen,
} from 'lucide-react';

interface HomePageProps {
  settings?: SiteSettings | null;
}

export const HomePage: React.FC<HomePageProps> = ({ settings }) => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    Promise.all([
      fetch('/api/products?featured=true').then((res) => res.json()),
      fetch('/api/categories').then((res) => res.json()),
    ])
      .then(([prodData, catData]) => {
        setFeaturedProducts(prodData.products || []);
        setCategories(catData.categories || []);
      })
      .catch((err) => console.error('Error loading home data:', err))
      .finally(() => setLoading(false));
  }, []);

  const heroHeading = settings?.heroHeading || 'Nature’s Wisdom, Your Wellness.';
  const heroSubtitle =
    settings?.heroSubtitle ||
    'Rooted in authentic herbal traditions and meticulous botanical sourcing. Pure, transparent formulations crafted with clinical integrity and deep respect for the earth.';

  const faqs = settings?.faqs || [
    {
      id: 'faq-1',
      question: 'How do you verify the quality and purity of your botanical ingredients?',
      answer:
        'Every harvest batch undergoes rigorous organoleptic inspection, botanical species authentication, and microbiological screening. We source strictly from organic and chemical-free farms.',
    },
    {
      id: 'faq-2',
      question: 'Are Roshnik Herbals medicines safe to take alongside prescription drugs?',
      answer:
        'Certain herbs can interact with medications (e.g., blood thinners, immunosuppressants, thyroid hormones). We strongly advise consulting your primary physician before starting any herbal supplement.',
    },
    {
      id: 'faq-3',
      question: 'How should I store liquid herbal extracts and powders?',
      answer:
        'Store in an upright position in a cool, dry area away from direct sunlight, dampness, and heat. Liquid elixirs do not require refrigeration unless explicitly indicated on the label.',
    },
    {
      id: 'faq-4',
      question: 'Can I purchase these products directly or inquire for custom batches?',
      answer:
        'You can explore our product specifications online and submit an inquiry through our Contact page or WhatsApp button for personalized wellness inquiries and batch orders.',
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#B9F0DF]/25 via-[#F2FBF7] to-white border-b border-[#D9E8E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#294C45]">
                <span>Artisanal Botanical Formulations</span>
                <span aria-hidden="true">·</span>
                <span>Verified Ingredients</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#153957] leading-[1.12] tracking-tight">
                {heroHeading}
              </h1>

              <p className="text-base sm:text-lg text-[#64746F] leading-relaxed max-w-xl">
                {heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/medicines"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white bg-[#153957] rounded-lg hover:bg-[#294C45] transition-all shadow-sm"
                >
                  Explore Our Medicines
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/about"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#153957] bg-white border border-[#D9E8E1] hover:border-[#153957] rounded-lg transition-all"
                >
                  Learn About Us
                </Link>
              </div>

              {/* Trust markers */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#D9E8E1]/80 max-w-lg">
                <div>
                  <div className="text-xl font-bold text-[#153957] tabular-nums font-serif">100%</div>
                  <div className="text-xs text-[#64746F] font-medium mt-0.5">Single-Origin Herbs</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#153957] tabular-nums font-serif">Zero</div>
                  <div className="text-xs text-[#64746F] font-medium mt-0.5">Synthetic Binders</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#153957] tabular-nums font-serif">Full</div>
                  <div className="text-xs text-[#64746F] font-medium mt-0.5">Batch Transparency</div>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Banner */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden border border-[#D9E8E1] shadow-xl bg-white aspect-[4/3] lg:aspect-[5/4]">
                <img
                  src="/src/assets/images/hero_herbal_wellness_1792313567935.jpg"
                  alt="Roshnik Herbals organic ingredients, mortar, and amber glass jars"
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#153957]/80 via-transparent to-transparent flex items-end p-6">
                  <div className="text-white">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#B9F0DF]">
                      The Apothecary Craft
                    </p>
                    <p className="font-serif text-lg font-bold">
                      Pure extracts cold-macerated for optimal botanical potency
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Medicines Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-[#D9E8E1]">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#294C45] mb-1">
              Curated Apothecary
            </div>
            <h2 className="font-serif text-3xl font-bold text-[#153957]">
              Featured Botanical Formulations
            </h2>
          </div>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#153957] hover:text-[#294C45] transition-colors"
          >
            View Complete Catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-xl bg-slate-100 animate-pulse border border-[#D9E8E1]" />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => {
              const cat = categories.find((c) => c.id === product.category_id);
              return <ProductCard key={product.id} product={product} category={cat} />;
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-[#D9E8E1] p-8">
            <p className="text-sm text-[#64746F]">No featured medicines loaded at this time.</p>
          </div>
        )}
      </section>

      {/* Brand Values & Product Philosophy */}
      <section className="bg-white border-y border-[#D9E8E1] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#294C45] block mb-2">
              Our Principles
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#153957]">
              The Roshnik Herbals Philosophy
            </h2>
            <p className="text-sm text-[#64746F] mt-3">
              We uphold the integrity of traditional herbal wisdom with transparent specifications and responsible botanical sourcing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1] space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[#153957] text-[#B9F0DF] flex items-center justify-center">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#153957]">
                Single-Origin Wildcrafting
              </h3>
              <p className="text-xs text-[#64746F] leading-relaxed">
                We partner with generational farming families and native foragers who harvest roots and herbs at peak maturity, honoring regional ecosystems.
              </p>
            </div>

            <div className="p-8 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1] space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[#153957] text-[#B9F0DF] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#153957]">
                Total Ingredient Disclosure
              </h3>
              <p className="text-xs text-[#64746F] leading-relaxed">
                No proprietary mystery blends. Every botanical ingredient, extraction ratio, and excipient is listed openly on our bottles and website.
              </p>
            </div>

            <div className="p-8 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1] space-y-4">
              <div className="w-12 h-12 rounded-lg bg-[#153957] text-[#B9F0DF] flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#153957]">
                Traditional Wisdom, Honest Boundaries
              </h3>
              <p className="text-xs text-[#64746F] leading-relaxed">
                We clearly differentiate centuries of traditional herbal practice from modern clinical medicine. We never promise miracle cures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Roshnik Herbals Section with Visual Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-[#D9E8E1] shadow-lg aspect-[16/10]">
              <img
                src="/src/assets/images/about_botanical_craft_1792313570115.jpg"
                alt="Hands harvesting fresh botanical herbs in greenhouse"
                className="w-full h-full object-cover"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#294C45] block">
              Why Choose Roshnik Herbals?
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#153957] leading-tight">
              Honest Botanical Formulations You Can Rely Upon
            </h2>
            <p className="text-sm text-[#64746F] leading-relaxed">
              In an industry frequently clouded by exaggerated claims and synthetic adulterants, Roshnik Herbals stands for uncompromising botanical truth. Every batch is cataloged with authentic plant taxonomy, verified extraction procedures, and explicit usage advisories.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#B9F0DF] text-[#153957] flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#153957]">Standardized Bioactive Ratios</h4>
                  <p className="text-xs text-[#64746F]">Standardized marker compounds ensure therapeutic consistency from bottle to bottle.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#B9F0DF] text-[#153957] flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#153957]">Physician-Aligned Precautions</h4>
                  <p className="text-xs text-[#64746F]">Every product clearly presents warnings, contraindications, and storage advisories.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#B9F0DF] text-[#153957] flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#153957]">Responsible Usage Instructions</h4>
                  <p className="text-xs text-[#64746F]">Detailed guidance to help you integrate herbs mindfully alongside your lifestyle.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#153957] hover:text-[#294C45] transition-colors"
              >
                Read Our Story & Harvest Standards
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#294C45] block mb-1">
            Questions & Answers
          </span>
          <h2 className="font-serif text-3xl font-bold text-[#153957]">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-[#64746F] mt-2">
            Clear, transparent answers about our herbal formulas, storage, and medical guidelines.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.id || idx}
                className="bg-white rounded-xl border border-[#D9E8E1] overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-serif text-base font-semibold text-[#153957] hover:bg-[#F2FBF7]/50 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#294C45] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-[#64746F] leading-relaxed border-t border-[#D9E8E1]/60 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Direct Inquiry Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#153957] to-[#102d45] rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-md">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#B9F0DF]">
              Personalized Botanical Guidance
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Have questions regarding our herbal formulations?
            </h3>
            <p className="text-xs sm:text-sm text-[#D9E8E1]/80">
              Submit your questions or batch inquiries directly to our wellness team.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#B9F0DF] hover:bg-white rounded-lg transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            Submit an Inquiry
          </Link>
        </div>
      </section>
    </div>
  );
};
