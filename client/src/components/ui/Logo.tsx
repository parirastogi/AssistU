import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  subtitleText?: string;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showSubtitle = true,
  subtitleText = 'Phase 1 Active',
  className = '',
}) => {
  const sizeMap = {
    sm: { img: 'w-7 h-7', text: 'text-base', sub: 'text-[9px]' },
    md: { img: 'w-9 h-9', text: 'text-lg', sub: 'text-[10px]' },
    lg: { img: 'w-12 h-12', text: 'text-2xl', sub: 'text-xs' },
    xl: { img: 'w-16 h-16', text: 'text-3xl', sub: 'text-sm' },
  };

  const { img, text, sub } = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative group overflow-hidden rounded-xl bg-white/95 p-0.5 shadow-md shadow-indigo-500/10 border border-slate-700/60 hover:scale-105 transition-transform shrink-0 flex items-center justify-center">
        <img
          src="/logo.png"
          alt="AssistU Logo"
          className={`${img} object-contain rounded-lg`}
        />
      </div>
      <div className="flex flex-col text-left">
        <span className={`font-extrabold ${text} tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400 leading-tight`}>
          AssistU
        </span>
        {showSubtitle && (
          <span className={`${sub} text-indigo-400 font-semibold tracking-wider uppercase`}>
            {subtitleText}
          </span>
        )}
      </div>
    </div>
  );
};
