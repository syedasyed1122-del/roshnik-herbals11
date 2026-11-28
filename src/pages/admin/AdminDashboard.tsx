import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  Pill,
  FileEdit,
  FolderTree,
  Mail,
  ArrowRight,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import type { Product, Inquiry } from '../../types.ts';

interface StatsResponse {
  totalPublished: number;
  totalDrafts: number;
  totalCategories: number;
  totalInquiries: number;
  newInquiries: number;
  recentInquiries: Inquiry[];
  recentProducts: Product[];
}

export const AdminDashboard: React.FC = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load stats');
        return res.json();
      })
      .then((data) => setStats(data))
      .catch((err) => {
        console.error(err);
        setError('Could not load administrative statistics.');
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl border border-red-200 text-xs">
        {error || 'Failed to load administrative summary.'}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Published Medicines',
      value: stats.totalPublished,
      icon: Pill,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      link: '/admin/medicines?status=published',
    },
    {
      label: 'Draft / In Preparation',
      value: stats.totalDrafts,
      icon: FileEdit,
      color: 'text-amber-700',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      link: '/admin/medicines?status=draft',
    },
    {
      label: 'Medicine Categories',
      value: stats.totalCategories,
      icon: FolderTree,
      color: 'text-[#153957]',
      bg: 'bg-[#F2FBF7]',
      border: 'border-[#D9E8E1]',
      link: '/admin/categories',
    },
    {
      label: 'New Inquiries',
      value: stats.newInquiries,
      sublabel: `Total: ${stats.totalInquiries}`,
      icon: Mail,
      color: 'text-sky-700',
      bg: 'bg-sky-50',
      border: 'border-sky-200',
      link: '/admin/inquiries?status=new',
    },
  ];

  return (
    <div className="space-y-10 max-w-7xl">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#153957]">
            Sanctuary Overview
          </h1>
          <p className="text-xs text-[#64746F] mt-1">
            Real-time status of Roshnik Herbals medicine catalog and customer inquiries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/medicines"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add New Medicine
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              to={card.link}
              className={`p-6 rounded-2xl bg-white border ${card.border} shadow-xs hover:shadow-md transition-all group flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64746F]">{card.label}</span>
                <div className={`w-9 h-9 rounded-xl ${card.bg} ${card.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-3xl font-bold text-[#153957] tabular-nums font-serif">
                  {card.value}
                </span>
                {card.sublabel && (
                  <span className="text-[11px] text-[#64746F] font-medium">{card.sublabel}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Two-Column Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Inquiries */}
        <div className="bg-white p-6 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#D9E8E1]">
            <h3 className="font-serif text-lg font-bold text-[#153957]">
              Recent Contact Inquiries
            </h3>
            <Link
              to="/admin/inquiries"
              className="text-xs font-semibold text-[#294C45] hover:underline flex items-center gap-1"
            >
              View All ({stats.totalInquiries})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.recentInquiries.length > 0 ? (
            <div className="divide-y divide-[#D9E8E1]/60">
              {stats.recentInquiries.map((inq) => (
                <div key={inq.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#153957]">{inq.name}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded capitalize ${
                        inq.status === 'new'
                          ? 'bg-amber-100 text-amber-800'
                          : inq.status === 'in_progress'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {inq.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-[#64746F] truncate">{inq.message}</p>
                  <div className="text-[10px] text-[#64746F]">
                    {new Date(inq.created_at).toLocaleDateString()} · {inq.email}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64746F] py-4 text-center">No inquiries received yet.</p>
          )}
        </div>

        {/* Recent Medicine Listings */}
        <div className="bg-white p-6 rounded-2xl border border-[#D9E8E1] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#D9E8E1]">
            <h3 className="font-serif text-lg font-bold text-[#153957]">
              Recent Medicine Catalog Updates
            </h3>
            <Link
              to="/admin/medicines"
              className="text-xs font-semibold text-[#294C45] hover:underline flex items-center gap-1"
            >
              Manage Catalog
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.recentProducts.length > 0 ? (
            <div className="divide-y divide-[#D9E8E1]/60">
              {stats.recentProducts.map((prod) => (
                <div key={prod.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={prod.image_url}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0 border border-[#D9E8E1]"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#153957] truncate">{prod.name}</h4>
                      <p className="text-[11px] text-[#64746F] truncate">{prod.short_description}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider block ${
                        prod.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {prod.status}
                    </span>
                    <Link
                      to={`/medicines/${prod.slug}`}
                      target="_blank"
                      className="text-[10px] text-[#294C45] hover:underline mt-1 inline-flex items-center gap-0.5"
                    >
                      View <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64746F] py-4 text-center">No medicines in catalog.</p>
          )}
        </div>
      </div>
    </div>
  );
};
