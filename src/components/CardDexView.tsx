import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALIEN_CARDS } from '../data/aliens';
import { POKEMON_CARDS } from '../data/pokemon';
import { MARVEL_CARDS } from '../data/marvel';
import { DECK_REGISTRY } from '../data/decks';
import type { DeckType } from '../types/game';
import { AlienCardView } from './AlienCardView';
import { PokemonCardView } from './PokemonCardView';
import { MarvelCardView } from './MarvelCardView';

interface CardDexViewProps {
  initialDeck?: DeckType;
  onDeckChange?: (deck: DeckType) => void;
}

export const CardDexView: React.FC<CardDexViewProps> = ({
  initialDeck = 'pokemon',
  onDeckChange,
}) => {
  const [deck, setDeck] = useState<DeckType>(initialDeck);
  const [query, setQuery] = useState('');

  const switchDeck = (next: DeckType) => {
    setDeck(next);
    setQuery('');
    onDeckChange?.(next);
  };

  const filteredAliens = useMemo(() => {
    if (deck !== 'ben10') return [];
    const q = query.trim().toLowerCase();
    if (!q) return ALIEN_CARDS;
    return ALIEN_CARDS.filter(
      (c) => c.name.toLowerCase().includes(q) || String(c.id) === q
    );
  }, [deck, query]);

  const filteredPokemon = useMemo(() => {
    if (deck !== 'pokemon') return [];
    const q = query.trim().toLowerCase();
    if (!q) return POKEMON_CARDS;
    return POKEMON_CARDS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        String(c.dex) === q ||
        String(c.id) === q
    );
  }, [deck, query]);

  const filteredMarvel = useMemo(() => {
    if (deck !== 'marvel') return [];
    const q = query.trim().toLowerCase();
    if (!q) return MARVEL_CARDS;
    return MARVEL_CARDS.filter(
      (c) => c.name.toLowerCase().includes(q) || String(c.id) === q
    );
  }, [deck, query]);

  const isPoke = deck === 'pokemon';
  const isMarvel = deck === 'marvel';
  const count = isPoke
    ? filteredPokemon.length
    : isMarvel
      ? filteredMarvel.length
      : filteredAliens.length;

  return (
    <div className="space-y-5">
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b ${
          isPoke || isMarvel ? 'border-slate-700' : 'border-[#373737]'
        }`}
      >
        <div>
          <div
            className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${
              isPoke ? 'text-amber-300' : isMarvel ? 'text-[#38BDF8]' : 'text-[#91FF16]'
            }`}
          >
            {isPoke
              ? 'Pokédex Battle Archive'
              : isMarvel
                ? 'Stark Battle Archive'
                : 'Omnitrix DNA Archive'}
          </div>
          <h2 className="text-lg font-black text-white tracking-tight uppercase">
            {isPoke
              ? `60 Pokémon Deck (${count})`
              : isMarvel
                ? `64 Marvel Deck (${count})`
                : `60 Alien Deck (${count})`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Scalable Deck Switcher */}
          <div className="flex flex-wrap gap-1 rounded-lg bg-[#0A0E16] border border-slate-700 p-0.5">
            {DECK_REGISTRY.map((item) => {
              const active = deck === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchDeck(item.id)}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-black uppercase tracking-wider cursor-pointer transition ${
                    active
                      ? item.id === 'pokemon'
                        ? 'bg-[#EF4444] text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                        : item.id === 'marvel'
                        ? 'bg-[#38BDF8] text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                        : item.id === 'ben10'
                        ? 'bg-[#91FF16] text-[#141615]'
                        : 'bg-slate-100 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item.name} ({item.cardCount})
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search
              className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                isPoke ? 'text-amber-300' : isMarvel ? 'text-[#38BDF8]' : 'text-[#91FF16]'
              }`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isPoke
                  ? 'Search Pokémon or dex #...'
                  : isMarvel
                    ? 'Search hero or #...'
                    : 'Search DNA or #...'
              }
              className={`w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg text-xs text-white font-semibold focus:outline-none transition ${
                isPoke
                  ? 'bg-[#0F172A] border border-slate-600 placeholder-slate-500 focus:border-amber-300'
                  : isMarvel
                    ? 'bg-[#0F172A] border border-slate-600 placeholder-slate-500 focus:border-[#38BDF8]'
                    : 'bg-[#222222] border border-[#6E6E6E] placeholder-[#6E6E6E] focus:border-[#91FF16]'
              }`}
            />
          </div>
        </div>
      </div>

      {count === 0 ? (
        <div className="rounded-xl bg-black/30 border border-slate-700 p-10 text-center text-xs text-slate-400">
          No {isPoke ? 'Pokémon' : isMarvel ? 'Marvel' : 'DNA'} records matched &ldquo;{query}&rdquo;.
        </div>
      ) : isPoke ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredPokemon.map((pokemon) => (
            <PokemonCardView key={pokemon.id} pokemon={pokemon} compact lazyImage />
          ))}
        </div>
      ) : isMarvel ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredMarvel.map((hero) => (
            <MarvelCardView key={hero.id} hero={hero} compact lazyImage />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredAliens.map((alien) => (
            <AlienCardView key={alien.id} alien={alien} compact lazyImage />
          ))}
        </div>
      )}
    </div>
  );
};
