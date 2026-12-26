import React, { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Dumbbell, Gauge, Shield, Brain, Swords, Award } from 'lucide-react';
import { MARVEL_CARDS, type MarvelCard, type MarvelStatKey } from '../data/marvel';
import { AnimatedCounter } from './AnimatedCounter';

interface MarvelCardViewProps {
  hero: MarvelCard;
  selectable?: boolean;
  disabled?: boolean;
  highlightedStat?: MarvelStatKey | null;
  onSelectStat?: (stat: MarvelStatKey) => void;
  compact?: boolean;
  lazyImage?: boolean;
  deckCount?: number;
}

export const MarvelCardView: React.FC<MarvelCardViewProps> = memo(
  ({
    hero,
    selectable = false,
    disabled = false,
    highlightedStat = null,
    onSelectStat,
    compact = false,
    lazyImage = false,
    deckCount,
  }) => {
    const [imgFailed, setImgFailed] = useState(false);
    const [retryCount, setRetryCount] = useState(0);
    const [chargingStat, setChargingStat] = useState<MarvelStatKey | null>(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
    const chargeTimerRef = useRef<number | null>(null);

    useEffect(() => {
      setImgFailed(false);
      setRetryCount(0);
    }, [hero.id, hero.image]);

    useEffect(() => {
      return () => {
        if (chargeTimerRef.current !== null) {
          window.clearTimeout(chargeTimerRef.current);
        }
      };
    }, []);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (compact || window.matchMedia?.('(pointer: coarse)').matches) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      setTilt({ rx: (0.5 - y) * 6, ry: (x - 0.5) * 6 });
    };

    const handleMouseLeave = () => {
      setTilt({ rx: 0, ry: 0 });
    };

    const handleStatClick = (stat: MarvelStatKey) => {
      if (!selectable || disabled || chargingStat) return;
      setChargingStat(stat);
      chargeTimerRef.current = window.setTimeout(() => {
        setChargingStat(null);
        onSelectStat?.(stat);
      }, 240);
    };

    const maxRank = MARVEL_CARDS.length;
    const stats: {
      key: MarvelStatKey;
      label: string;
      value: number;
      barPercent: number;
      displayText: string;
      lowerWins?: boolean;
      icon: React.ReactNode;
    }[] = [
      {
        key: 'power',
        label: 'POWER',
        value: hero.power,
        barPercent: Math.min(100, hero.power),
        displayText: String(hero.power),
        icon: <Zap className="w-3.5 h-3.5 text-[#FACC15]" />,
      },
      {
        key: 'strength',
        label: 'STRENGTH',
        value: hero.strength,
        barPercent: Math.min(100, hero.strength),
        displayText: String(hero.strength),
        icon: <Dumbbell className="w-3.5 h-3.5 text-[#F97316]" />,
      },
      {
        key: 'speed',
        label: 'SPEED',
        value: hero.speed,
        barPercent: Math.min(100, hero.speed),
        displayText: String(hero.speed),
        icon: <Gauge className="w-3.5 h-3.5 text-[#38BDF8]" />,
      },
      {
        key: 'durability',
        label: 'DURABILITY',
        value: hero.durability,
        barPercent: Math.min(100, hero.durability),
        displayText: String(hero.durability),
        icon: <Shield className="w-3.5 h-3.5 text-[#4ADE80]" />,
      },
      {
        key: 'intelligence',
        label: 'INTEL',
        value: hero.intelligence,
        barPercent: Math.min(100, hero.intelligence),
        displayText: String(hero.intelligence),
        icon: <Brain className="w-3.5 h-3.5 text-[#A78BFA]" />,
      },
      {
        key: 'combat',
        label: 'COMBAT',
        value: hero.combat,
        barPercent: Math.min(100, hero.combat),
        displayText: String(hero.combat),
        icon: <Swords className="w-3.5 h-3.5 text-[#FB7185]" />,
      },
      {
        key: 'rank',
        label: 'RANK',
        value: hero.rank,
        barPercent: Math.max(8, Math.min(100, ((maxRank + 1 - hero.rank) / maxRank) * 100)),
        displayText: `#${hero.rank}`,
        lowerWins: true,
        icon: <Award className="w-3.5 h-3.5 text-[#E5C454]" />,
      },
    ];

    return (
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        style={{ transformPerspective: 900 }}
        className={`relative select-none ${compact ? '' : 'omni-glow-subtle'}`}
      >
        {/* Outer Chamfered Stark Metallic Frame */}
        <div
          className={`omni-chamfer p-[2px] transition-colors duration-200 ${
            selectable && !disabled
              ? 'bg-gradient-to-br from-[#38BDF8] via-[#DC2626] to-[#FACC15]'
              : 'bg-gradient-to-br from-[#334155] via-[#475569] to-[#1E293B]'
          }`}
        >
          <div className="omni-chamfer bg-gradient-to-b from-[#0E1525] via-[#0B111E] to-[#080C16] p-3.5 sm:p-4 space-y-3">
            {/* Header: Card ID, Hero Name & Deck Badge */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1E293B]">
              <span className="font-mono text-[10px] font-black tracking-widest text-[#38BDF8]">
                MVL-{String(hero.id).padStart(2, '0')}
              </span>
              <h3 className="font-black text-sm sm:text-base tracking-tight text-white truncate">
                {hero.name}
              </h3>
              {deckCount !== undefined ? (
                <span className="px-2 py-0.5 rounded bg-[#080C16] border border-[#38BDF8]/50 font-mono text-[10px] font-black text-[#38BDF8]">
                  <AnimatedCounter value={deckCount} durationMs={320} /> LEFT
                </span>
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
              )}
              {!imgFailed && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-[#070B14] via-[#070B14]/60 to-transparent z-20"
                />
              )}
            </div>

            {/* Center Holographic Stark Arc-Reactor Art Chamber */}
            <div
              className="relative overflow-hidden rounded-lg border border-[#1E293B] bg-[#070B14] flex items-end justify-center"
              style={{
                backgroundImage: `radial-gradient(circle at 50% 48%, ${hero.primaryColor}45 0%, ${hero.secondaryColor}1F 38%, rgba(7, 11, 20, 0.95) 76%)`,
              }}
            >
              {/* Concentric Arc-Reactor Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-[#38BDF8]/25 animate-omnitrix-spin" />
                <div className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full border border-dashed border-[#DC2626]/35 animate-omnitrix-reverse" />
                <div className="absolute bottom-2 w-40 h-5 rounded-full bg-[#38BDF8]/15 blur-md" />
            </div>

              {!compact && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-[#38BDF8]/18 to-transparent animate-scan-sweep z-20"
                />
              )}

              {!imgFailed ? (
                <img
                  key={`${hero.id}-${retryCount}`}
                  src={
                    retryCount > 0
                      ? `${encodeURI(hero.image)}?retry=${retryCount}`
                      : encodeURI(hero.image)
                  }
                  alt={hero.name}
                  loading={lazyImage ? 'lazy' : 'eager'}
                  decoding="async"
                  onError={() => {
                    if (retryCount < 1) {
                      setRetryCount((c) => c + 1);
                    } else {
                      setImgFailed(true);
                    }
                  }}
                  className={`relative z-10 object-contain object-bottom transition-transform duration-200 ease-out ${
                    compact ? 'w-full h-44 pt-1 px-1 pb-0' : 'w-full h-64 sm:h-72 pt-1.5 px-1.5 pb-0'
                  }`}
                />
              ) : (
                <div
                  className={`relative z-10 flex flex-col items-center justify-center gap-1 font-black text-[#38BDF8] w-full ${
                    compact ? 'h-36' : 'h-56'
                  }`}
                >
                  <span className="text-2xl tracking-wider">
                    {hero.name
                      .split(/[\s-]+/)
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 3)
                      .toUpperCase()}
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400">
                    Photo Pending
                  </span>
                </div>
              )}
              {!imgFailed && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[#070B14] via-[#070B14]/70 to-transparent z-20"
                />
              )}
            </div>

            {/* Stat Bars */}
            <div className="space-y-1.5">
              {stats.map((s) => {
                const isHighlighted = highlightedStat === s.key;
                const isCharging = chargingStat === s.key;

                return (
                  <button
                    key={s.key}
                    type="button"
                    disabled={!selectable || disabled}
                    onClick={() => handleStatClick(s.key)}
                    className={`w-full text-left rounded-md px-2.5 py-2 border transition-all duration-150 relative overflow-hidden ${
                      isCharging
                        ? 'bg-[#0E2439] border-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                        : isHighlighted
                          ? 'bg-[#0E2439] border-[#38BDF8]'
                          : selectable && !disabled
                            ? 'bg-[#0F172A]/90 border-[#1E293B] hover:border-[#38BDF8] hover:bg-[#131F36] cursor-pointer'
                            : 'bg-[#0F172A]/60 border-[#1E293B]/80 cursor-default'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold mb-1">
                      <span className="inline-flex items-center gap-1.5 text-slate-200 tracking-wider text-[11px]">
                        {s.icon}
                        {s.label}
                        {s.lowerWins && (
                          <span className="text-[9px] font-mono text-sky-300 border border-sky-400/40 px-1 rounded">
                            LOW
                          </span>
                        )}
                      </span>
                      <span className="font-mono font-black text-white text-xs">
                        {s.displayText}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#060911] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#DC2626] via-[#38BDF8] to-[#FACC15] transition-all duration-300"
                        style={{ width: `${s.barPercent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
);

MarvelCardView.displayName = 'MarvelCardView';
