import React from 'react';

interface BrandLogoProps {
  size?: number;
  showText?: boolean;
  dark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 44,
  showText = true,
  dark = false,
}) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/hijab-link-logo.png"
        alt="Hijab Link UG Official Logo"
        style={{ width: size, height: size }}
        className="object-contain shrink-0 rounded-md"
      />
      {showText && (
        <div className="leading-tight min-w-0">
          <div
            className={`text-sm sm:text-lg font-extrabold tracking-tight whitespace-nowrap ${
              dark ? 'text-white' : 'text-[#0F172A]'
            }`}
          >
            Hijab Link <span className={dark ? 'text-[#38BDF8]' : 'text-[#DC2626]'}>UG</span>
          </div>
          <div
            className={`hidden sm:block text-[10px] font-medium tracking-wide truncate ${
              dark ? 'text-sky-200' : 'text-[#64748B]'
            }`}
          >
            Modest Dressing, Trendy Styles
          </div>
        </div>
      )}
    </div>
  );
};
