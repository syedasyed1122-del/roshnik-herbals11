import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product, Category } from '../types.ts';
import { ArrowUpRight, Leaf } from 'lucide-react';
import { formatPrice } from '../utils/product-logic.ts';

interface ProductCardProps {
  product: Product;
  category?: Category;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, category }) => {
  const [imgError, setImgError] = useState(false);

  const availabilityLabels = {
    in_stock: 'Available in Stock',
    low_stock: 'Limited Harvest Left',
    out_of_stock: 'Currently Preparing Batch',
    made_to_order: 'Handcrafted on Request',
  };

  return (
    <article className="group flex flex-col bg-white rounded-xl border border-[#D9E8E1] hover:border-[#B9F0DF] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden">
      {/* Product Image Slot */}
      <Link
        to={`/medicines/${product.slug}`}
        className="relative block aspect-[4/3] w-full bg-[#F2FBF7] overflow-hidden"
      >
        {!imgError ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F2FBF7] to-[#B9F0DF]/30 text-[#294C45] p-6 text-center">
            <Leaf className="w-10 h-10 mb-2 opacity-60" />
            <span className="font-serif text-sm font-medium">{product.name}</span>
          </div>
        )}

        {/* Clean top subtle availability indicator */}
        <div className="absolute top-3 right-3">
          <span className="text-[11px] font-medium tracking-wide text-[#153957] bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded shadow-xs border border-[#D9E8E1]">
            {availabilityLabels[product.availability_status] || 'Available'}
          </span>
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex flex-col flex-1 p-5">
        {/* Unboxed Metadata (Zero-pill discipline) */}
        <div className="flex items-center gap-2 text-xs text-[#64746F] mb-1.5 font-medium">
          <span className="uppercase tracking-wider">{category ? category.name : 'Botanical Remedy'}</span>
          <span aria-hidden="true">·</span>
          <span>Single-Origin</span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg font-bold text-[#153957] group-hover:text-[#294C45] transition-colors leading-snug line-clamp-1 mb-2">
          <Link to={`/medicines/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* Short description */}
        <p className="text-xs text-[#64746F] leading-relaxed line-clamp-2 mb-4 flex-1">
          {product.short_description}
        </p>

        {/* Price & Action row */}
        <div className="flex items-center justify-between pt-3 border-t border-[#D9E8E1] mt-auto">
          <div>
            <span className="text-xs text-[#64746F] block">Pricing</span>
            <span className="text-base font-bold text-[#153957] tabular-nums">
              {formatPrice(product.price)}
            </span>
          </div>

          <Link
            to={`/medicines/${product.slug}`}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#B9F0DF] hover:bg-[#153957] hover:text-white rounded-md transition-all whitespace-nowrap"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
