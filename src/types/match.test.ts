import { describe, expect, it } from 'vitest';
import type { MatchConfig, MatchState } from './match';

describe('Match types', () => {
  it('allows creating a valid MatchConfig and MatchState', () => {
    const config: MatchConfig = {
      overs: 6,
      playersPerTeam: 8,
      teamAName: 'Turf Kings',
      teamBName: 'Gully Strikers',
      teamAPlayers: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
      teamBPlayers: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'],
      battingFirst: 'A',
      rules: {
        wideRuns: 1,
        noBallRuns: 1,
        rebowlWide: true,
        rebowlNoBall: true,
        lastManBatting: false,
      },
    };

    const state: MatchState = {
      id: 'match-1',
      config,
      status: 'setup',
      firstInnings: null,
      secondInnings: null,
      targetScore: null,
      historyStack: [],
    };

    expect(state.status).toBe('setup');
    expect(state.config.overs).toBe(6);
  });
});
