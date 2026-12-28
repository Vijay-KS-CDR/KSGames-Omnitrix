import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  KeyRound,
  Save,
  Swords,
  Trophy,
  User,
} from 'lucide-react';
import type { AuthUser } from './AuthView';
import { AvatarBadge } from './AvatarBadge';
import { AVATAR_REWARDS, getAvatarById, TROPHIES_PER_WIN } from '../data/avatars';

interface ProfileViewProps {
  user: AuthUser;
  onUpdateProfile: (updates: Partial<AuthUser>) => void;
  onOpenRewards: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateProfile,
  onOpenRewards,
}) => {
  const [name, setName] = useState(user.name);
  const [nameMsg, setNameMsg] = useState<string | null>(null);
  const [nameErr, setNameErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);

  const activeAvatar = getAvatarById(user.avatarId);
  const unlockedAvatars = AVATAR_REWARDS.filter((a) => user.trophies >= a.requiredTrophies);
  const winRate =
    user.matchesPlayed > 0 ? Math.round((user.wins / user.matchesPlayed) * 100) : 0;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setNameMsg(null);
    setNameErr(null);
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 24) {
      setNameErr('Name must be between 1 and 24 characters.');
      return;
    }
    onUpdateProfile({ name: trimmed });
    setNameMsg('Profile name updated.');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);

    if (user.password && currentPassword !== user.password) {
      setPwdErr('Current password is incorrect.');
      return;
    }
    if (newPassword.length < 4) {
      setPwdErr('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdErr('New passwords do not match.');
      return;
    }

    onUpdateProfile({ password: newPassword });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwdMsg('Password updated locally (ready for DB sync).');
  };

  return (
    <div className="max-w-5xl mx-auto pt-3 sm:pt-6 pb-8 space-y-6">
      {/* Top Profile Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/70 via-[#6E5619]/45 to-[#D4AF37]/50 shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
      >
        <div className="omni-chamfer bg-gradient-to-b from-[#16130E] via-[#100F0C] to-[#0B0A08] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <AvatarBadge avatarId={user.avatarId} size="xl" />
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#070605] border border-[#D4AF37]/35 text-[10px] font-mono font-bold uppercase tracking-wider text-[#E5C158] mb-1">
                {activeAvatar.name}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF6E9]">
                {user.name}
              </h2>
              <p className="text-xs font-mono text-[#A39E8E]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRewards}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F2D16B] via-[#D4AF37] to-[#B5891C] text-[#0B0A08] font-black text-xs uppercase tracking-[0.14em] cursor-pointer hover:brightness-105 transition shadow-[0_6px_20px_rgba(212,175,55,0.25)] self-start sm:self-auto"
          >
            <Gift className="w-4 h-4" />
            Rewards & Avatars
          </button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            icon: Trophy,
            label: 'Trophy Points',
            value: user.trophies,
            sub: `+${TROPHIES_PER_WIN} per win`,
            color: 'text-[#FACC15]',
          },
          {
            icon: Award,
            label: 'Total Wins',
            value: user.wins,
            sub: `${winRate}% win rate`,
            color: 'text-emerald-400',
          },
          {
            icon: Swords,
            label: 'Matches Played',
            value: user.matchesPlayed,
            sub: 'Completed games',
            color: 'text-sky-400',
          },
          {
            icon: Gift,
            label: 'Unlocked Avatars',
            value: `${unlockedAvatars.length} / ${AVATAR_REWARDS.length}`,
            sub: 'Equip below or in Rewards',
            color: 'text-[#E5C158]',
          },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <div
            key={label}
            className="rounded-2xl bg-[#110F0C] border border-[#D4AF37]/25 p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                {label}
              </span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className={`text-2xl font-black font-mono ${color}`}>{value}</div>
            <div className="text-[11px] text-slate-500">{sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Avatar Selector */}
      <div className="rounded-2xl bg-[#110F0C] border border-[#D4AF37]/25 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-[#FAF6E9]">
              Equipped Avatar
            </h3>
            <p className="text-xs text-[#A39E8E]">
              Your equipped avatar appears in your profile, lobby, and live game rooms.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRewards}
            className="text-xs font-bold text-[#D4AF37] hover:underline cursor-pointer"
          >
            View All Milestones
          </button>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          {unlockedAvatars.map((av) => {
            const isEquipped = user.avatarId === av.id;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => onUpdateProfile({ avatarId: av.id })}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition cursor-pointer ${
                  isEquipped
                    ? 'bg-[#1D180E] border-[#D4AF37] text-[#FAF6E9] shadow-[0_0_14px_rgba(212,175,55,0.22)]'
                    : 'bg-[#080705] border-slate-800 text-slate-300 hover:border-[#D4AF37]/50'
                }`}
              >
                <AvatarBadge avatarId={av.id} size="sm" />
                <div className="text-left">
                  <div className="text-xs font-bold">{av.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {isEquipped ? 'Equipped' : 'Click to equip'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Edit Name & Change Password Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Profile Name */}
        <form
          onSubmit={handleSaveName}
          className="rounded-2xl bg-[#110F0C] border border-[#D4AF37]/25 p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-black uppercase tracking-wider text-[#FAF6E9]">
              Player Name
            </h3>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9]"
            />
          </div>

          {nameErr && (
            <div className="text-xs font-semibold text-red-400">{nameErr}</div>
          )}
          {nameMsg && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {nameMsg}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F2D16B] to-[#C29422] text-[#0B0A08] font-black text-xs uppercase tracking-wider cursor-pointer hover:brightness-105 transition"
          >
            <Save className="w-3.5 h-3.5" />
            Save Name
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl bg-[#110F0C] border border-[#D4AF37]/25 p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-sm font-black uppercase tracking-wider text-[#FAF6E9]">
                Change Password
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
            >
              {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPasswords ? 'Hide' : 'Show'}
            </button>
          </div>

          {user.password && (
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1">
                Current Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9]"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1">
              New Password
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1">
              Confirm New Password
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9]"
            />
          </div>

          {pwdErr && (
            <div className="text-xs font-semibold text-red-400">{pwdErr}</div>
          )}
          {pwdMsg && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {pwdMsg}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1C1810] border border-[#D4AF37]/50 text-[#F2D16B] font-black text-xs uppercase tracking-wider cursor-pointer hover:bg-[#262015] transition"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};
