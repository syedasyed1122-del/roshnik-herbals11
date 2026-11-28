import React, { useState, useEffect } from 'react';
import type { Product, Category } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { generateSlug, formatPrice } from '../../utils/product-logic.ts';
import { Upload, Eye, Check, AlertCircle, Sparkles, X, Plus, Trash2 } from 'lucide-react';

interface MedicineFormModalProps {
  product?: Product | null;
  categories: Category[];
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const MedicineFormModal: React.FC<MedicineFormModalProps> = ({
  product,
  categories,
  isOpen,
  onClose,
  onSaved,
}) => {
  const { token } = useAuth();
  const isEditing = Boolean(product);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    short_description: '',
    full_description: '',
    image_url: '',
    gallery_images: [] as string[],
    category_id: '',
    ingredients: '',
    intended_use: '',
    directions: '',
    warnings: '',
    storage_instructions: '',
    price: '' as string | number,
    availability_status: 'in_stock' as 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order',
    is_featured: false,
    status: 'published' as 'published' | 'draft',
    seo_title: '',
    seo_description: '',
  });

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        slug: product.slug,
        short_description: product.short_description || '',
        full_description: product.full_description || '',
        image_url: product.image_url || '',
        gallery_images: product.gallery_images || [],
        category_id: product.category_id || categories[0]?.id || '',
        ingredients: product.ingredients || '',
        intended_use: product.intended_use || '',
        directions: product.directions || '',
        warnings: product.warnings || '',
        storage_instructions: product.storage_instructions || '',
        price: product.price !== null && product.price !== undefined ? product.price : '',
        availability_status: product.availability_status || 'in_stock',
        is_featured: product.is_featured,
        status: product.status,
        seo_title: product.seo_title || '',
        seo_description: product.seo_description || '',
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        short_description: '',
        full_description: '',
        image_url: '/src/assets/images/hero_herbal_wellness_1792313567935.jpg',
        gallery_images: [],
        category_id: categories[0]?.id || '',
        ingredients: '',
        intended_use: '',
        directions: '',
        warnings: '',
        storage_instructions: 'Store in a cool, dry place away from direct sunlight.',
        price: '',
        availability_status: 'in_stock',
        is_featured: false,
        status: 'published',
        seo_title: '',
        seo_description: '',
      });
    }
    setError(null);
    setIsPreviewMode(false);
  }, [product, categories, isOpen]);

  if (!isOpen) return null;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name: val,
      // Auto-update slug if not explicitly modified
      slug: !product ? generateSlug(val) : prev.slug,
      seo_title: !prev.seo_title || !product ? `${val} — Roshnik Herbals` : prev.seo_title,
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    const body = new FormData();
    body.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload image');

      setFormData((prev) => ({
        ...prev,
        image_url: data.url,
      }));
    } catch (err: any) {
      setError(err.message || 'Error uploading image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Medicine Name is required.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const url = isEditing ? `/api/admin/products/${product!.id}` : '/api/admin/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save medicine');

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl border border-[#D9E8E1] max-w-4xl w-full my-8 max-h-[90vh] flex flex-col shadow-2xl relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#D9E8E1] shrink-0">
          <div>
            <span className="text-xs font-semibold text-[#294C45] uppercase tracking-wider">
              {isEditing ? 'Modify Existing Formulation' : 'Create New Formulation'}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#153957]">
              {isEditing ? `Editing: ${product!.name}` : 'New Herbal Medicine'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors border ${
                isPreviewMode
                  ? 'bg-[#153957] text-white border-[#153957]'
                  : 'bg-white text-[#153957] border-[#D9E8E1] hover:bg-[#F2FBF7]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {isPreviewMode ? 'Return to Edit' : 'Live Preview'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#64746F] hover:text-[#153957] hover:bg-slate-100 rounded-lg text-sm font-bold flex items-center justify-center transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {isPreviewMode ? (
            /* Live Preview Screen */
            <div className="bg-[#F2FBF7] p-6 rounded-xl border border-[#D9E8E1] space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#294C45] uppercase tracking-wider">
                  Storefront Preview
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded font-semibold uppercase ${
                    formData.status === 'published'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {formData.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start bg-white p-6 rounded-xl border border-[#D9E8E1]">
                <div className="md:col-span-5 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 border border-[#D9E8E1]">
                  <img
                    src={formData.image_url || '/src/assets/images/hero_herbal_wellness_1792313567935.jpg'}
                    alt={formData.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-7 space-y-3">
                  <div className="text-xs text-[#64746F] uppercase font-semibold">
                    {categories.find((c) => c.id === formData.category_id)?.name || 'Category'}
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#153957]">
                    {formData.name || 'Untitled Medicine'}
                  </h3>
                  <p className="text-xs text-[#64746F] leading-relaxed">
                    {formData.short_description || 'No short description provided.'}
                  </p>
                  <div className="text-lg font-bold text-[#153957] font-serif">
                    {formatPrice(formData.price ? Number(formData.price) : null)}
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-[#D9E8E1] space-y-4 text-xs">
                <div>
                  <h4 className="font-bold text-[#153957] uppercase text-[11px] mb-1">Ingredients:</h4>
                  <p className="text-[#64746F]">{formData.ingredients || 'None specified.'}</p>
                </div>
                <div>
                  <h4 className="font-bold text-[#153957] uppercase text-[11px] mb-1">Intended Purpose:</h4>
                  <p className="text-[#64746F]">{formData.intended_use || 'None specified.'}</p>
                </div>
                <div>
                  <h4 className="font-bold text-[#153957] uppercase text-[11px] mb-1">Warnings:</h4>
                  <p className="text-amber-800">{formData.warnings || 'Standard herbal disclaimer applies.'}</p>
                </div>
              </div>
            </div>
          ) : (
            /* Full Form */
            <form id="medicineForm" onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Medicine Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleNameChange}
                    placeholder="e.g. Ashwagandha Restorative Elixir"
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="ashwagandha-restorative-elixir"
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none font-mono"
                  />
                </div>
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Publication Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as 'published' | 'draft' })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none bg-white"
                  >
                    <option value="published">Published (Visible on Website)</option>
                    <option value="draft">Draft (Saved in Dashboard Only)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Availability / Stock
                  </label>
                  <select
                    value={formData.availability_status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        availability_status: e.target.value as any,
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none bg-white"
                  >
                    <option value="in_stock">Available in Stock</option>
                    <option value="low_stock">Limited Harvest</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Price & Featured */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Price (Rs. PKR, optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. 2500 (leave empty for consultation)"
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>

                <div className="pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                      className="w-4 h-4 text-[#153957] rounded border-[#D9E8E1] focus:ring-[#153957]"
                    />
                    <span className="text-xs font-semibold text-[#153957]">
                      Feature on Homepage Showcase
                    </span>
                  </label>
                </div>
              </div>

              {/* Image Upload & Management */}
              <div className="p-4 rounded-xl bg-[#F2FBF7] border border-[#D9E8E1] space-y-3">
                <label className="block text-xs font-semibold text-[#153957]">
                  Product Image
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-[#D9E8E1] shrink-0">
                    <img
                      src={formData.image_url || '/src/assets/images/hero_herbal_wellness_1792313567935.jpg'}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-white border border-[#D9E8E1] hover:bg-slate-50 rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImage ? 'Uploading File...' : 'Upload Image File'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      <span className="text-[11px] text-[#64746F]">or paste asset path:</span>
                    </div>
                    <input
                      type="text"
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="/uploads/my-photo.jpg or /src/assets/images/..."
                      className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <label className="block text-xs font-semibold text-[#153957] mb-1">
                  Short Description (Catalog summary) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  placeholder="One or two concise sentences highlighting botanical origin and benefits."
                  className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153957] mb-1">
                  Full Description & Traditional Background
                </label>
                <textarea
                  rows={4}
                  value={formData.full_description}
                  onChange={(e) => setFormData({ ...formData, full_description: e.target.value })}
                  placeholder="Detailed narrative describing harvest location, extraction process, and traditional lineage."
                  className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                />
              </div>

              {/* Botanical Specifications Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Ingredients (Scientific Binomial & Ratios)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.ingredients}
                    onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                    placeholder="e.g. Withania somnifera (500mg), Holy Basil (200mg)..."
                    className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Intended Use & Purpose
                  </label>
                  <textarea
                    rows={3}
                    value={formData.intended_use}
                    onChange={(e) => setFormData({ ...formData, intended_use: e.target.value })}
                    placeholder="Traditionally consumed to nourish vitality..."
                    className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Directions for Use
                  </label>
                  <textarea
                    rows={2}
                    value={formData.directions}
                    onChange={(e) => setFormData({ ...formData, directions: e.target.value })}
                    placeholder="Take 15 drops diluted in warm water twice daily..."
                    className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Warnings & Precautions
                  </label>
                  <textarea
                    rows={2}
                    value={formData.warnings}
                    onChange={(e) => setFormData({ ...formData, warnings: e.target.value })}
                    placeholder="Consult physician if pregnant, nursing, or on medications..."
                    className="w-full text-xs px-3.5 py-2 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153957] mb-1">
                  Storage Instructions
                </label>
                <input
                  type="text"
                  value={formData.storage_instructions}
                  onChange={(e) => setFormData({ ...formData, storage_instructions: e.target.value })}
                  placeholder="Store in a cool, dry place away from direct sunlight."
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                />
              </div>

              {/* SEO Fields */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">
                  SEO & Social Sharing Metadata
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#64746F] mb-1">
                      SEO Title
                    </label>
                    <input
                      type="text"
                      value={formData.seo_title}
                      onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                      className="w-full text-xs px-3 py-1.5 rounded border border-[#D9E8E1] bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#64746F] mb-1">
                      SEO Meta Description
                    </label>
                    <input
                      type="text"
                      value={formData.seo_description}
                      onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                      className="w-full text-xs px-3 py-1.5 rounded border border-[#D9E8E1] bg-white outline-none"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-6 border-t border-[#D9E8E1] shrink-0 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#64746F] hover:text-[#153957]"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-white border border-[#D9E8E1] hover:bg-slate-100 rounded-lg"
            >
              {isPreviewMode ? 'Back to Editor' : 'Preview Listing'}
            </button>
            <button
              type="submit"
              form="medicineForm"
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors shadow-xs disabled:opacity-50"
            >
              {submitting ? 'Saving Changes...' : isEditing ? 'Save Changes' : 'Publish Medicine'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
