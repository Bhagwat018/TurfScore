import type {
  BallOutcome,
  BatterStats,
  BowlerStats,
  ExtraType,
  InningsState,
  MatchConfig,
  WicketType,
} from '../types/match';

export interface BallOutcomeInput {
  runs: number;
  extraType?: ExtraType;
  extraRuns?: number;
  isWicket?: boolean;
  wicketType?: WicketType;
  bowlerId?: string;
}

export interface MatchMetrics {
  crr: number;
  rrr: number | null;
  projectedScore: number;
  runsRemaining: number | null;
  ballsRemaining: number;
  wicketsRemaining: number;
  playersYetToBat: number;
  runsNeededPerOver: number | null;
  chaseProgressPct: number | null;
  insights: string[];
}

export function formatOvers(legalBalls: number): string {
  const completedOvers = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;
  return `${completedOvers}.${ballsInOver}`;
}

export function createInitialInnings(
  battingTeam: 'A' | 'B',
  bowlingTeam: 'A' | 'B',
  players: string[],
  bowlers: string[] = [],
  inningsNumber: 1 | 2 = 1
): InningsState {
  const batterStats: BatterStats[] = players.map((name, index) => ({
    id: `${battingTeam}-batter-${index}`,
    name,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    isOut: false,
    isOnStrike: index === 0,
  }));

  const bowlerStats: BowlerStats[] = bowlers.map((name, index) => ({
    id: `${bowlingTeam}-bowler-${index}`,
    name,
    legalBalls: 0,
    runsConceded: 0,
    wickets: 0,
    wides: 0,
    noBalls: 0,
  }));

  const strikerId = batterStats[0]?.id ?? '';
  const nonStrikerId = batterStats[1]?.id ?? '';
  const nextBatterIndex = Math.min(2, batterStats.length);

  return {
    inningsNumber,
    battingTeam,
    bowlingTeam,
    totalRuns: 0,
    totalWickets: 0,
    legalBalls: 0,
    extras: {
      total: 0,
      wides: 0,
      noBalls: 0,
      byes: 0,
      legByes: 0,
    },
    batters: batterStats,
    bowlers: bowlerStats,
    strikerId,
    nonStrikerId,
    nextBatterIndex,
    ballsHistory: [],
    partnerships:
      strikerId && nonStrikerId
        ? [{ batter1Id: strikerId, batter2Id: nonStrikerId, runs: 0, balls: 0 }]
        : [],
    isCompleted: false,
  };
}

export function applyBall(
  innings: InningsState,
  config: MatchConfig,
  input: BallOutcomeInput
): InningsState {
  if (innings.isCompleted) {
    return innings;
  }

  const extraType: ExtraType = input.extraType ?? 'none';
  const wicketType = input.wicketType ?? 'other';
  const illegalOnExtra =
    (extraType === 'wide' || extraType === 'no_ball') &&
    (wicketType === 'bowled' || wicketType === 'caught' || wicketType === 'lbw');
  const isWicket = Boolean(input.isWicket) && !illegalOnExtra;
  const isRetiredHurt = isWicket && wicketType === 'retired_hurt';

  let isLegal = true;
  let batterRuns = 0;
  let totalBallRuns = 0;
  let extraRunsRecorded = 0;
  let rotateForRuns = false;

  const nextExtras = { ...innings.extras };

  if (extraType === 'none') {
    isLegal = true;
    batterRuns = input.runs;
    totalBallRuns = input.runs;
    rotateForRuns = batterRuns % 2 === 1;
  } else if (extraType === 'wide') {
    isLegal = !config.rules.rebowlWide;
    const additional = (input.extraRuns ?? 0) + input.runs;
    totalBallRuns = config.rules.wideRuns + additional;
    extraRunsRecorded = totalBallRuns;
    nextExtras.wides += totalBallRuns;
    nextExtras.total += totalBallRuns;
    rotateForRuns = additional % 2 === 1;
  } else if (extraType === 'no_ball') {
    isLegal = !config.rules.rebowlNoBall;
    batterRuns = input.runs;
    const additionalExtras = input.extraRuns ?? 0;
    const penaltyAndExtras = config.rules.noBallRuns + additionalExtras;
    totalBallRuns = penaltyAndExtras + batterRuns;
    extraRunsRecorded = penaltyAndExtras;
    nextExtras.noBalls += penaltyAndExtras;
    nextExtras.total += penaltyAndExtras;
    rotateForRuns = (batterRuns + additionalExtras) % 2 === 1;
  } else if (extraType === 'bye' || extraType === 'leg_bye') {
    isLegal = true;
    const byeRuns = input.runs + (input.extraRuns ?? 0);
    totalBallRuns = byeRuns;
    extraRunsRecorded = byeRuns;
    if (extraType === 'bye') {
      nextExtras.byes += byeRuns;
    } else {
      nextExtras.legByes += byeRuns;
    }
    nextExtras.total += byeRuns;
    rotateForRuns = byeRuns % 2 === 1;
  }

  const nextLegalBalls = isLegal ? innings.legalBalls + 1 : innings.legalBalls;
  const overIndex = Math.floor(innings.legalBalls / 6);
  const ballInOver = isLegal ? (innings.legalBalls % 6) + 1 : (innings.legalBalls % 6);

  const ballOutcome: BallOutcome = {
    id: `ball-${innings.ballsHistory.length + 1}-${Date.now()}`,
    over: overIndex,
    ballInOver,
    isLegal,
    runs: batterRuns,
    extraType,
    extraRuns: extraRunsRecorded,
    isWicket,
    wicketType: isWicket ? input.wicketType ?? 'other' : undefined,
    batterId: innings.strikerId,
    nonStrikerId: innings.nonStrikerId,
    bowlerId: input.bowlerId,
    timestamp: Date.now(),
  };

  let nextBatters = innings.batters.map((batter) => {
    if (batter.id !== innings.strikerId) {
      return { ...batter };
    }
    const facedBall = extraType === 'none' || extraType === 'bye' || extraType === 'leg_bye' || extraType === 'no_ball';
    return {
      ...batter,
      runs: batter.runs + batterRuns,
      balls: facedBall ? batter.balls + 1 : batter.balls,
      fours: batter.fours + (batterRuns === 4 ? 1 : 0),
      sixes: batter.sixes + (batterRuns === 6 ? 1 : 0),
      isOut: isWicket && !isRetiredHurt ? true : batter.isOut,
      wicketType: isWicket ? wicketType : batter.wicketType,
    };
  });

  const nextBowlers = innings.bowlers.map((bowler) => {
    if (!input.bowlerId || bowler.id !== input.bowlerId) {
      return { ...bowler };
    }
    const bowlerRuns =
      extraType === 'bye' || extraType === 'leg_bye' ? 0 : totalBallRuns;
    return {
      ...bowler,
      legalBalls: isLegal ? bowler.legalBalls + 1 : bowler.legalBalls,
      runsConceded: bowler.runsConceded + bowlerRuns,
      wickets:
        bowler.wickets +
        (isWicket && !isRetiredHurt && wicketType !== 'run_out' ? 1 : 0),
      wides: bowler.wides + (extraType === 'wide' ? 1 : 0),
      noBalls: bowler.noBalls + (extraType === 'no_ball' ? 1 : 0),
    };
  });

  const nextPartnerships = innings.partnerships.map((p, idx) => {
    if (idx !== innings.partnerships.length - 1) {
      return { ...p };
    }
    return {
      ...p,
      runs: p.runs + totalBallRuns,
      balls: isLegal ? p.balls + 1 : p.balls,
    };
  });

  let nextStrikerId = innings.strikerId;
  let nextNonStrikerId = innings.nonStrikerId;
  let nextBatterIndex = innings.nextBatterIndex;
  let nextTotalWickets = innings.totalWickets;
  let isCompleted = false;

  if (rotateForRuns && nextNonStrikerId) {
    [nextStrikerId, nextNonStrikerId] = [nextNonStrikerId, nextStrikerId];
  }

  const maxWickets = config.rules.lastManBatting
    ? config.playersPerTeam
    : config.playersPerTeam - 1;

  if (isWicket) {
    if (!isRetiredHurt) {
      nextTotalWickets += 1;
    }
    if (nextTotalWickets >= maxWickets) {
      isCompleted = true;
    } else if (nextBatterIndex < nextBatters.length) {
      const incomingBatter = nextBatters[nextBatterIndex];
      nextBatterIndex += 1;
      // Replace the dismissed batter (who was strikerId before any run rotation, or if rotated, find the out batter)
      if (nextStrikerId === innings.strikerId) {
        nextStrikerId = incomingBatter.id;
      } else {
        nextNonStrikerId = incomingBatter.id;
      }
      if (nextStrikerId && nextNonStrikerId) {
        nextPartnerships.push({
          batter1Id: nextStrikerId,
          batter2Id: nextNonStrikerId,
          runs: 0,
          balls: 0,
        });
      }
    } else if (config.rules.lastManBatting && nextTotalWickets < maxWickets) {
      // Last man batting: keep the surviving batter on strike alone
      const survivingBatter =
        nextStrikerId === innings.strikerId ? nextNonStrikerId : nextStrikerId;
      nextStrikerId = survivingBatter;
      nextNonStrikerId = '';
    } else {
      isCompleted = true;
    }
  }

  const totalAllowedBalls = config.overs * 6;
  if (nextLegalBalls >= totalAllowedBalls) {
    isCompleted = true;
  }

  if (isLegal && nextLegalBalls % 6 === 0 && !isCompleted && nextNonStrikerId) {
    [nextStrikerId, nextNonStrikerId] = [nextNonStrikerId, nextStrikerId];
  }

  nextBatters = nextBatters.map((b) => ({
    ...b,
    isOnStrike: b.id === nextStrikerId,
  }));

  return {
    ...innings,
    totalRuns: innings.totalRuns + totalBallRuns,
    totalWickets: nextTotalWickets,
    legalBalls: nextLegalBalls,
    extras: nextExtras,
    batters: nextBatters,
    bowlers: nextBowlers,
    strikerId: nextStrikerId,
    nonStrikerId: nextNonStrikerId,
    nextBatterIndex,
    ballsHistory: [...innings.ballsHistory, ballOutcome],
    partnerships: nextPartnerships,
    isCompleted,
  };
}

export function calculateMatchMetrics(
  innings: InningsState,
  config: MatchConfig,
  targetScore?: number | null
): MatchMetrics {
  const totalAllowedBalls = config.overs * 6;
  const ballsRemaining = Math.max(0, totalAllowedBalls - innings.legalBalls);
  const crr = innings.legalBalls > 0 ? (innings.totalRuns / innings.legalBalls) * 6 : 0;
  const projectedScore = Math.round(crr * config.overs);

  const maxWickets = config.rules.lastManBatting
    ? config.playersPerTeam
    : config.playersPerTeam - 1;
  const wicketsRemaining = Math.max(0, maxWickets - innings.totalWickets);
  const playersYetToBat = Math.max(0, innings.batters.length - innings.nextBatterIndex);

  const hasTarget = typeof targetScore === 'number' && targetScore > 0;
  const runsRemaining = hasTarget ? Math.max(0, targetScore - innings.totalRuns) : null;

  let rrr: number | null = null;
  if (hasTarget && runsRemaining !== null) {
    if (runsRemaining === 0) {
      rrr = 0;
    } else if (ballsRemaining > 0) {
      rrr = (runsRemaining / ballsRemaining) * 6;
    } else {
      rrr = Infinity;
    }
  }

  const chaseProgressPct =
    hasTarget && runsRemaining !== null
      ? runsRemaining === 0
        ? 100
        : Math.min(99, Math.round((innings.totalRuns / targetScore) * 100))
      : null;

  const insights: string[] = [];
  const canShowOverInsights =
    !innings.isCompleted && (runsRemaining === null || runsRemaining > 0);

  if (ballsRemaining === 1 && canShowOverInsights) {
    insights.push('Final ball');
  } else if (ballsRemaining > 0 && ballsRemaining <= 6 && canShowOverInsights) {
    insights.push('Final over');
  }

  if (hasTarget && runsRemaining !== null && !innings.isCompleted) {
    if (runsRemaining > 0 && runsRemaining <= 4) {
      insights.push('One boundary needed to win');
    } else if (runsRemaining > 4 && runsRemaining <= 6) {
      insights.push('One six needed to win');
    }

    if (rrr !== null && innings.ballsHistory.length > 0) {
      const lastBall = innings.ballsHistory[innings.ballsHistory.length - 1];
      const lastBallTotalRuns = lastBall.runs + lastBall.extraRuns;
      const prevRuns = innings.totalRuns - lastBallTotalRuns;
      const prevLegalBalls = innings.legalBalls - (lastBall.isLegal ? 1 : 0);
      const prevBallsRemaining = Math.max(0, totalAllowedBalls - prevLegalBalls);
      const prevRunsRemaining = Math.max(0, targetScore - prevRuns);
      const prevRrr =
        prevBallsRemaining > 0
          ? (prevRunsRemaining / prevBallsRemaining) * 6
          : Infinity;
      if (rrr > prevRrr) {
        insights.push('Required run rate is increasing');
      }
    }
  }

  return {
    crr,
    rrr,
    projectedScore,
    runsRemaining,
    ballsRemaining,
    wicketsRemaining,
    playersYetToBat,
    runsNeededPerOver: rrr,
    chaseProgressPct,
    insights,
  };
}
