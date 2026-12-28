import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, KeyRound, LogIn, Mail, Sparkles, User, UserPlus } from 'lucide-react';
import { BrandEmblem } from './BrandEmblem';

export interface AuthUser {
  name: string;
  email: string;
  trophies: number;
  wins: number;
  matchesPlayed: number;
  avatarId: string;
  password?: string;
}

interface AuthViewProps {
  onAuthSuccess: (user: AuthUser) => void;
}

type AuthMode = 'login' | 'signup';

export const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    if (mode === 'signup') {
      if (!trimmedName) {
        setError('Please enter a display name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      onAuthSuccess({
        name: trimmedName,
        email: trimmedEmail,
        trophies: 0,
        wins: 0,
        matchesPlayed: 0,
        avatarId: 'grandpa_max',
        password,
      });
      return;
    }

    const fallbackName = trimmedEmail.split('@')[0] || 'Player';
    onAuthSuccess({
      name: fallbackName,
      email: trimmedEmail,
      trophies: 0,
      wins: 0,
      matchesPlayed: 0,
      avatarId: 'rookie',
      password,
    });
  };

  const handleGuestContinue = () => {
    const guestTag = `Player-${Math.floor(100 + Math.random() * 900)}`;
    onAuthSuccess({
      name: guestTag,
      email: 'guest@ksgames.local',
      trophies: 0,
      wins: 0,
      matchesPlayed: 0,
      avatarId: 'rookie',
    });
  };

  return (
    <div className="max-w-md mx-auto pt-4 sm:pt-10 pb-8">
      {/* Header Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="text-center mb-6 space-y-2.5"
      >
        <div className="flex justify-center">
          <BrandEmblem size="lg" />
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#E5C158]">
          <Sparkles className="w-3.5 h-3.5" />
          KSGames Portal
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF6E9] uppercase">
          {mode === 'login' ? 'Player Sign In' : 'Create Account'}
        </h2>
        <p className="text-xs text-[#A39E8E]">
          {mode === 'login'
            ? 'Sign in to access the KSGames arcade and live battle rooms.'
            : 'Register your gamer profile to enter the KSGames arcade.'}
        </p>
      </motion.div>

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/65 via-[#6E5619]/45 to-[#D4AF37]/50 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
      >
        <div className="omni-chamfer bg-gradient-to-b from-[#14120E] via-[#100F0C] to-[#0B0A08] p-5 sm:p-6 space-y-5">
          {/* Login / Sign Up Switcher */}
          <div className="relative grid grid-cols-2 rounded-xl bg-[#070605] border border-[#D4AF37]/25 p-1">
            {(['login', 'signup'] as AuthMode[]).map((tabKey) => {
              const active = mode === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => switchMode(tabKey)}
                  className={`relative z-10 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                    active ? 'text-[#0B0A08]' : 'text-[#A39E8E] hover:text-[#FAF6E9]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#F0D175] to-[#C89B2B] shadow-[0_0_18px_rgba(212,175,55,0.35)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {tabKey === 'login' ? (
                      <>
                        <LogIn className="w-3.5 h-3.5" />
                        Login
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        Sign Up
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Display Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#D4AF37]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      maxLength={24}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Xytrix"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9] placeholder:text-slate-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#D4AF37]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player@ksgames.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9] placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#D4AF37]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9] placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#D4AF37]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#070605] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none text-sm text-[#FAF6E9] placeholder:text-slate-500"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/40 px-3.5 py-2.5 text-xs font-semibold text-red-300">
                  {error}
                </div>
              )}

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F2D16B] via-[#D4AF37] to-[#B5891C] hover:brightness-105 text-[#0B0A08] font-black text-xs sm:text-sm uppercase tracking-[0.16em] transition-all cursor-pointer shadow-[0_6px_24px_rgba(212,175,55,0.28)]"
              >
                {mode === 'login' ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Create Account
                  </>
                )}
              </motion.button>
            </motion.form>
          </AnimatePresence>

          <div className="pt-2 border-t border-[#2D281D] flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleGuestContinue}
              className="text-xs font-bold text-[#D4AF37] hover:text-[#F2D16B] hover:underline cursor-pointer transition"
            >
              Continue as Guest
            </button>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Frontend Preview Mode · Auth Backend Coming Soon
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
