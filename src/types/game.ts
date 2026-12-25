export type StatKey = 'power' | 'speed' | 'brain' | 'transformTime' | 'rank';
export type PowerCardType = 'double' | 'switch' | 'shield';

export interface PublicPlayer {
  id: string;
  name: string;
  seatOrder: number;
  cardCount: number;
  connected: boolean;
  powerCardUsed: boolean;
  powerCardArmed: boolean;
}

export interface MyPlayerState {
  id: string;
  name: string;
  seatOrder: number;
  cardCount: number;
  powerCard: PowerCardType | null;
  powerCardUsed: boolean;
  powerCardArmed: boolean;
  hand: number[];
}

export interface PlayedCardSummary {
  user_id: string;
  username: string;
  card_id: number;
  card_name: string;
  base_value: number;
  effective_value: number;
  power_used: PowerCardType | null;
}

export interface RoundRecord {
  round_number: number;
  picker_user_id: string;
  stat_chosen: StatKey;
  winner_user_id: string | null;
  was_tie: boolean;
  switch_active: boolean;
  pot_size: number;
  played_cards: PlayedCardSummary[];
}

export interface RoomSummary {
  roomId: string;
  status: 'waiting' | 'playing' | 'finished';
  playerCount: number;
  maxPlayers: number;
  hostName: string;
}

export interface GameState {
  roomId: string;
  status: 'waiting' | 'playing' | 'finished';
  maxPlayers: number;
  currentTurnPlayerId: string | null;
  turnEndsAt: string | null;
  tiePotCount: number;
  roundNumber: number;
  startedAt: string | null;
  endsAt: string | null;
  lobbyWaitEndsAt: string | null;
  winnerId: string | null;
  rounds: RoundRecord[];
  players: PublicPlayer[];
  me: MyPlayerState | null;
}
