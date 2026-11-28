import React from 'react';
import { Link } from 'react-router-dom';
import type { SiteSettings } from '../types.ts';
import { Leaf, Award, HeartHandshake, ShieldCheck, ArrowRight } from 'lucide-react';

interface AboutPageProps {
  settings?: SiteSettings | null;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings }) => {
  const brandName = settings?.brandName || 'Roshnik Herbals';
  const mission =
    settings?.aboutMission ||
    'To restore trust and transparency in traditional herbal medicines by providing meticulously tested, single-origin botanical formulations with full disclosure of ingredients and intended purpose.';
  const story =
    settings?.aboutStory ||
    'Roshnik Herbals was founded on the conviction that nature offers profound nourishment when approached with reverence, scientific discipline, and uncompromising purity. Working alongside generational organic growers, we hand-select potent medicinal plants at their peak vitality.';
  const values = settings?.aboutValues || [
    'Ethical Wildcrafting & Organic Sourcing',
    'Zero Hidden Fillers or Artificial Preservatives',
    'Clinical Transparency & Clear Herbal Disclaimers',
    'Respect for Traditional Botanical Lineage',
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Editorial Header */}
      <section className="bg-gradient-to-b from-[#B9F0DF]/20 via-[#F2FBF7] to-white border-b border-[#D9E8E1] py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#294C45]">
            Our Heritage & Philosophy
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#153957] leading-tight">
            About {brandName}
          </h1>
          <p className="text-base sm:text-lg text-[#64746F] leading-relaxed max-w-2xl mx-auto">
            Harmonizing ancestral botanical wisdom with meticulous modern extraction and total ingredient transparency.
          </p>
        </div>
      </section>

      {/* Story & Image Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#294C45] block">
              The Botanical Genesis
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#153957] leading-tight">
              Rooted in Nature’s Authentic Intelligence
            </h2>
            <div className="text-sm text-[#64746F] leading-relaxed space-y-4">
              <p>{story}</p>
              <p>
                Too often, commercial wellness supplements are masked with artificial fillers, microcrystalline cellulose, and unsubstantiated claims. At Roshnik Herbals, we reject shortcut chemistry. We believe true herbal healing begins in clean living soil, nurtured by pure rainfall, and harvested with intentional care.
              </p>
              <p>
                Every leaf, root rhizome, and bark in our apothecary is identified by its precise scientific binomial taxonomy and tracked through documented batch chains.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#D9E8E1] shadow-lg aspect-[16/11]">
              <img
                src="/src/assets/images/about_botanical_craft_1792313570115.jpg"
                alt="Herbal harvest greenhouse"
                className="w-full h-full object-cover"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Callout Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 sm:p-10 rounded-2xl bg-white border border-[#D9E8E1] shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#F2FBF7] text-[#294C45] flex items-center justify-center border border-[#D9E8E1]">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#153957]">Our Mission</h3>
            <p className="text-sm text-[#64746F] leading-relaxed">
              {mission}
            </p>
          </div>

          <div className="p-8 sm:p-10 rounded-2xl bg-white border border-[#D9E8E1] shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#F2FBF7] text-[#294C45] flex items-center justify-center border border-[#D9E8E1]">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#153957]">Our Ethical Vision</h3>
            <p className="text-sm text-[#64746F] leading-relaxed">
              We envision a world where herbal medicine is held to the highest standards of integrity: where consumers receive honest education, responsible dosage advice, and genuine botanical potency without false marketing.
            </p>
          </div>
        </div>
      </section>

      {/* Core Brand Values */}
      <section className="bg-white border-y border-[#D9E8E1] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#294C45]">
              Guiding Standard
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#153957]">
              Our Core Pillars
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val, i) => (
              <div
                key={i}
                className="p-6 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1] space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#153957] text-[#B9F0DF] flex items-center justify-center">
                  <Leaf className="w-5 h-5" />
                </div>
                <h4 className="font-serif text-lg font-bold text-[#153957]">{val}</h4>
                <p className="text-xs text-[#64746F] leading-relaxed">
                  Strict adherence in every formulation, batch inspection, and customer relationship.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#153957] rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Experience Nature’s Wisdom Today
            </h3>
            <p className="text-xs sm:text-sm text-[#D9E8E1]/80 max-w-lg">
              Explore our laboratory-verified formulations and discover how traditional botanical extracts support daily vitality.
            </p>
          </div>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#B9F0DF] hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Explore Catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
