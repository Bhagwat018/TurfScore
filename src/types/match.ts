export interface MatchRules {
  wideRuns: number;
  noBallRuns: number;
  rebowlWide: boolean;
  rebowlNoBall: boolean;
  lastManBatting: boolean;
}

export interface MatchConfig {
  overs: number;
  playersPerTeam: number;
  teamAName: string;
  teamBName: string;
  teamAPlayers: string[];
  teamBPlayers: string[];
  battingFirst: 'A' | 'B';
  rules: MatchRules;
}

export type ExtraType = 'none' | 'wide' | 'no_ball' | 'bye' | 'leg_bye';

export type WicketType =
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'run_out'
  | 'stumped'
  | 'hit_wicket'
  | 'retired_hurt'
  | 'other';

export interface BallOutcome {
  id: string;
  over: number;
  ballInOver: number;
  isLegal: boolean;
  runs: number;
  extraType: ExtraType;
  extraRuns: number;
  isWicket: boolean;
  wicketType?: WicketType;
  batterId: string;
  nonStrikerId: string;
  bowlerId?: string;
  timestamp: number;
}

export interface BatterStats {
  id: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  wicketType?: WicketType;
  isOnStrike: boolean;
}

export interface BowlerStats {
  id: string;
  name: string;
  legalBalls: number;
  runsConceded: number;
  wickets: number;
  wides: number;
  noBalls: number;
}

export interface Partnership {
  batter1Id: string;
  batter2Id: string;
  runs: number;
  balls: number;
}

export interface InningsExtras {
  total: number;
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
}

export interface InningsState {
  inningsNumber: 1 | 2;
  battingTeam: 'A' | 'B';
  bowlingTeam: 'A' | 'B';
  totalRuns: number;
  totalWickets: number;
  legalBalls: number;
  extras: InningsExtras;
  batters: BatterStats[];
  bowlers: BowlerStats[];
  strikerId: string;
  nonStrikerId: string;
  nextBatterIndex: number;
  ballsHistory: BallOutcome[];
  partnerships: Partnership[];
  isCompleted: boolean;
}

export type MatchStatus =
  | 'setup'
  | 'first_innings'
  | 'innings_break'
  | 'second_innings'
  | 'completed';

export interface MatchState {
  id: string;
  config: MatchConfig;
  status: MatchStatus;
  firstInnings: InningsState | null;
  secondInnings: InningsState | null;
  targetScore: number | null;
  winner?: 'A' | 'B' | 'tie';
  winMargin?: string;
  historyStack: Omit<MatchState, 'historyStack'>[];
}
