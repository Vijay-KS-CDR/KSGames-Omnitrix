import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALIEN_CARDS } from '../data/aliens';
import { AlienCardView } from './AlienCardView';

export const CardDexView: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALIEN_CARDS;
    return ALIEN_CARDS.filter(
      (c) => c.name.toLowerCase().includes(q) || String(c.id) === q
    );
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#373737]">
        <div>
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#91FF16]">
            Omnitrix DNA Archive
          </div>
          <h2 className="text-lg font-black text-white tracking-tight uppercase">
            60 Alien Deck ({filtered.length})
          </h2>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-[#91FF16] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search DNA or #..."
            className="w-full sm:w-60 pl-9 pr-3 py-2 rounded-lg bg-[#222222] border border-[#6E6E6E] text-xs text-white placeholder-[#6E6E6E] font-semibold focus:outline-none focus:border-[#91FF16] transition"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#222222] border border-[#373737] p-10 text-center text-xs text-[#AAAAAA]">
          No DNA records matched &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((alien) => (
            <AlienCardView key={alien.id} alien={alien} compact lazyImage />
          ))}
        </div>
      )}
    </div>
  );
};
