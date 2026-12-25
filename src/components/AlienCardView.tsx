import React, { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Gauge, Brain, Timer, Award } from 'lucide-react';
import type { AlienCard } from '../data/aliens';
import type { PowerCardType, StatKey } from '../types/game';
import { AnimatedCounter } from './AnimatedCounter';

interface AlienCardViewProps {
  alien: AlienCard;
  selectable?: boolean;
  disabled?: boolean;
  highlightedStat?: StatKey | null;
  doubleActive?: boolean;
  armedPowerCard?: PowerCardType | null;
  onSelectStat?: (stat: StatKey) => void;
  compact?: boolean;
  lazyImage?: boolean;
  deckCount?: number;
}

export const AlienCardView: React.FC<AlienCardViewProps> = memo(
  ({
    alien,
    selectable = false,
    disabled = false,
    highlightedStat = null,
    doubleActive = false,
    armedPowerCard = null,
    onSelectStat,
    compact = false,
    lazyImage = false,
    deckCount,
  }) => {
    const [imgFailed, setImgFailed] = useState(false);
    const [retryCount, setRetryCount] = useState(0);
    const [chargingStat, setChargingStat] = useState<StatKey | null>(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
    const chargeTimerRef = useRef<number | null>(null);

    useEffect(() => {
      setImgFailed(false);
      setRetryCount(0);
    }, [alien.id, alien.image]);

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

    const handleStatClick = (stat: StatKey) => {
      if (!selectable || disabled || chargingStat) return;
      setChargingStat(stat);
      chargeTimerRef.current = window.setTimeout(() => {
        setChargingStat(null);
        onSelectStat?.(stat);
      }, 240);
    };

    const stats: {
      key: StatKey;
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
        value: alien.power,
        barPercent: Math.min(100, alien.power),
        displayText: String(doubleActive ? alien.power * 2 : alien.power),
        icon: <Zap className="w-3.5 h-3.5 text-[#91FF16]" />,
      },
      {
        key: 'speed',
        label: 'SPEED',
        value: alien.speed,
        barPercent: Math.min(100, alien.speed),
        displayText: String(doubleActive ? alien.speed * 2 : alien.speed),
        icon: <Gauge className="w-3.5 h-3.5 text-[#91FF16]" />,
      },
      {
        key: 'brain',
        label: 'BRAIN',
        value: alien.brain,
        barPercent: Math.min(100, alien.brain),
        displayText: String(doubleActive ? alien.brain * 2 : alien.brain),
        icon: <Brain className="w-3.5 h-3.5 text-[#91FF16]" />,
      },
      {
        key: 'transformTime',
        label: 'TRANSFORM',
        value: alien.transformTime,
        barPercent: Math.max(12, Math.min(100, ((6 - alien.transformTime) / 5) * 100)),
        displayText: `${alien.transformTime.toFixed(1)}s`,
        lowerWins: true,
        icon: <Timer className="w-3.5 h-3.5 text-[#91FF16]" />,
      },
      {
        key: 'rank',
        label: 'RANK',
        value: alien.rank,
        barPercent: Math.max(8, Math.min(100, ((41 - alien.rank) / 40) * 100)),
        displayText: `#${alien.rank}`,
        lowerWins: true,
        icon: <Award className="w-3.5 h-3.5 text-[#91FF16]" />,
      },
    ];

    const outerGlow = armedPowerCard || selectable ? 'omni-glow-active' : 'omni-glow-subtle';
    const outerBorder =
      armedPowerCard || selectable
        ? 'bg-gradient-to-b from-[#91FF16] via-[#6E6E6E] to-[#91FF16]/70'
        : 'bg-gradient-to-b from-[#AAAAAA]/70 via-[#6E6E6E]/60 to-[#373737]';

    return (
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`transition-transform duration-200 ease-out ${outerGlow}`}
        style={{
          transform: compact
            ? undefined
            : `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Top Tab Header matching reference screenshot */}
        {deckCount !== undefined && !compact && (
          <div className="flex items-end justify-between px-3">
            <div className="omni-chamfer-sm bg-[#2A2D2B] border-t border-x border-[#6E6E6E] px-4 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-white">
              ACTIVE DNA CARD
            </div>
            <div className="omni-chamfer-sm bg-[#1A1C1B] border-t border-x border-[#91FF16]/60 px-3.5 py-1 font-mono text-[11px] font-black uppercase text-[#91FF16]">
              {deckCount} IN DECK
            </div>
          </div>
        )}

        <div className={`omni-chamfer p-[2px] ${outerBorder}`}>
          <div
            className={`omni-chamfer relative bg-gradient-to-b from-[#252726] via-[#1C1E1D] to-[#151716] ${
              compact ? 'p-3' : 'p-4'
            }`}
          >
            {/* Armed Power Card Readout */}
            {armedPowerCard && (
              <div className="mb-2.5 text-center py-1 rounded bg-[#91FF16] text-[#141615] font-black text-[10px] tracking-[0.16em] uppercase shadow-[0_0_14px_rgba(145,255,22,0.45)]">
                {armedPowerCard === 'double'
                  ? 'DNA SURGE • 2× STAT'
                  : armedPowerCard === 'switch'
                  ? 'INVERT • LOWEST WINS'
                  : 'ARMOR SHIELD • PROTECTED'}
              </div>
            )}

            {/* Card Title Row: DNA-XX | ALIEN NAME | 150 */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#373737]">
              <span className="font-mono text-xs font-bold text-[#AAAAAA]">
                DNA-{String(alien.id).padStart(2, '0')}
              </span>
              <h3
                className={`font-black tracking-wide text-white truncate uppercase ${
                  compact ? 'text-sm' : 'text-lg sm:text-xl'
                }`}
              >
                {alien.name}
              </h3>
              <div className="inline-flex items-center gap-1 font-mono text-xs font-black text-[#91FF16]">
                <span>150</span>
                <span className="w-3.5 h-3.5 rounded-full border border-[#91FF16] flex items-center justify-center text-[8px]">
                  ⧗
                </span>
              </div>
            </div>

            {/* Holographic Alien Artwork Stage */}
            <div
              className="relative my-3 rounded-lg border border-[#4A4E4C] bg-[#131714] overflow-hidden flex items-center justify-center"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 52%, rgba(145, 255, 22, 0.24) 0%, rgba(59, 255, 0, 0.08) 38%, #111412 78%)',
              }}
            >
              {/* Concentric Green Circular Holographic Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-[#91FF16]/25 animate-omnitrix-spin" />
                <div className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full border border-dashed border-[#3BFF00]/30 animate-omnitrix-reverse" />
                <div className="absolute bottom-2 w-40 h-5 rounded-full bg-[#91FF16]/15 blur-md" />
              </div>

              {!compact && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-[#91FF16]/18 to-transparent animate-scan-sweep z-20"
                />
              )}

              {!imgFailed ? (
                <img
                  key={`${alien.id}-${retryCount}`}
                  src={
                    retryCount > 0
                      ? `${encodeURI(alien.image)}?retry=${retryCount}`
                      : encodeURI(alien.image)
                  }
                  alt={alien.name}
                  loading={lazyImage ? 'lazy' : 'eager'}
                  decoding="async"
                  onError={() => {
                    if (retryCount < 2) {
                      setRetryCount((c) => c + 1);
                    } else {
                      setImgFailed(true);
                    }
                  }}
                  className={`relative z-10 object-contain transition-transform duration-200 ease-out ${
                    compact ? 'w-full h-36 p-2' : 'w-full h-56 sm:h-64 p-3'
                  }`}
                />
              ) : (
                <div
                  className={`relative z-10 flex items-center justify-center font-black text-2xl text-[#91FF16] w-full ${
                    compact ? 'h-36' : 'h-56'
                  }`}
                >
                  {alien.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Stat Bars: POWER, SPEED, BRAIN, TRANSFORM, RANK */}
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
                        ? 'bg-[#2C352B] border-[#3BFF00] shadow-[0_0_16px_rgba(59,255,0,0.4)]'
                        : selectable && !disabled
                        ? 'cursor-pointer bg-[#222523] hover:bg-[#2A2F2B] border-[#4A4E4C] hover:border-[#91FF16]'
                        : 'cursor-default bg-[#181A19] border-[#2E312F]'
                    } ${isHighlighted ? 'ring-1 ring-[#91FF16] border-[#91FF16]' : ''}`}
                  >
                    <div className="flex items-center gap-1.5 w-28 shrink-0">
                      {s.icon}
                      <span className="text-[10px] font-black uppercase tracking-wider text-white">
                        {s.label}
                      </span>
                      {s.lowerWins && (
                        <span className="text-[8px] font-mono font-bold text-[#91FF16] border border-[#91FF16]/40 px-1 rounded">
                          MIN
                        </span>
                      )}
                    </div>

                    <div className="flex-1 h-2 rounded-full bg-[#111312] border border-[#2E312F] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.barPercent}%` }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#3BFF00] to-[#91FF16] shadow-[0_0_8px_rgba(145,255,22,0.5)]"
                      />
                    </div>

                    <span className="font-mono font-black tabular-nums text-xs sm:text-sm text-white w-11 text-right">
                      {s.lowerWins ? (
                        s.displayText
                      ) : (
                        <>
                          <AnimatedCounter
                            value={doubleActive ? s.value * 2 : s.value}
                            durationMs={260}
                          />
                          {doubleActive && (
                            <span className="ml-0.5 text-[9px] text-[#91FF16]">2×</span>
                          )}
                        </>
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

AlienCardView.displayName = 'AlienCardView';
