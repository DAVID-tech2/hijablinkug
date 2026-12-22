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
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-label="Hijab Link UG Emblem"
      >
        <circle cx="60" cy="60" r="56" fill="#0F0F0F" stroke="#C9A227" strokeWidth="3.5" />
        <circle cx="60" cy="60" r="49" stroke="#D4AF37" strokeWidth="0.9" strokeOpacity="0.6" />
        {/* Minimalist gold hijabi silhouette */}
        <path
          d="M60 22C44 22 36 35 36 50C36 65 29 76 26 86C37 82 46 84 60 84C74 84 83 82 94 86C91 76 84 65 84 50C84 35 76 22 60 22Z"
          stroke="#D4AF37"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M47 46C47 38 52.5 32 60 32C67.5 32 73 38 73 46C73 55 67 62 60 62C53 62 47 55 47 46Z"
          stroke="#E5B80B"
          strokeWidth="2.1"
        />
        <path
          d="M41 70C47.5 64 72.5 64 79 70"
          stroke="#C9A227"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <text
          x="60"
          y="98"
          textAnchor="middle"
          fill="#D4AF37"
          fontFamily="Playfair Display, Georgia, serif"
          fontSize="8.2"
          letterSpacing="2.2"
          fontWeight="600"
        >
          HIJAB LINK
        </text>
      </svg>
      {showText && (
        <div className="leading-tight">
          <div
            className={`font-display text-lg sm:text-xl font-semibold tracking-tight ${
              dark ? 'text-white' : 'text-[#0F0F0F]'
            }`}
          >
            Hijab Link <span className="text-[#C9A227]">UG</span>
          </div>
          <div
            className={`text-[10px] tracking-[0.22em] uppercase ${
              dark ? 'text-[#D4AF37]/80' : 'text-[#6B645A]'
            }`}
          >
            Jinja • Modest Luxury
          </div>
        </div>
      )}
    </div>
  );
};
