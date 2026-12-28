import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  applyBall,
  type BallOutcomeInput,
  createInitialInnings,
} from '../engine/scoringEngine';
import type { InningsState, MatchConfig, MatchState } from '../types/match';

const DEFAULT_CONFIG: MatchConfig = {
  overs: 6,
  playersPerTeam: 11,
  teamAName: 'Team A',
  teamBName: 'Team B',
  teamAPlayers: Array.from({ length: 11 }, (_, i) => `Player A${i + 1}`),
  teamBPlayers: Array.from({ length: 11 }, (_, i) => `Player B${i + 1}`),
  battingFirst: 'A',
  rules: {
    wideRuns: 1,
    noBallRuns: 1,
    rebowlWide: true,
    rebowlNoBall: true,
    lastManBatting: false,
  },
};

const INITIAL_MATCH_STATE: MatchState = {
  id: 'match-default',
  config: DEFAULT_CONFIG,
  status: 'setup',
  firstInnings: null,
  secondInnings: null,
  targetScore: null,
  winner: undefined,
  winMargin: undefined,
  historyStack: [],
};

function createSnapshot(state: MatchState): Omit<MatchState, 'historyStack'> {
  return {
    id: state.id,
    config: state.config,
    status: state.status,
    firstInnings: state.firstInnings,
    secondInnings: state.secondInnings,
    targetScore: state.targetScore,
    winner: state.winner,
    winMargin: state.winMargin,
  };
}

function resolveSecondInningsResult(
  secondInnings: InningsState,
  targetScore: number,
  config: MatchConfig
): { isMatchOver: boolean; winner?: 'A' | 'B' | 'tie'; winMargin?: string } {
  const chasingTeam = secondInnings.battingTeam;
  const defendingTeam = secondInnings.bowlingTeam;
  const chasingName =
    chasingTeam === 'A' ? config.teamAName : config.teamBName;
  const defendingName =
    defendingTeam === 'A' ? config.teamAName : config.teamBName;

  if (secondInnings.totalRuns >= targetScore) {
    const maxWickets = config.rules.lastManBatting
      ? config.playersPerTeam
      : config.playersPerTeam - 1;
    const wicketsLeft = Math.max(1, maxWickets - secondInnings.totalWickets);
    return {
      isMatchOver: true,
      winner: chasingTeam,
      winMargin: `${chasingName} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`,
    };
  }

  if (secondInnings.isCompleted) {
    if (secondInnings.totalRuns === targetScore - 1) {
      return {
        isMatchOver: true,
        winner: 'tie',
        winMargin: 'Match Tied',
      };
    }
    const runsMargin = targetScore - 1 - secondInnings.totalRuns;
    return {
      isMatchOver: true,
      winner: defendingTeam,
      winMargin: `${defendingName} won by ${runsMargin} run${runsMargin === 1 ? '' : 's'}`,
    };
  }

  return { isMatchOver: false };
}

export interface MatchStore extends MatchState {
  startMatch: (config: MatchConfig) => void;
  recordBall: (input: BallOutcomeInput) => void;
  startSecondInnings: () => void;
  undoLastBall: () => void;
  swapStrike: () => void;
  resetMatch: () => void;
}

export const useMatchStore = create<MatchStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_MATCH_STATE,

      startMatch: (config: MatchConfig) => {
        const battingTeam = config.battingFirst;
        const bowlingTeam = battingTeam === 'A' ? 'B' : 'A';
        const battingPlayers =
          battingTeam === 'A' ? config.teamAPlayers : config.teamBPlayers;
        const bowlingPlayers =
          bowlingTeam === 'A' ? config.teamAPlayers : config.teamBPlayers;

        const firstInnings = createInitialInnings(
          battingTeam,
          bowlingTeam,
          battingPlayers,
          bowlingPlayers,
          1
        );

        set({
          id: `match-${Date.now()}`,
          config,
          status: 'first_innings',
          firstInnings,
          secondInnings: null,
          targetScore: null,
          winner: undefined,
          winMargin: undefined,
          historyStack: [],
        });
      },

      recordBall: (input: BallOutcomeInput) => {
        const state = get();
        if (
          state.status !== 'first_innings' &&
          state.status !== 'second_innings'
        ) {
          return;
        }

        const snapshot = createSnapshot(state);

        if (state.status === 'first_innings' && state.firstInnings) {
          const updatedInnings = applyBall(
            state.firstInnings,
            state.config,
            input
          );
          const isBreak = updatedInnings.isCompleted;
          set({
            firstInnings: updatedInnings,
            status: isBreak ? 'innings_break' : 'first_innings',
            targetScore: isBreak ? updatedInnings.totalRuns + 1 : null,
            historyStack: [...state.historyStack, snapshot].slice(-30),
          });
          return;
        }

        if (
          state.status === 'second_innings' &&
          state.secondInnings &&
          state.targetScore !== null
        ) {
          let updatedInnings = applyBall(
            state.secondInnings,
            state.config,
            input
          );
          const result = resolveSecondInningsResult(
            updatedInnings,
            state.targetScore,
            state.config
          );
          if (result.isMatchOver && !updatedInnings.isCompleted) {
            updatedInnings = { ...updatedInnings, isCompleted: true };
          }
          set({
            secondInnings: updatedInnings,
            status: result.isMatchOver ? 'completed' : 'second_innings',
            winner: result.winner,
            winMargin: result.winMargin,
            historyStack: [...state.historyStack, snapshot].slice(-30),
          });
        }
      },

      startSecondInnings: () => {
        const state = get();
        if (state.status !== 'innings_break' || !state.firstInnings) {
          return;
        }
        const battingTeam = state.firstInnings.bowlingTeam;
        const bowlingTeam = state.firstInnings.battingTeam;
        const battingPlayers =
          battingTeam === 'A'
            ? state.config.teamAPlayers
            : state.config.teamBPlayers;
        const bowlingPlayers =
          bowlingTeam === 'A'
            ? state.config.teamAPlayers
            : state.config.teamBPlayers;

        const secondInnings = createInitialInnings(
          battingTeam,
          bowlingTeam,
          battingPlayers,
          bowlingPlayers,
          2
        );

        set({
          secondInnings,
          status: 'second_innings',
          historyStack: [...state.historyStack, createSnapshot(state)].slice(-30),
        });
      },

      undoLastBall: () => {
        const state = get();
        if (state.historyStack.length === 0) {
          return;
        }
        const previous = state.historyStack[state.historyStack.length - 1];
        const nextHistory = state.historyStack.slice(0, -1);
        set({
          ...previous,
          winner: previous.status === 'completed' ? previous.winner : undefined,
          winMargin:
            previous.status === 'completed' ? previous.winMargin : undefined,
          historyStack: nextHistory,
        });
      },

      swapStrike: () => {
        const state = get();
        const activeKey =
          state.status === 'first_innings'
            ? 'firstInnings'
            : state.status === 'second_innings'
              ? 'secondInnings'
              : null;
        if (!activeKey) return;

        const activeInnings = state[activeKey];
        if (!activeInnings || activeInnings.isCompleted) return;

        const snapshot = createSnapshot(state);
        const nextStrikerId = activeInnings.nonStrikerId;
        const nextNonStrikerId = activeInnings.strikerId;
        const nextBatters = activeInnings.batters.map((b) => ({
          ...b,
          isOnStrike: b.id === nextStrikerId,
        }));

        set({
          [activeKey]: {
            ...activeInnings,
            strikerId: nextStrikerId,
            nonStrikerId: nextNonStrikerId,
            batters: nextBatters,
          },
          historyStack: [...state.historyStack, snapshot].slice(-30),
        });
      },

      resetMatch: () => {
        set({
          ...INITIAL_MATCH_STATE,
          id: `match-${Date.now()}`,
        });
      },
    }),
    {
      name: 'cricscore-match-storage',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<MatchStore>;
        return {
          ...currentState,
          ...persisted,
          config: {
            ...currentState.config,
            ...(persisted.config ?? {}),
            rules: {
              ...currentState.config.rules,
              ...(persisted.config?.rules ?? {}),
            },
          },
          historyStack: Array.isArray(persisted.historyStack)
            ? persisted.historyStack.slice(-30)
            : [],
        };
      },
    }
  )
);
