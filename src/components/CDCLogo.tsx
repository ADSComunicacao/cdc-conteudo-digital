import React from 'react';

interface CDCLogoProps {
  compact?: boolean;
}

export const CDCLogo: React.FC<CDCLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 p-[2px] shadow-lg shadow-fuchsia-500/30">
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#0d0919]">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 translate-x-[1px]"
            fill="none"
          >
            <defs>
              <linearGradient id="cdcPlayGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="55%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <path
              d="M6.5 4.8C6.5 3.9 7.5 3.4 8.2 3.9L19.4 11.1C20.1 11.5 20.1 12.5 19.4 12.9L8.2 20.1C7.5 20.6 6.5 20.1 6.5 19.2V4.8Z"
              fill="url(#cdcPlayGrad)"
            />
          </svg>
        </div>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-black italic tracking-tight text-white">
              CDC
            </span>
            <span className="rounded-full bg-fuchsia-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-fuchsia-300 border border-fuchsia-500/30">
              LIVE
            </span>
          </div>
          <p className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-400">
            Conceito de Sistema
          </p>
        </div>
      )}
    </div>
  );
};
