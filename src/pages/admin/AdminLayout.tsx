import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { Logo } from '../../components/Logo.tsx';
import {
  LayoutDashboard,
  Pill,
  FolderTree,
  Inbox,
  Settings,
  LogOut,
  ExternalLink,
  Shield,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, token, isLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isLoading && (!token || !user)) {
      navigate('/admin/login');
    }
  }, [user, token, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F2FBF7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-[#153957] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#64746F]">Verifying Administrator Permissions...</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return null;
  }

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Medicines', path: '/admin/medicines', icon: Pill },
    { label: 'Categories', path: '/admin/categories', icon: FolderTree },
    { label: 'Contact Inquiries', path: '/admin/inquiries', icon: Inbox },
    { label: 'Website Settings', path: '/admin/settings', icon: Settings },
  ];

  const isCurrent = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FCFA] flex flex-col md:flex-row text-[#153957]">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-[#D9E8E1] flex flex-col shrink-0">
        {/* Brand header */}
        <div className="p-5 border-b border-[#D9E8E1]">
          <Link to="/admin" className="block">
            <Logo size="sm" />
          </Link>
          <div className="mt-2.5 flex items-center gap-1.5 px-2 py-1 rounded bg-[#F2FBF7] border border-[#D9E8E1] text-[10px] text-[#294C45] font-semibold uppercase tracking-wider">
            <Shield className="w-3 h-3 text-[#294C45]" />
            <span>Admin Control Panel</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="p-3 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isCurrent(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-[#153957] text-white shadow-xs'
                    : 'text-[#64746F] hover:bg-[#F2FBF7] hover:text-[#153957]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#B9F0DF]' : 'text-[#64746F]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-[#D9E8E1] space-y-3 bg-[#F2FBF7]/40">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 text-xs font-medium text-[#64746F] hover:text-[#153957] hover:bg-white rounded-lg transition-colors border border-transparent hover:border-[#D9E8E1]"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Website
            </span>
            <span className="text-[10px] text-[#294C45] uppercase font-bold">Public</span>
          </Link>

          <div className="pt-2 border-t border-[#D9E8E1]/60 flex items-center justify-between">
            <div className="truncate max-w-[130px]">
              <span className="text-[10px] text-[#64746F] block">Signed in as</span>
              <span className="text-xs font-medium text-[#153957] truncate block" title={user.email}>
                {user.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 text-[#64746F] hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <div className="flex-1 p-6 sm:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
