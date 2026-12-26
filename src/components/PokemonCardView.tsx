import React, { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sword, Shield, Sparkles, ShieldPlus, Gauge, Award } from 'lucide-react';
import type { PokemonCard, PokemonStatKey } from '../data/pokemon';
import { AnimatedCounter } from './AnimatedCounter';

interface PokemonCardViewProps {
  pokemon: PokemonCard;
  selectable?: boolean;
  disabled?: boolean;
  highlightedStat?: PokemonStatKey | null;
  onSelectStat?: (stat: PokemonStatKey) => void;
  compact?: boolean;
  lazyImage?: boolean;
  deckCount?: number;
}

const STAT_MAX: Record<Exclude<PokemonStatKey, 'rank'>, number> = {
  hp: 160,
  attack: 160,
  defense: 150,
  spAttack: 160,
  spDefense: 160,
  speed: 160,
};

export const PokemonCardView: React.FC<PokemonCardViewProps> = memo(
  ({
    pokemon,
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
    const [chargingStat, setChargingStat] = useState<PokemonStatKey | null>(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
    const chargeTimerRef = useRef<number | null>(null);

    useEffect(() => {
      setImgFailed(false);
      setRetryCount(0);
    }, [pokemon.id, pokemon.image]);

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

    const handleStatClick = (stat: PokemonStatKey) => {
      if (!selectable || disabled || chargingStat) return;
      setChargingStat(stat);
      chargeTimerRef.current = window.setTimeout(() => {
        setChargingStat(null);
        onSelectStat?.(stat);
      }, 240);
    };

    const stats: {
      key: PokemonStatKey;
      label: string;
      value: number;
      barPercent: number;
      displayText: string;
      lowerWins?: boolean;
      icon: React.ReactNode;
    }[] = [
      {
        key: 'hp',
        label: 'HP',
        value: pokemon.hp,
        barPercent: Math.min(100, (pokemon.hp / STAT_MAX.hp) * 100),
        displayText: String(pokemon.hp),
        icon: <Heart className="w-3.5 h-3.5 text-[#F87171]" />,
      },
      {
        key: 'attack',
        label: 'ATTACK',
        value: pokemon.attack,
        barPercent: Math.min(100, (pokemon.attack / STAT_MAX.attack) * 100),
        displayText: String(pokemon.attack),
        icon: <Sword className="w-3.5 h-3.5 text-[#CBD5E1]" />,
      },
      {
        key: 'defense',
        label: 'DEFENSE',
        value: pokemon.defense,
        barPercent: Math.min(100, (pokemon.defense / STAT_MAX.defense) * 100),
        displayText: String(pokemon.defense),
        icon: <Shield className="w-3.5 h-3.5 text-[#93C5FD]" />,
      },
      {
        key: 'spAttack',
        label: 'SP. ATK',
        value: pokemon.spAttack,
        barPercent: Math.min(100, (pokemon.spAttack / STAT_MAX.spAttack) * 100),
        displayText: String(pokemon.spAttack),
        icon: <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />,
      },
      {
        key: 'spDefense',
        label: 'SP. DEF',
        value: pokemon.spDefense,
        barPercent: Math.min(100, (pokemon.spDefense / STAT_MAX.spDefense) * 100),
        displayText: String(pokemon.spDefense),
        icon: <ShieldPlus className="w-3.5 h-3.5 text-[#67E8F9]" />,
      },
      {
        key: 'speed',
        label: 'SPEED',
        value: pokemon.speed,
        barPercent: Math.min(100, (pokemon.speed / STAT_MAX.speed) * 100),
        displayText: String(pokemon.speed),
        icon: <Gauge className="w-3.5 h-3.5 text-[#A3E635]" />,
      },
      {
        key: 'rank',
        label: 'RANK',
        value: pokemon.rank,
        barPercent: Math.max(10, Math.min(100, ((20 - pokemon.rank) / 19) * 100)),
        displayText: `#${pokemon.rank}`,
        lowerWins: true,
        icon: <Award className="w-3.5 h-3.5 text-[#FACC15]" />,
      },
    ];

    return (
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="transition-transform duration-200 ease-out"
        style={{
          filter: selectable
            ? 'drop-shadow(0 0 16px rgba(239, 68, 68, 0.35)) drop-shadow(0 8px 20px rgba(0, 0, 0, 0.65))'
            : 'drop-shadow(0 8px 22px rgba(0, 0, 0, 0.65))',
          transform: compact
            ? undefined
            : `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Top Tab Header matching Pokémon arena reference */}
        {deckCount !== undefined && !compact && (
          <div className="flex items-end justify-between px-3">
            <div className="omni-chamfer-sm bg-gradient-to-r from-[#DC2626] to-[#B91C1C] border-t border-x border-[#FCA5A5]/60 px-4 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-white shadow-[0_0_12px_rgba(220,38,38,0.4)]">
              ACTIVE POKÉMON CARD
            </div>
            <div className="omni-chamfer-sm bg-[#1E293B] border-t border-x border-[#94A3B8]/70 px-3.5 py-1 font-mono text-[11px] font-black uppercase text-[#FACC15]">
              {deckCount} IN DECK
            </div>
          </div>
        )}

        {/* Metallic brushed steel outer bevel frame */}
        <div
          className="omni-chamfer p-[2.5px]"
          style={{
            background: selectable
              ? 'linear-gradient(155deg, #F8FAFC 0%, #94A3B8 26%, #EF4444 60%, #CBD5E1 100%)'
              : 'linear-gradient(155deg, #CBD5E1 0%, #64748B 38%, #334155 72%, #94A3B8 100%)',
          }}
        >
          <div
            className={`omni-chamfer relative bg-gradient-to-b from-[#1E293B] via-[#131C2E] to-[#0F172A] ${
              compact ? 'p-3' : 'p-4'
            }`}
          >
            {/* Card Title Row: #025 | PIKACHU | BST TOTAL + Pokéball */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#334155]">
              <span className="font-mono text-xs font-bold text-[#94A3B8]">
                #{String(pokemon.dex).padStart(3, '0')}
              </span>
              <h3
                className={`font-black tracking-wide text-white truncate uppercase ${
                  compact ? 'text-sm' : 'text-lg sm:text-xl'
                }`}
              >
                {pokemon.name}
              </h3>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-black text-[#A3E635]">
                <span className="text-[10px] text-[#94A3B8]">BST</span>
                <span>{pokemon.total}</span>
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full border border-slate-300/70 overflow-hidden flex flex-col shrink-0"
                >
                  <span className="h-1/2 bg-[#EF4444] block" />
                  <span className="h-1/2 bg-[#F8FAFC] border-t border-[#0F172A] block" />
                </span>
              </div>
            </div>

            {/* Stadium Arena Artwork Stage */}
            <div
              className="relative my-3 rounded-lg border-2 border-slate-400/55 bg-[#070D19] overflow-hidden flex items-center justify-center shadow-[inset_0_0_32px_rgba(0,0,0,0.82)]"
              style={{
                backgroundImage: `radial-gradient(circle at 50% 48%, ${pokemon.primaryColor}60 0%, ${pokemon.secondaryColor}2B 38%, rgba(11, 18, 34, 0.94) 76%)`,
              }}
            >
              {/* Animated Championship Stadium Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-2 animate-omnitrix-spin"
                  style={{ borderColor: `${pokemon.secondaryColor}40` }}
                />
                <div
                  className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-dashed animate-omnitrix-reverse"
                  style={{ borderColor: `${pokemon.primaryColor}70` }}
                />
                {/* Arena pedestal glow */}
                <div
                  className="absolute bottom-2 w-48 h-7 rounded-full blur-lg"
                  style={{ backgroundColor: `${pokemon.primaryColor}55` }}
                />
              </div>

              {/* Subtle diagonal corner metallic accents */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-amber-300/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-amber-300/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-amber-300/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-amber-300/60"
              />

              {!compact && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-12 animate-scan-sweep z-20"
                  style={{
                    background: `linear-gradient(to bottom, transparent, ${pokemon.secondaryColor}28, transparent)`,
                  }}
                />
              )}

              {!imgFailed ? (
                <img
                  key={`${pokemon.id}-${retryCount}`}
                  src={
                    retryCount > 0
                      ? `${encodeURI(pokemon.image)}?retry=${retryCount}`
                      : encodeURI(pokemon.image)
                  }
                  alt={pokemon.name}
                  loading={lazyImage ? 'lazy' : 'eager'}
                  decoding="async"
                  onError={() => {
                    if (retryCount < 2) {
                      setRetryCount((c) => c + 1);
                    } else {
                      setImgFailed(true);
                    }
                  }}
                  className={`relative z-10 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out ${
                    compact ? 'w-full h-36 p-2' : 'w-full h-56 sm:h-60 p-3'
                  }`}
                />
              ) : (
                <div
                  className={`relative z-10 flex items-center justify-center font-black text-2xl text-[#FACC15] w-full ${
                    compact ? 'h-36' : 'h-56'
                  }`}
                >
                  {pokemon.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Stat Bars: HP, ATTACK, DEFENSE, SP. ATK, SP. DEF, SPEED, RANK */}
            <div className="space-y-1.5">
              {stats.map((s) => {
                const isHighlighted = highlightedStat === s.key;
                const isCharging = chargingStat === s.key;

                return (
                  <motion.button
                    key={s.key}
                    type="button"
                    disabled={!selectable || disabled || Boolean(chargingStat)}
                    whileTap={selectable && !disabled ? { scale: 0.988 } : undefined}
                    transition={{ duration: 0.12 }}
                    onClick={() => handleStatClick(s.key)}
                    className={`w-full flex items-center gap-2.5 rounded-md px-3 py-1.5 border transition-colors duration-150 ${
                      isCharging
                        ? 'bg-[#293548] border-[#FACC15] shadow-[0_0_14px_rgba(250,204,21,0.45)]'
                        : selectable && !disabled
                        ? 'cursor-pointer bg-[#172235] hover:bg-[#1F2F49] border-[#3B4A62] hover:border-[#FACC15]'
                        : 'cursor-default bg-[#101827] border-[#253145]'
                    } ${isHighlighted ? 'ring-1 ring-[#FACC15] border-[#FACC15]' : ''}`}
                  >
                    <div className="flex items-center gap-1.5 w-28 shrink-0">
                      {s.icon}
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-100">
                        {s.label}
                      </span>
                      {s.lowerWins && (
                        <span className="text-[8px] font-mono font-bold text-[#FACC15] border border-[#FACC15]/50 px-1 rounded">
                          MIN
                        </span>
                      )}
                    </div>

                    <div className="flex-1 h-2 rounded-full bg-[#090F1A] border border-[#2C3A50] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.barPercent}%` }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#22C55E] via-[#84CC16] to-[#FACC15] shadow-[0_0_8px_rgba(163,230,53,0.45)]"
                      />
                    </div>

                    <span className="font-mono font-black tabular-nums text-xs sm:text-sm text-white w-10 text-right">
                      {s.lowerWins ? (
                        s.displayText
                      ) : (
                        <AnimatedCounter value={s.value} durationMs={260} />
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PokemonCardView.displayName = 'PokemonCardView';
