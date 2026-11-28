import { formatPrice } from '../utils/format';
import React, { useState, useEffect } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import type { Product, Category } from '../types.ts';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';

export const MedicinesPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination / Load more
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch((err) => console.error(err));
  }, []);

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (search.trim()) params.set('search', search.trim());
    if (sortBy) params.set('sort', sortBy);

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSortBy('newest');
    setVisibleCount(6);
  };

  const visibleProducts = products.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Header */}
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#294C45]">
          <span>Herbal Medicines & Wellness Catalog</span>
          <span aria-hidden="true">·</span>
          <span>Database-Backed</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#153957]">
          Our Herbal Medicines
        </h1>
        <p className="text-sm sm:text-base text-[#64746F] leading-relaxed">
          Explore our collection of traditional botanical extracts, standardized herbal capsules, and restorative infusions. Every product lists active ingredients, intended uses, and safety instructions.
        </p>
      </div>

      {/* Filter and Search Bar Controls */}
      <div className="bg-white p-6 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="md:col-span-8 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64746F]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by medicine name, ingredient, or purpose..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#D9E8E1] focus:outline-none focus:ring-2 focus:ring-[#153957] bg-[#F2FBF7]/30"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Sort Dropdown */}
          <div className="md:col-span-4 flex items-center justify-end gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#64746F] shrink-0" />
            <label htmlFor="sortSelect" className="text-xs text-[#64746F] font-medium shrink-0">
              Sort by:
            </label>
            <select
              id="sortSelect"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs py-2 px-3 rounded-lg border border-[#D9E8E1] bg-white text-[#153957] focus:outline-none focus:ring-2 focus:ring-[#153957]"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="name-asc">Name (A – Z)</option>
              <option value="name-desc">Name (Z – A)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs (Interactive Segmented Buttons) */}
        <div className="pt-2 border-t border-[#D9E8E1]">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#153957] text-white shadow-xs'
                  : 'bg-[#F2FBF7] text-[#64746F] hover:text-[#153957] hover:bg-[#B9F0DF]/40'
              }`}
            >
              All Formulations ({products.length})
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#153957] text-white shadow-xs'
                      : 'bg-[#F2FBF7] text-[#64746F] hover:text-[#153957] hover:bg-[#B9F0DF]/40'
                  }`}
                >
                  {cat.name} {cat.productCount !== undefined ? `(${cat.productCount})` : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-xl bg-slate-100 animate-pulse border border-[#D9E8E1]" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleProducts.map((product) => {
                const cat = categories.find((c) => c.id === product.category_id);
                return <ProductCard key={product.id} product={product} category={cat} />;
              })}
            </div>

            {/* Load More Button */}
            {visibleCount < products.length && (
              <div className="text-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-white border border-[#D9E8E1] hover:border-[#153957] rounded-lg transition-colors"
                >
                  Load More Medicines ({products.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-2xl border border-[#D9E8E1] p-8 max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F2FBF7] text-[#64746F] flex items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#153957]">
              No Herbal Medicines Found
            </h3>
            <p className="text-xs text-[#64746F] leading-relaxed">
              We couldn’t find any medicines matching your search criteria. Try using different keywords or resetting your category filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
