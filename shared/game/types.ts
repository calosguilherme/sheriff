export type RoomVisibility = 'public' | 'private';

export interface Player {
  id: string;
  name: string;
  coins: number;
  role: 'merchant' | 'sheriff';
  hand: Good[];
  bag: Good[];
  stall: Good[];
  declaration?: Declaration;
  bribe?: Bribe;
  sheriffCount: number;
  isReady: boolean;
  isBot: boolean;
  color?: string;
}

export interface Good {
  id: string;
  name: string;
  type: 'legal' | 'illegal';
  value: number;
  penalty: number;
  description: string;
  royalConvertsToGoodId?: string;
  royalConvertsToCount?: number;
}

export interface Declaration {
  quantity: number;
  declaredGoodId: string;
}

export interface Bribe {
  gold?: number;
  goodIds?: string[];
  bagPromiseGoodIds?: string[];
  promise?: string;
}

export interface RoomSettings {
  royalGoodsEnabled: boolean;
  handSize7: boolean;
  inspectionTimeLimitEnabled: boolean;
  loadingTimeLimitMinutes: number;
  declarationTimeLimitMinutes: number;
}

export interface Room {
  id: string;
  visibility: RoomVisibility;
  code?: string;
  players: Player[];
  hostId: string;
  started: boolean;
  currentMatch?: Match;
  settings: RoomSettings;
}

export interface FiscalStance {
  decision: 'inspect' | 'letPass';
  acceptBribe: boolean;
}

export interface Match {
  id: string;
  round: number;
  phase: GamePhase;
  sheriffIds: string[];
  sheriffRotationsRequired: number;
  players: Player[];
  deck: Good[];
  discard: Good[];
  actions: MatchAction[];
  finished: boolean;
  voteKick?: VoteKick;
  chat: ChatMessage[];
  handSize: number;
  phaseDeadline?: number;
  isSixPlayerVariant: boolean;
  fiscalPairings?: string[][];
  fiscalRoundIndex?: number;
  spoils?: { gold: number; goods: Good[] };
  pendingFiscalDecisions?: Record<string, Record<string, FiscalStance>>;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: 'merchant' | 'sheriff';
  text: string;
  round: number;
  timestamp: number;
}

export interface VoteKick {
  targetPlayerId: string;
  initiatorId: string;
  votes: Record<string, 'yes' | 'no'>;
  eligibleVoterIds: string[];
  deadline: number;
}

export type GamePhase =
  | 'transaction'
  | 'loading'
  | 'declaration'
  | 'inspection'
  | 'roundEnd';

export interface InspectionActionPayload {
  declaration: Declaration;
  decision: 'inspect' | 'letPass';
  honest?: boolean;
  toStall: Good[];
  confiscated: Good[];
  sheriffPaysToMerchant: number;
  merchantPaysToSheriff: number;
  bribeAccepted: boolean;
  bribeSettlement?: {
    gold?: number;
    deliveredStallGoodIds?: string[];
    deliveredBagGoodIds?: string[];
    unfulfilledBagPromiseGoodIds?: string[];
  };
}

export interface MatchAction {
  playerId: string;
  type: 'declare' | 'inspect' | 'pass' | 'bribe' | 'voteKickStart' | 'voteKickResolved';
  payload?: Record<string, unknown>;
  round: number;
  timestamp: number;
}
