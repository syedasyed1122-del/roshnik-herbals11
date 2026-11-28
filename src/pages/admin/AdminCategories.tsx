import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import type { Category } from '../../types.ts';
import { generateSlug } from '../../utils/product-logic.ts';
import { Plus, Edit2, Trash2, FolderTree, AlertCircle, CheckCircle2 } from 'lucide-react';

export const AdminCategories: React.FC = () => {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete state
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadCategories = () => {
    setLoading(true);
    fetch('/api/admin/categories', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, [token]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!editingCategory) {
      setSlug(generateSlug(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setModalError('Category name is required.');
      return;
    }

    setSubmitting(true);
    setModalError(null);

    const url = editingCategory
      ? `/api/admin/categories/${editingCategory.id}`
      : '/api/admin/categories';
    const method = editingCategory ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, slug, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save category');

      setSuccessMsg(
        editingCategory ? `Category "${name}" updated.` : `Category "${name}" created.`
      );
      setTimeout(() => setSuccessMsg(null), 3000);
      setIsModalOpen(false);
      loadCategories();
    } catch (err: any) {
      setModalError(err.message || 'Error saving category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    setDeleteError(null);
    if ((cat.productCount ?? 0) > 0) {
      setDeleteError(
        `Cannot remove "${cat.name}": There are ${cat.productCount} medicines currently assigned to it. Please reassign or delete those medicines first.`
      );
      return;
    }

    if (!confirm(`Are you sure you want to remove the category "${cat.name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete category');

      setSuccessMsg(`Category "${cat.name}" removed.`);
      setTimeout(() => setSuccessMsg(null), 3000);
      loadCategories();
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to remove category.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#153957]">
            Category Management
          </h1>
          <p className="text-xs text-[#64746F] mt-1">
            Organize medicines into therapeutic categories and manage public taxonomy.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add New Category
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {deleteError && (
        <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      {/* Categories Grid */}
      <div className="bg-white rounded-2xl border border-[#D9E8E1] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#64746F]">Loading categories...</div>
        ) : categories.length > 0 ? (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2FBF7] text-[#153957] font-semibold border-b border-[#D9E8E1] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Category Name</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Assigned Medicines</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E8E1]/60">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F2FBF7]/30 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#153957]">
                    <div className="flex items-center gap-2">
                      <FolderTree className="w-4 h-4 text-[#294C45]" />
                      <span>{cat.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#64746F]">{cat.slug}</td>
                  <td className="py-3.5 px-4 text-[#64746F] max-w-sm truncate">
                    {cat.description || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-[#153957] tabular-nums">
                      {cat.productCount ?? 0}
                    </span>{' '}
                    <span className="text-[#64746F] text-[11px]">
                      ({cat.publishedCount ?? 0} published)
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 text-[#153957] hover:bg-[#F2FBF7] rounded-lg transition-colors"
                        title="Edit Category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-xs text-[#64746F]">No categories registered.</div>
        )}
      </div>

      {/* Category Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#D9E8E1] max-w-md w-full p-6 space-y-4 shadow-xl relative">
            <div className="flex items-center justify-between border-b border-[#D9E8E1] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#153957]">
                {editingCategory ? 'Edit Category' : 'Create New Category'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#64746F] hover:text-[#153957] font-bold"
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#153957] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={handleNameChange}
                  placeholder="e.g. Digestive Health & Metabolism"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153957] mb-1">
                  Category Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="digestive-health"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153957] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of herbal formulations in this category..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#D9E8E1]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#64746F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
