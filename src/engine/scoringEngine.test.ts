import { describe, expect, it } from 'vitest';
import {
  applyBall,
  calculateMatchMetrics,
  createInitialInnings,
  formatOvers,
} from './scoringEngine';
import type { MatchConfig } from '../types/match';

const makeConfig = (overrides?: Partial<MatchConfig>): MatchConfig => ({
  overs: 2,
  playersPerTeam: 4,
  teamAName: 'Alpha',
  teamBName: 'Beta',
  teamAPlayers: ['A1', 'A2', 'A3', 'A4'],
  teamBPlayers: ['B1', 'B2', 'B3', 'B4'],
  battingFirst: 'A',
  rules: {
    wideRuns: 1,
    noBallRuns: 1,
    rebowlWide: true,
    rebowlNoBall: true,
    lastManBatting: false,
  },
  ...overrides,
});

describe('formatOvers', () => {
  it('formats legal balls as overs.balls', () => {
    expect(formatOvers(0)).toBe('0.0');
    expect(formatOvers(1)).toBe('0.1');
    expect(formatOvers(6)).toBe('1.0');
    expect(formatOvers(11)).toBe('1.5');
    expect(formatOvers(12)).toBe('2.0');
  });
});

describe('createInitialInnings', () => {
  it('initializes striker at index 0, non-striker at index 1, and nextBatterIndex at 2', () => {
    const innings = createInitialInnings('A', 'B', ['A1', 'A2', 'A3', 'A4'], ['B1', 'B2']);
    expect(innings.strikerId).toBe('A-batter-0');
    expect(innings.nonStrikerId).toBe('A-batter-1');
    expect(innings.nextBatterIndex).toBe(2);
    expect(innings.batters[0].isOnStrike).toBe(true);
    expect(innings.batters[1].isOnStrike).toBe(false);
    expect(innings.partnerships).toHaveLength(1);
    expect(innings.isCompleted).toBe(false);
  });
});

describe('applyBall', () => {
  it('handles dot, 1, 2, 3, 4, 5, 6 and rotates strike on odd runs', () => {
    const config = makeConfig({ overs: 5 });
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    // Dot ball
    innings = applyBall(innings, config, { runs: 0 });
    expect(innings.totalRuns).toBe(0);
    expect(innings.legalBalls).toBe(1);
    expect(innings.strikerId).toBe('A-batter-0');

    // 1 run -> rotates strike
    innings = applyBall(innings, config, { runs: 1 });
    expect(innings.totalRuns).toBe(1);
    expect(innings.strikerId).toBe('A-batter-1');

    // 4 runs -> no rotation, increments fours
    innings = applyBall(innings, config, { runs: 4 });
    expect(innings.totalRuns).toBe(5);
    expect(innings.strikerId).toBe('A-batter-1');
    expect(innings.batters[1].fours).toBe(1);

    // 6 runs -> no rotation, increments sixes
    innings = applyBall(innings, config, { runs: 6 });
    expect(innings.totalRuns).toBe(11);
    expect(innings.batters[1].sixes).toBe(1);

    // 3 runs -> rotates strike
    innings = applyBall(innings, config, { runs: 3 });
    expect(innings.totalRuns).toBe(14);
    expect(innings.strikerId).toBe('A-batter-0');
  });

  it('rotates strike at the end of an over (6 legal balls)', () => {
    const config = makeConfig({ overs: 5 });
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    for (let i = 0; i < 6; i++) {
      innings = applyBall(innings, config, { runs: 0 });
    }
    expect(innings.legalBalls).toBe(6);
    expect(innings.strikerId).toBe('A-batter-1');
    expect(innings.nonStrikerId).toBe('A-batter-0');
  });

  it('handles wide and no-ball without consuming a legal ball when rebowl is true', () => {
    const config = makeConfig();
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    innings = applyBall(innings, config, { runs: 0, extraType: 'wide' });
    expect(innings.totalRuns).toBe(1);
    expect(innings.legalBalls).toBe(0);
    expect(innings.extras.wides).toBe(1);
    expect(innings.strikerId).toBe('A-batter-0');

    // Wide + 1 extra run -> rotates strike
    innings = applyBall(innings, config, { runs: 0, extraType: 'wide', extraRuns: 1 });
    expect(innings.totalRuns).toBe(3);
    expect(innings.legalBalls).toBe(0);
    expect(innings.strikerId).toBe('A-batter-1');

    // No ball + 4 off the bat
    innings = applyBall(innings, config, { runs: 4, extraType: 'no_ball' });
    expect(innings.totalRuns).toBe(8);
    expect(innings.legalBalls).toBe(0);
    expect(innings.extras.noBalls).toBe(1);
    expect(innings.batters[1].runs).toBe(4);
  });

  it('handles bye and leg-bye as legal deliveries without crediting batter runs', () => {
    const config = makeConfig();
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    innings = applyBall(innings, config, { runs: 1, extraType: 'bye' });
    expect(innings.totalRuns).toBe(1);
    expect(innings.legalBalls).toBe(1);
    expect(innings.extras.byes).toBe(1);
    expect(innings.batters[0].runs).toBe(0);
    expect(innings.strikerId).toBe('A-batter-1');

    innings = applyBall(innings, config, { runs: 2, extraType: 'leg_bye' });
    expect(innings.totalRuns).toBe(3);
    expect(innings.legalBalls).toBe(2);
    expect(innings.extras.legByes).toBe(2);
    expect(innings.strikerId).toBe('A-batter-1');
  });

  it('handles wickets, auto-selects next batter, and ends innings when all out', () => {
    const config = makeConfig({ playersPerTeam: 4 });
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    // Wicket 1 -> A3 comes in
    innings = applyBall(innings, config, { runs: 0, isWicket: true, wicketType: 'bowled' });
    expect(innings.totalWickets).toBe(1);
    expect(innings.batters[0].isOut).toBe(true);
    expect(innings.strikerId).toBe('A-batter-2');
    expect(innings.nextBatterIndex).toBe(3);
    expect(innings.isCompleted).toBe(false);

    // Wicket 2 -> A4 comes in
    innings = applyBall(innings, config, { runs: 0, isWicket: true, wicketType: 'caught' });
    expect(innings.totalWickets).toBe(2);
    expect(innings.strikerId).toBe('A-batter-3');
    expect(innings.nextBatterIndex).toBe(4);
    expect(innings.isCompleted).toBe(false);

    // Wicket 3 -> All out (playersPerTeam - 1 = 3)
    innings = applyBall(innings, config, { runs: 0, isWicket: true, wicketType: 'lbw' });
    expect(innings.totalWickets).toBe(3);
    expect(innings.isCompleted).toBe(true);
  });

  it('ends innings when overs limit is reached', () => {
    const config = makeConfig({ overs: 1 });
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    for (let i = 0; i < 6; i++) {
      innings = applyBall(innings, config, { runs: 1 });
    }
    expect(innings.legalBalls).toBe(6);
    expect(innings.isCompleted).toBe(true);
  });
});

describe('calculateMatchMetrics', () => {
  it('computes crr, rrr, projectedScore, and contextual insights', () => {
    const config = makeConfig({ overs: 2, playersPerTeam: 4 });
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers, 2);

    // 11 balls bowled, 20 runs scored, target 24 -> 4 runs needed off 1 ball
    for (let i = 0; i < 11; i++) {
      innings = applyBall(innings, config, { runs: i < 9 ? 2 : 1 });
    }

    const metrics = calculateMatchMetrics(innings, config, 24);
    expect(metrics.ballsRemaining).toBe(1);
    expect(metrics.runsRemaining).toBe(4);
    expect(metrics.wicketsRemaining).toBe(3);
    expect(metrics.playersYetToBat).toBe(2);
    expect(metrics.crr).toBeGreaterThan(0);
    expect(metrics.rrr).toBe(24);
    expect(metrics.insights).toContain('Final ball');
    expect(metrics.insights).toContain('One boundary needed to win');
    expect(metrics.insights).toContain('Required run rate is increasing');
  });

  it('caps chaseProgressPct at 99 when runsRemaining > 0 and 100 when 0', () => {
    const config = makeConfig({ overs: 2, playersPerTeam: 4 });
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers, 2);

    // 99 runs out of 100 -> 99%
    for (let i = 0; i < 9; i++) {
      innings = applyBall(innings, config, { runs: 6 });
    }
    // 54 runs so far, let's test target 55 -> 98% or 99%
    const m1 = calculateMatchMetrics(innings, config, 55);
    expect(m1.chaseProgressPct).toBe(98);

    // Target 54 -> runsRemaining = 0 -> 100%
    const m2 = calculateMatchMetrics(innings, config, 54);
    expect(m2.chaseProgressPct).toBe(100);
    expect(m2.insights).not.toContain('Final over');
  });
});

describe('applyBall edge cases', () => {
  it('supports lastManBatting: true without ending innings when 1 batter remains', () => {
    const config = makeConfig({
      playersPerTeam: 3,
      rules: {
        wideRuns: 1,
        noBallRuns: 1,
        rebowlWide: true,
        rebowlNoBall: true,
        lastManBatting: true,
      },
    });
    let innings = createInitialInnings('A', 'B', ['A1', 'A2', 'A3'], ['B1']);

    innings = applyBall(innings, config, { runs: 0, isWicket: true, wicketType: 'bowled' });
    expect(innings.totalWickets).toBe(1);
    expect(innings.isCompleted).toBe(false);
    expect(innings.strikerId).toBe('A-batter-2');

    // Second wicket -> only 1 batter left (A2), innings continues!
    innings = applyBall(innings, config, { runs: 0, isWicket: true, wicketType: 'caught' });
    expect(innings.totalWickets).toBe(2);
    expect(innings.isCompleted).toBe(false);
    expect(innings.strikerId).toBe('A-batter-1');
    expect(innings.nonStrikerId).toBe('');

    // Third wicket -> all out (3 wickets)
    innings = applyBall(innings, config, { runs: 0, isWicket: true, wicketType: 'lbw' });
    expect(innings.totalWickets).toBe(3);
    expect(innings.isCompleted).toBe(true);
  });

  it('ignores illegal dismissals (bowled, caught, lbw) on wide and no-ball', () => {
    const config = makeConfig();
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, config.teamBPlayers);

    innings = applyBall(innings, config, {
      runs: 0,
      extraType: 'wide',
      isWicket: true,
      wicketType: 'bowled',
    });
    expect(innings.totalWickets).toBe(0);
    expect(innings.batters[0].isOut).toBe(false);

    innings = applyBall(innings, config, {
      runs: 0,
      extraType: 'no_ball',
      isWicket: true,
      wicketType: 'caught',
    });
    expect(innings.totalWickets).toBe(0);
    expect(innings.batters[0].isOut).toBe(false);
  });

  it('does not increment totalWickets or bowler.wickets on retired_hurt', () => {
    const config = makeConfig();
    let innings = createInitialInnings('A', 'B', config.teamAPlayers, ['B1']);

    innings = applyBall(innings, config, {
      runs: 0,
      isWicket: true,
      wicketType: 'retired_hurt',
      bowlerId: 'B-bowler-0',
    });
    expect(innings.totalWickets).toBe(0);
    expect(innings.batters[0].isOut).toBe(false);
    expect(innings.bowlers[0].wickets).toBe(0);
    expect(innings.strikerId).toBe('A-batter-2');
  });
});
