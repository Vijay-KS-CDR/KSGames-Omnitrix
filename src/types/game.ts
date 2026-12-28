export type DeckType = 'ben10' | 'pokemon' | 'marvel';

export type Ben10StatKey = 'power' | 'speed' | 'brain' | 'transformTime' | 'rank';
export type PokemonStatKey =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'spAttack'
  | 'spDefense'
  | 'speed'
  | 'rank';
export type MarvelStatKey =
  | 'power'
  | 'strength'
  | 'speed'
  | 'durability'
  | 'intelligence'
  | 'combat'
  | 'rank';

export type StatKey = Ben10StatKey | PokemonStatKey | MarvelStatKey;

export interface PublicPlayer {
  id: string;
  name: string;
  avatarId?: string;
  seatOrder: number;
  cardCount: number;
  connected: boolean;
}

export interface MyPlayerState {
  id: string;
  name: string;
  avatarId?: string;
  seatOrder: number;
  cardCount: number;
  hand: number[];
}

export interface PlayedCardSummary {
  user_id: string;
  username: string;
  card_id: number;
  card_name: string;
  base_value: number;
  effective_value: number;
}

export interface RoundRecord {
  round_number: number;
  picker_user_id: string;
  stat_chosen: StatKey;
  winner_user_id: string | null;
  was_tie: boolean;
  pot_size: number;
  played_cards: PlayedCardSummary[];
}

export interface RoomSummary {
  roomId: string;
  deckType: DeckType;
  hasPassword: boolean;
  status: 'waiting' | 'playing' | 'finished';
  playerCount: number;
  maxPlayers: number;
  hostName: string;
  autoCloseAt: string | null;
}

export interface GameState {
  roomId: string;
  deckType: DeckType;
  hasPassword: boolean;
  status: 'waiting' | 'playing' | 'finished';
  maxPlayers: number;
  currentTurnPlayerId: string | null;
  turnEndsAt: string | null;
  tiePotCount: number;
  roundNumber: number;
  startedAt: string | null;
  endsAt: string | null;
  lobbyWaitEndsAt: string | null;
  autoCloseAt: string | null;
  winnerId: string | null;
  rounds: RoundRecord[];
  players: PublicPlayer[];
  me: MyPlayerState | null;
}
