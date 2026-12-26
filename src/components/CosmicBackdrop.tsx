import React from 'react';

export type ArenaTheme = 'lobby' | 'ben10' | 'pokemon' | 'marvel';

interface CosmicBackdropProps {
  theme?: ArenaTheme;
}

const PokeballWatermark: React.FC<{ className: string }> = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none">
    <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="6" />
    <line x1="6" y1="50" x2="36" y2="50" stroke="currentColor" strokeWidth="6" />
    <line x1="64" y1="50" x2="94" y2="50" stroke="currentColor" strokeWidth="6" />
    <circle cx="50" cy="50" r="14" stroke="currentColor" strokeWidth="6" />
    <circle cx="50" cy="50" r="6" fill="currentColor" />
  </svg>
);

export const CosmicBackdrop: React.FC<CosmicBackdropProps> = ({ theme = 'lobby' }) => {
  if (theme === 'pokemon') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#080E1B]"
      >
        {/* Subtle technical arena grid */}
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(248, 113, 113, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.05) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
          }}
        />
        {/* Championship stadium spotlights & crimson diagonal glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 46% at 50% -4%, rgba(220, 38, 38, 0.34) 0%, rgba(153, 27, 27, 0.14) 38%, transparent 72%), radial-gradient(ellipse 68% 42% at 50% 104%, rgba(250, 204, 21, 0.16) 0%, rgba(220, 38, 38, 0.12) 42%, transparent 75%), radial-gradient(circle at 12% 38%, rgba(56, 189, 248, 0.14) 0%, transparent 40%), radial-gradient(circle at 88% 38%, rgba(245, 158, 11, 0.14) 0%, transparent 40%)',
          }}
        />
        {/* Diagonal stadium floodlight beams */}
        <div
          className="absolute -top-24 left-[16%] w-72 h-[520px] rotate-[22deg] opacity-20 blur-3xl"
          style={{
            background: 'linear-gradient(to bottom, rgba(254, 240, 138, 0.45), transparent 80%)',
          }}
        />
        <div
          className="absolute -top-24 right-[16%] w-72 h-[520px] -rotate-[22deg] opacity-20 blur-3xl"
          style={{
            background: 'linear-gradient(to bottom, rgba(248, 113, 113, 0.55), transparent 80%)',
          }}
        />
        {/* Glowing Poké-stadium floor ring */}
        <div
          className="absolute left-1/2 -bottom-60 -translate-x-1/2 w-[1180px] h-[440px] rounded-[100%] border-2 border-red-500/30 shadow-[0_0_90px_rgba(239,68,68,0.2)]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.85) 0%, rgba(220, 38, 38, 0.14) 62%, transparent 100%)',
          }}
        />
        {/* Inner glowing gold arena ellipse */}
        <div className="absolute left-1/2 -bottom-44 -translate-x-1/2 w-[720px] h-[250px] rounded-[100%] border border-amber-400/20" />
        {/* Pokéball Watermarks */}
        <PokeballWatermark className="w-72 h-72 text-slate-300/[0.065] absolute -left-20 top-24 -rotate-12" />
        <PokeballWatermark className="w-64 h-64 text-red-400/[0.07] absolute -right-14 top-32 rotate-12" />
        <PokeballWatermark className="w-44 h-44 text-amber-300/[0.05] absolute left-1/3 -top-12 rotate-6" />
        <PokeballWatermark className="w-80 h-80 text-slate-300/[0.045] absolute right-20 -bottom-24 -rotate-12" />
      </div>
    );
  }

  if (theme === 'marvel') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#070B14]"
      >
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56, 189, 248, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(220, 38, 38, 0.05) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 76% 44% at 50% 0%, rgba(56, 189, 248, 0.16) 0%, rgba(220, 38, 38, 0.12) 40%, transparent 72%), radial-gradient(ellipse 64% 40% at 50% 100%, rgba(220, 38, 38, 0.18) 0%, transparent 70%)',
          }}
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full border border-[#38BDF8]/10" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full border border-dashed border-[#DC2626]/15" />
      </div>
    );
  }

  if (theme === 'ben10') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none bg-[#161616]"
      >
        <div className="absolute inset-0 omnitrix-grid opacity-80" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(145, 255, 22, 0.09) 0%, transparent 65%), radial-gradient(circle at 50% 100%, rgba(55, 55, 55, 0.35) 0%, transparent 60%)',
          }}
        />
      </div>
    );
  }

  // Luxury obsidian & gold cardstock backdrop (no grid — art-deco arcs, ghost cards & fine matte grain)
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#090807]"
    >
      {/* Warm organic ambient pool (deep bronze/gold under obsidian) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 22% 18%, rgba(212, 175, 55, 0.11) 0%, rgba(120, 88, 22, 0.04) 42%, transparent 72%), radial-gradient(ellipse 60% 50% at 86% 84%, rgba(184, 137, 27, 0.09) 0%, rgba(92, 68, 16, 0.03) 44%, transparent 74%), radial-gradient(ellipse 90% 80% at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.78) 100%)',
        }}
      />

      {/* Oversized brushed-gold art-deco concentric arcs */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-55"
        fill="none"
      >
        <defs>
          <linearGradient id="goldArcGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3D77A" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#8A6D1F" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Sweeping top-left golden orbit arcs */}
        <circle cx="140" cy="110" r="360" stroke="url(#goldArcGrad)" strokeWidth="1.2" />
        <circle cx="140" cy="110" r="460" stroke="url(#goldArcGrad)" strokeWidth="0.8" />
        <circle cx="140" cy="110" r="590" stroke="rgba(212,175,55,0.06)" strokeWidth="1" />

        {/* Sweeping bottom-right companion arcs */}
        <circle cx="1320" cy="820" r="340" stroke="url(#goldArcGrad)" strokeWidth="1.2" />
        <circle cx="1320" cy="820" r="460" stroke="url(#goldArcGrad)" strokeWidth="0.7" />
        <circle cx="1320" cy="820" r="610" stroke="rgba(212,175,55,0.05)" strokeWidth="1" />

        {/* Subtle oversized tilted ghost card silhouettes at outer edges */}
        <g transform="translate(88 460) rotate(-18)" opacity="0.16">
          <rect
            x="0"
            y="0"
            width="150"
            height="215"
            rx="14"
            fill="rgba(212,175,55,0.04)"
            stroke="#D4AF37"
            strokeWidth="1.3"
          />
          <rect
            x="10"
            y="10"
            width="130"
            height="195"
            rx="9"
            stroke="#D4AF37"
            strokeWidth="0.7"
            opacity="0.65"
          />
          <polygon points="75,78 96,107 75,136 54,107" stroke="#F3D77A" strokeWidth="1" />
        </g>

        <g transform="translate(1225 140) rotate(16)" opacity="0.14">
          <rect
            x="0"
            y="0"
            width="165"
            height="235"
            rx="15"
            fill="rgba(212,175,55,0.04)"
            stroke="#D4AF37"
            strokeWidth="1.3"
          />
          <rect
            x="11"
            y="11"
            width="143"
            height="213"
            rx="9"
            stroke="#D4AF37"
            strokeWidth="0.7"
            opacity="0.65"
          />
          <circle cx="82.5" cy="117.5" r="24" stroke="#F3D77A" strokeWidth="1" />
        </g>
      </svg>

      {/* Ultra-fine matte paper/cardstock grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
};
