import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark' | 'brand';
  showSubtitle?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'brand',
  showSubtitle = true,
}) => {
  const isDark = variant === 'dark';
  const textColor = isDark ? 'text-white' : 'text-[#153957]';
  const subtextColor = isDark ? 'text-[#B9F0DF]' : 'text-[#294C45]';

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const subtextSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Botanical Leaf Crest Emblem */}
      <div
        className={`${iconSizes[size]} shrink-0 relative flex items-center justify-center rounded-xl bg-[#153957] shadow-sm border border-[#B9F0DF]/40 overflow-hidden p-1.5`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Subtle botanical circular backdrop */}
          <circle cx="18" cy="18" r="16" fill="#153957" />
          <path
            d="M18 4C10.268 4 4 10.268 4 18C4 25.732 10.268 32 18 32C25.732 32 32 25.732 32 18C32 10.268 25.732 4 18 4Z"
            stroke="#B9F0DF"
            strokeWidth="1.2"
            strokeDasharray="2 3"
            opacity="0.6"
          />
          {/* Twin Botanical Leaf Form */}
          <path
            d="M18 7C18 7 24 12 24 20C24 24.4183 20.4183 28 16 28C14.5 28 11.5 27.2 10 25.5C11.5 24 13 21 13 18C13 13 18 7 18 7Z"
            fill="#B9F0DF"
          />
          <path
            d="M18 9C18 9 12 14 12 21C12 25.4183 15.5817 28 19 28C21 28 23 27 24.5 25C23 23.5 22 21 22 18C22 13.5 18 9 18 9Z"
            fill="#294C45"
            opacity="0.85"
          />
          {/* Central vein */}
          <path
            d="M18 7V29"
            stroke="#153957"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Brand Wordmark */}
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif font-bold tracking-wider uppercase ${textColor} ${textSizes[size]}`}
          style={{ letterSpacing: '0.06em' }}
        >
          Roshnik Herbals
        </span>
        {showSubtitle && (
          <span
            className={`font-sans tracking-widest uppercase font-medium mt-0.5 ${subtextColor} ${subtextSizes[size]}`}
            style={{ letterSpacing: '0.14em' }}
          >
            Pure Herbal Wellness
          </span>
        )}
      </div>
    </div>
  );
};
