import type { FC } from 'react';
import type { DeckType } from '../types/game';

interface KsCardBackProps {
  deckType: DeckType;
  size?: 'sm' | 'md' | 'lg';
  sealedLabel?: boolean;
  className?: string;
}

export const KsCardBack: FC<KsCardBackProps> = ({
  deckType,
  size = 'md',
  sealedLabel = false,
  className = '',
}) => {
  const isPoke = deckType === 'pokemon';
  const isMarvel = deckType === 'marvel';
  const ksSize =
    size === 'sm'
      ? 'text-2xl tracking-tight'
      : size === 'lg'
      ? 'text-5xl tracking-tighter'
      : 'text-4xl tracking-tighter';

  return (
    <div
      className={`relative w-full h-full rounded-xl overflow-hidden flex flex-col items-center justify-center border-2 select-none ${
        isPoke
          ? 'bg-gradient-to-br from-[#231018] via-[#131D33] to-[#0C1222] border-slate-300/80 shadow-[inset_0_0_20px_rgba(239,68,68,0.22)]'
          : isMarvel
          ? 'bg-gradient-to-br from-[#190F1E] via-[#0E172A] to-[#070B14] border-sky-400/75 shadow-[inset_0_0_20px_rgba(56,189,248,0.24)]'
          : 'bg-gradient-to-br from-[#1A2418] via-[#161918] to-[#0E110F] border-[#91FF16]/70 shadow-[inset_0_0_20px_rgba(145,255,22,0.16)]'
      } ${className}`}
    >
      {/* Subtle diagonal hatch sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: isPoke
            ? 'repeating-linear-gradient(135deg, rgba(250,204,21,0.3) 0px, rgba(250,204,21,0.3) 1px, transparent 1px, transparent 10px)'
            : isMarvel
            ? 'repeating-linear-gradient(135deg, rgba(56,189,248,0.3) 0px, rgba(56,189,248,0.3) 1px, transparent 1px, transparent 10px)'
            : 'repeating-linear-gradient(135deg, rgba(145,255,22,0.26) 0px, rgba(145,255,22,0.26) 1px, transparent 1px, transparent 10px)',
        }}
      />

      {/* Inner beveled card frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[5px] rounded-lg border ${
          isPoke ? 'border-amber-300/45' : isMarvel ? 'border-sky-400/45' : 'border-[#91FF16]/35'
        }`}
      />

      {/* Corner diamonds */}
      <span
        aria-hidden="true"
        className={`absolute top-2 left-2 w-1.5 h-1.5 rotate-45 ${
          isPoke ? 'bg-red-500/80' : isMarvel ? 'bg-sky-400/85' : 'bg-[#91FF16]/70'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute bottom-2 right-2 w-1.5 h-1.5 rotate-45 ${
          isPoke ? 'bg-amber-400/80' : isMarvel ? 'bg-red-500/85' : 'bg-[#91FF16]/70'
        }`}
      />

      {/* Big Bold KS Emblem */}
      <div
        className={`relative z-10 font-black italic leading-none ${ksSize} ${
          isPoke
            ? 'bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#EF4444] bg-clip-text text-transparent drop-shadow-[0_3px_10px_rgba(239,68,68,0.5)]'
            : isMarvel
            ? 'bg-gradient-to-b from-[#E0F2FE] via-[#38BDF8] to-[#EF4444] bg-clip-text text-transparent drop-shadow-[0_3px_10px_rgba(56,189,248,0.5)]'
            : 'bg-gradient-to-b from-[#DCFF9E] via-[#91FF16] to-[#3BFF00] bg-clip-text text-transparent drop-shadow-[0_3px_10px_rgba(145,255,22,0.45)]'
        }`}
      >
        KS
      </div>

      {sealedLabel && (
        <span
          className={`relative z-10 mt-1.5 text-[9px] font-mono font-bold uppercase tracking-[0.26em] ${
            isPoke || isMarvel ? 'text-slate-300/80' : 'text-[#AAAAAA]/80'
          }`}
        >
          SEALED
        </span>
      )}
    </div>
  );
};
