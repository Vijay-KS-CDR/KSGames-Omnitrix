import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Sparkles, Star, Trophy } from 'lucide-react';
import type { AuthUser } from './AuthView';
import { AvatarBadge } from './AvatarBadge';
import { AVATAR_REWARDS, TROPHIES_PER_WIN } from '../data/avatars';

interface RewardsViewProps {
  user: AuthUser;
  onEquipAvatar: (avatarId: string) => void;
}

// Alternating horizontal positions (% from left) for a Candy Crush-style S-curve path
const NODE_X_PERCENT = [22, 76, 26, 78, 24, 54];

export const RewardsView: React.FC<RewardsViewProps> = ({ user, onEquipAvatar }) => {
  const nextMilestoneIndex = AVATAR_REWARDS.findIndex(
    (r) => user.trophies < r.requiredTrophies
  );
  const nextMilestone =
    nextMilestoneIndex >= 0 ? AVATAR_REWARDS[nextMilestoneIndex] : null;

  // Determine the highest unlocked node index so we can place the player's live marker there
  let currentNodeIndex = 0;
  AVATAR_REWARDS.forEach((r, idx) => {
    if (user.trophies >= r.requiredTrophies) {
      currentNodeIndex = idx;
    }
  });

  const maxTrophies = AVATAR_REWARDS[AVATAR_REWARDS.length - 1].requiredTrophies;
  const totalProgressPct = Math.min(100, Math.round((user.trophies / maxTrophies) * 100));

  return (
    <div className="max-w-4xl mx-auto pt-3 sm:pt-6 pb-12 space-y-6">
      {/* Compact Trophy Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/75 via-[#6E5619]/45 to-[#D4AF37]/50 shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
      >
        <div className="omni-chamfer bg-gradient-to-b from-[#16130E] via-[#100F0C] to-[#0B0A08] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FACC15]/25 to-[#B45309]/20 border border-[#D4AF37]/60 flex items-center justify-center text-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.22)] shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#E5C158]">
                <Sparkles className="w-3.5 h-3.5" />
                Trophy Road
              </div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-[#FAF6E9]">
                Avatar Quest Map
              </h2>
              <p className="text-xs text-[#A39E8E]">
                Earn <span className="text-[#FACC15] font-bold">+{TROPHIES_PER_WIN} trophies</span> per win to advance along the road. Tap any unlocked node to equip its avatar.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="px-4 py-2 rounded-xl bg-[#070605] border border-[#D4AF37]/40 text-right">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Trophies
              </div>
              <div className="text-xl font-black font-mono text-[#FACC15]">
                {user.trophies}
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#070605] border border-slate-700/80 text-right">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Road
              </div>
              <div className="text-xl font-black font-mono text-emerald-400">
                {totalProgressPct}%
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Candy Crush-Style Winding Progression Map */}
      <div className="relative rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#13100B] via-[#0C0E16] to-[#08090D] p-4 sm:p-8 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        {/* Ambient map glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(circle at 20% 15%, rgba(56,189,248,0.16), transparent 40%), radial-gradient(circle at 80% 50%, rgba(250,204,21,0.16), transparent 45%), radial-gradient(circle at 30% 85%, rgba(145,255,22,0.12), transparent 40%)',
          }}
        />

        {/* Winding Trail Nodes */}
        <div className="relative z-10 flex flex-col">
          {AVATAR_REWARDS.map((reward, idx) => {
            const unlocked = user.trophies >= reward.requiredTrophies;
            const equipped = user.avatarId === reward.id;
            const isNextTarget = idx === nextMilestoneIndex;
            const isPlayerHere = idx === currentNodeIndex;
            const xPct = NODE_X_PERCENT[idx % NODE_X_PERCENT.length];
            const nextReward = AVATAR_REWARDS[idx + 1];
            const nextXPct = nextReward
              ? NODE_X_PERCENT[(idx + 1) % NODE_X_PERCENT.length]
              : xPct;

            // Segment progress between this node and the next node
            let segmentPct = 0;
            if (nextReward) {
              const span = nextReward.requiredTrophies - reward.requiredTrophies;
              if (span > 0) {
                segmentPct = Math.max(
                  0,
                  Math.min(100, ((user.trophies - reward.requiredTrophies) / span) * 100)
                );
              }
            }

            const alignRight = xPct > 50;

            return (
              <div key={reward.id} className="relative">
                {/* Node Row */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, delay: idx * 0.05 }}
                  className="relative min-h-[118px] flex items-center"
                >
                  {/* Floating Node positioned along the S-curve */}
                  <div
                    style={{ left: `${xPct}%` }}
                    className="relative -translate-x-1/2 flex items-center justify-center"
                  >
                    {/* Live Player Marker */}
                    {isPlayerHere && (
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap z-20 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FACC15] to-[#D4AF37] text-[#0B0A08] font-black text-[10px] uppercase tracking-wider shadow-[0_4px_14px_rgba(250,204,21,0.5)]"
                      >
                        You · {user.trophies} 🏆
                      </motion.div>
                    )}

                    {/* Pulsing halo for the next target */}
                    {isNextTarget && (
                      <span className="absolute inset-0 -m-2 rounded-full border-2 border-[#FACC15]/60 animate-ping" />
                    )}

                    <motion.button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => unlocked && onEquipAvatar(reward.id)}
                      whileHover={unlocked ? { scale: 1.08 } : undefined}
                      whileTap={unlocked ? { scale: 0.95 } : undefined}
                      className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1.5 flex items-center justify-center transition ${
                        equipped
                          ? 'bg-gradient-to-br from-[#FDE68A] via-[#FACC15] to-[#B45309] shadow-[0_0_32px_rgba(250,204,21,0.55)] cursor-default'
                          : unlocked
                            ? 'bg-gradient-to-br from-emerald-400 via-[#D4AF37] to-amber-500 shadow-[0_0_22px_rgba(212,175,55,0.35)] cursor-pointer'
                            : isNextTarget
                              ? 'bg-gradient-to-br from-amber-500/60 to-slate-700 shadow-[0_0_20px_rgba(250,204,21,0.2)] cursor-not-allowed'
                              : 'bg-slate-800 border border-slate-700 cursor-not-allowed opacity-70'
                      }`}
                    >
                      <div className="w-full h-full rounded-full bg-[#0B0A08] flex items-center justify-center relative overflow-hidden">
                        <div className={!unlocked ? 'grayscale opacity-45' : ''}>
                          <AvatarBadge avatarId={reward.id} size="lg" />
                        </div>

                        {!unlocked && (
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                            <Lock className="w-5 h-5 text-slate-200 drop-shadow" />
                          </div>
                        )}
                      </div>

                      {/* Star / Check / Milestone Badge */}
                      <span
                        className={`absolute -bottom-1.5 px-2 py-0.5 rounded-full font-mono text-[10px] font-black border shadow ${
                          equipped
                            ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                            : unlocked
                              ? 'bg-[#FACC15] text-slate-950 border-amber-200'
                              : 'bg-[#111827] text-slate-300 border-slate-600'
                        }`}
                      >
                        {equipped ? (
                          <span className="inline-flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" />
                            EQUIPPED
                          </span>
                        ) : (
                          `${reward.requiredTrophies} 🏆`
                        )}
                      </span>
                    </motion.button>

                    {/* Side Info Pill */}
                    <div
                      className={`hidden sm:block absolute top-1/2 -translate-y-1/2 w-52 md:w-60 rounded-2xl border px-3.5 py-2.5 backdrop-blur-sm ${
                        alignRight
                          ? 'right-[calc(100%+18px)] text-right'
                          : 'left-[calc(100%+18px)] text-left'
                      } ${
                        equipped
                          ? 'bg-[#1A1509]/95 border-[#D4AF37]/70'
                          : unlocked
                            ? 'bg-[#110F0C]/90 border-[#D4AF37]/35'
                            : isNextTarget
                              ? 'bg-[#12141D]/90 border-amber-400/45'
                              : 'bg-[#0B0C10]/80 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 justify-between">
                        <span className="text-xs font-black text-[#FAF6E9] truncate">
                          {reward.name}
                        </span>
                        {reward.requiredTrophies === 500 && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-mono font-bold uppercase shrink-0">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            500 Milestone
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#A39E8E] mt-0.5 line-clamp-2">
                        {reward.description}
                      </p>
                      <div className="mt-1 text-[10px] font-mono font-bold uppercase">
                        {equipped ? (
                          <span className="text-emerald-400">Active in all games</span>
                        ) : unlocked ? (
                          <span className="text-[#FACC15]">Tap node to equip</span>
                        ) : (
                          <span className="text-slate-400">
                            Need {reward.requiredTrophies - user.trophies} more trophies
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Mobile Compact Label */}
                <div className="sm:hidden text-center mt-1 mb-2">
                  <div className="text-xs font-black text-[#FAF6E9]">{reward.name}</div>
                  <div className="text-[10px] font-mono text-[#A39E8E]">
                    {equipped
                      ? 'Equipped · Active in games'
                      : unlocked
                        ? 'Tap node to equip'
                        : `Need ${reward.requiredTrophies - user.trophies} more trophies`}
                  </div>
                </div>

                {/* Curved SVG Connector Path to Next Node */}
                {nextReward && (
                  <div className="relative h-20 sm:h-24 w-full pointer-events-none">
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="w-full h-full overflow-visible"
                    >
                      {/* Base dashed road */}
                      <path
                        d={`M ${xPct} 0 C ${xPct} 50, ${nextXPct} 50, ${nextXPct} 100`}
                        fill="none"
                        stroke="rgba(148, 163, 184, 0.22)"
                        strokeWidth="2.4"
                        strokeDasharray="4 4"
                        vectorEffect="non-scaling-stroke"
                      />
                      {/* Glowing golden progress road */}
                      {segmentPct > 0 && (
                        <path
                          d={`M ${xPct} 0 C ${xPct} 50, ${nextXPct} 50, ${nextXPct} 100`}
                          fill="none"
                          stroke="#FACC15"
                          strokeWidth="3"
                          strokeLinecap="round"
                          pathLength={100}
                          strokeDasharray={`${segmentPct} 100`}
                          vectorEffect="non-scaling-stroke"
                        />
                      )}
                    </svg>

                    {/* Intermediate Candy-Crush-style stepping dots */}
                    {segmentPct > 0 && segmentPct < 100 && (
                      <div
                        style={{
                          left: `${xPct + ((nextXPct - xPct) * segmentPct) / 100}%`,
                          top: `${segmentPct}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#FACC15] border-2 border-[#0B0A08] shadow-[0_0_12px_#FACC15]"
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Next Goal Footer Strip */}
        <div className="relative z-10 mt-6 pt-4 border-t border-[#2D281D] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[#A39E8E]">
            {nextMilestone
              ? `Next Milestone: ${nextMilestone.name} (${nextMilestone.requiredTrophies} Trophies)`
              : 'Every avatar on the Trophy Road is unlocked!'}
          </span>
          {nextMilestone && (
            <span className="font-mono font-bold text-[#FACC15]">
              {Math.ceil((nextMilestone.requiredTrophies - user.trophies) / TROPHIES_PER_WIN)} win
              {Math.ceil((nextMilestone.requiredTrophies - user.trophies) / TROPHIES_PER_WIN) === 1
                ? ''
                : 's'}{' '}
              to unlock
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
