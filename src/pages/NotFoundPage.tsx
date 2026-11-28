import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ArrowLeft, Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#D9E8E1] p-8 sm:p-10 text-center space-y-6 shadow-sm">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#F2FBF7] text-[#294C45] flex items-center justify-center border border-[#D9E8E1]">
          <Leaf className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#294C45]">
            404 Error
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#153957]">
            Page Not Found
          </h1>
          <p className="text-xs text-[#64746F] leading-relaxed">
            The botanical formulation or page you were seeking may have been moved, renamed, or is currently undergoing preparation.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors"
          >
            <Home className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            to="/medicines"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#153957] bg-[#F2FBF7] hover:bg-[#B9F0DF]/50 rounded-lg transition-colors border border-[#D9E8E1]"
          >
            <ArrowLeft className="w-4 h-4" />
            Explore Medicines
          </Link>
        </div>
      </div>
    </div>
  );
};
