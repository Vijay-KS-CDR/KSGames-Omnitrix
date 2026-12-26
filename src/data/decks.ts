import { ALIEN_CARDS, ALIEN_MAP, type AlienCard } from './aliens';
import { POKEMON_CARDS, POKEMON_MAP, type PokemonCard } from './pokemon';
import type { DeckType, StatKey } from '../types/game';

export type AnyCard = AlienCard | PokemonCard;

export interface DeckMeta {
  id: DeckType;
  name: string;
  shortLabel: string;
  subtitle: string;
  cardCount: number;
  statsSummary: string;
  previewImage: string;
  accentHex: string;
  badgeClass: string;
  selectedCardClass: string;
  selectedTextClass: string;
  joinButtonClass: string;
}

export const DECK_REGISTRY: DeckMeta[] = [
  {
    id: 'ben10',
    name: 'Ben 10',
    shortLabel: 'BEN 10',
    subtitle: '60 DNA Cards',
    cardCount: ALIEN_CARDS.length,
    statsSummary: 'Power • Speed • Brain • Transform • Rank',
    previewImage: '/cards/alien_x.png',
    accentHex: '#91FF16',
    badgeClass: 'bg-[#172617] border-[#91FF16]/50 text-[#91FF16]',
    selectedCardClass: 'border-[#91FF16] bg-[#162116] shadow-[0_0_20px_rgba(145,255,22,0.18)]',
    selectedTextClass: 'text-[#91FF16]',
    joinButtonClass: 'bg-[#91FF16] hover:bg-[#3BFF00] text-[#141615]',
  },
  {
    id: 'pokemon',
    name: 'Pokémon',
    shortLabel: 'POKÉMON',
    subtitle: '60 Pokémon Cards',
    cardCount: POKEMON_CARDS.length,
    statsSummary: 'HP • Atk • Def • SpA • SpD • Spd • Rank',
    previewImage: '/pokcards/charizard.png',
    accentHex: '#FACC15',
    badgeClass: 'bg-red-950/70 border-red-500/60 text-amber-300',
    selectedCardClass: 'border-red-500 bg-[#22161E] shadow-[0_0_20px_rgba(239,68,68,0.22)]',
    selectedTextClass: 'text-amber-300',
    joinButtonClass: 'bg-red-600 hover:bg-red-500 text-white',
  },
];

export const DECK_META_MAP = new Map<DeckType, DeckMeta>(DECK_REGISTRY.map((d) => [d.id, d]));

export function getDeckMeta(deckType: DeckType): DeckMeta {
  return DECK_META_MAP.get(deckType) ?? DECK_REGISTRY[0];
}

export function getDeckCards(deckType: DeckType): AnyCard[] {
  return deckType === 'pokemon' ? POKEMON_CARDS : ALIEN_CARDS;
}

export function getDeckCard(deckType: DeckType, cardId: number): AnyCard | undefined {
  return deckType === 'pokemon' ? POKEMON_MAP.get(cardId) : ALIEN_MAP.get(cardId);
}

export function getCardNumberLabel(deckType: DeckType, card: AnyCard): string {
  if (deckType === 'pokemon' && 'dex' in card) {
    return `#${String(card.dex).padStart(3, '0')}`;
  }
  return `DNA-${String(card.id).padStart(2, '0')}`;
}

export function isLowerWinsStat(deckType: DeckType, stat: StatKey): boolean {
  if (deckType === 'pokemon') return stat === 'rank';
  return stat === 'transformTime' || stat === 'rank';
}

export function formatStatLabel(stat: StatKey): string {
  switch (stat) {
    case 'transformTime':
      return 'TRANSFORM';
    case 'spAttack':
      return 'SP. ATK';
    case 'spDefense':
      return 'SP. DEF';
    default:
      return stat.toUpperCase();
  }
}

export function formatStatValue(stat: StatKey, val: number): string {
  if (stat === 'transformTime') return `${val.toFixed(1)}s`;
  if (stat === 'rank') return `#${val}`;
  return String(val);
}

export function getStatBarPercent(deckType: DeckType, stat: StatKey, val: number): number {
  if (stat === 'transformTime') {
    return Math.max(12, Math.min(100, ((6 - val) / 5) * 100));
  }
  if (stat === 'rank') {
    if (deckType === 'pokemon') {
      return Math.max(10, Math.min(100, ((20 - val) / 19) * 100));
    }
    return Math.max(8, Math.min(100, ((61 - val) / 60) * 100));
  }
  if (deckType === 'pokemon') {
    const max = stat === 'defense' ? 150 : 160;
    return Math.min(100, (val / max) * 100);
  }
  return Math.min(100, val);
}
