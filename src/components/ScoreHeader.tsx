import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Users, TrendingUp } from 'lucide-react';
import type { InningsState, MatchConfig } from '../types/match';

interface ScoreHeaderProps {
  innings: InningsState;
  config: MatchConfig;
  crr: number;
  projectedScore: number;
  ballsRemaining: number;
  wicketsRemaining: number;
  playersYetToBat: number;
}

export const ScoreHeader: React.FC<ScoreHeaderProps> = ({
  innings,
  config,
  crr,
  projectedScore,
  ballsRemaining,
  wicketsRemaining,
  playersYetToBat,
}) => {
  const battingName =
    innings.battingTeam === 'A' ? config.teamAName : config.teamBName;
  const bowlingName =
    innings.bowlingTeam === 'A' ? config.teamAName : config.teamBName;

  const oversFormatted = `${Math.floor(innings.legalBalls / 6)}.${
    innings.legalBalls % 6
  }`;
  const totalBalls = config.overs * 6;
  const progressPct = Math.min(100, (innings.legalBalls / totalBalls) * 100);

  const striker = innings.batters.find((b) => b.id === innings.strikerId);
  const nonStriker = innings.batters.find((b) => b.id === innings.nonStrikerId);
  const currentPartnership =
    innings.partnerships[innings.partnerships.length - 1];

  const last6Balls = innings.ballsHistory.slice(-6);

  const formatBallBadge = (ball: (typeof last6Balls)[number]) => {
    if (ball.isWicket) return 'W';
    if (ball.extraType === 'wide') return `${ball.runs + ball.extraRuns}Wd`;
    if (ball.extraType === 'no_ball') return `${ball.runs + ball.extraRuns}Nb`;
    if (ball.extraType === 'bye') return `${ball.extraRuns}B`;
    if (ball.extraType === 'leg_bye') return `${ball.extraRuns}Lb`;
    return `${ball.runs}`;
  };

  const getBallBadgeStyle = (ball: (typeof last6Balls)[number]) => {
    if (ball.isWicket) return 'bg-rose-500 text-white border-rose-400';
    if (ball.runs === 6) return 'bg-amber-500 text-slate-950 border-amber-400';
    if (ball.runs === 4) return 'bg-emerald-500 text-slate-950 border-emerald-400';
    if (ball.extraType !== 'none')
      return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
    if (ball.runs === 0) return 'bg-slate-800 text-slate-400 border-slate-700';
    return 'bg-slate-700 text-white border-slate-600';
  };

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-4 shadow-xl">
      {/* Top Row: Teams & Innings Badge */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-white">{battingName}</span>
            <span className="text-xs text-slate-400">vs {bowlingName}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {innings.inningsNumber === 1 ? '1st Innings' : '2nd Innings (Chase)'} •{' '}
            {config.overs} Overs
          </p>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            CRR {crr.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Huge Score Display */}
      <div className="flex items-baseline justify-between" aria-live="polite">
        <div className="flex items-baseline gap-2">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={`${innings.totalRuns}-${innings.totalWickets}`}
              initial={{ scale: 0.92, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="text-5xl font-black tracking-tight text-white tabular-nums"
            >
              {innings.totalRuns}/{innings.totalWickets}
            </motion.span>
          </AnimatePresence>
          <span className="text-lg font-semibold text-slate-400 tabular-nums">
            ({oversFormatted})
          </span>
        </div>

        {innings.inningsNumber === 1 && (
          <div className="text-right">
            <div className="flex items-center justify-end gap-1 text-xs text-slate-400">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Proj.</span>
            </div>
            <span className="text-lg font-bold text-emerald-400 tabular-nums">
              {projectedScore}
            </span>
          </div>
        )}
      </div>

      {/* Match Progress Bar */}
      <div className="space-y-1.5">
        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>{ballsRemaining} balls left</span>
          <span>
            {wicketsRemaining} wkts left • {playersYetToBat} yet to bat
          </span>
        </div>
      </div>

      {/* Batters & Partnership */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
        {striker && (
          <div className="bg-slate-950/60 border border-emerald-500/30 rounded-xl px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400 truncate">
                {striker.name} *
              </span>
              <span className="text-sm font-bold text-white tabular-nums">
                {striker.runs}
                <span className="text-[11px] font-normal text-slate-400 ml-0.5">
                  ({striker.balls})
                </span>
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              4s: {striker.fours} • 6s: {striker.sixes}
            </div>
          </div>
        )}

        {nonStriker && (
          <div className="bg-slate-950/40 border border-slate-800 rounded-xl px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300 truncate">
                {nonStriker.name}
              </span>
              <span className="text-sm font-bold text-slate-200 tabular-nums">
                {nonStriker.runs}
                <span className="text-[11px] font-normal text-slate-400 ml-0.5">
                  ({nonStriker.balls})
                </span>
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              4s: {nonStriker.fours} • 6s: {nonStriker.sixes}
            </div>
          </div>
        )}
      </div>

      {/* Partnership & Last 6 Balls */}
      <div className="flex items-center justify-between gap-2 pt-1">
        {currentPartnership && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Users className="w-3.5 h-3.5 text-sky-400" />
            <span>
              P&apos;ship:{' '}
              <strong className="text-slate-200">
                {currentPartnership.runs}
              </strong>{' '}
              ({currentPartnership.balls})
            </span>
          </div>
        )}

        <div className="flex items-center gap-1 overflow-x-auto">
          {last6Balls.length === 0 ? (
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Flame className="w-3 h-3" /> Ready to bowl
            </span>
          ) : (
            last6Balls.map((ball) => (
              <span
                key={ball.id}
                aria-label={`Ball outcome ${formatBallBadge(ball)}`}
                className={`min-w-[26px] h-6 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center border ${getBallBadgeStyle(
                  ball
                )}`}
              >
                {formatBallBadge(ball)}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
