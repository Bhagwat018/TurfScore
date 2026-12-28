import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, RotateCcw } from 'lucide-react';
import type { InningsState, MatchConfig } from '../types/match';
import { formatOvers } from '../engine/scoringEngine';

interface MatchCompletedScreenProps {
  winner?: 'A' | 'B' | 'tie';
  winMargin?: string;
  config: MatchConfig;
  firstInnings: InningsState | null;
  secondInnings: InningsState | null;
  onNewMatch: () => void;
}

export const MatchCompletedScreen: React.FC<MatchCompletedScreenProps> = ({
  winner,
  winMargin,
  config,
  firstInnings,
  secondInnings,
  onNewMatch,
}) => {
  const winnerName =
    winner === 'tie'
      ? 'Match Tied!'
      : winner === 'A'
      ? `${config.teamAName} Won!`
      : winner === 'B'
      ? `${config.teamBName} Won!`
      : 'Match Completed';

  const showMargin =
    winMargin &&
    !(winner === 'tie' && winMargin.toLowerCase().includes('tie'));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-b from-emerald-500/15 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 text-center space-y-5 shadow-2xl"
    >
      <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
        <Trophy className="w-7 h-7" />
      </div>

      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          Match Completed
        </span>
        <h2 className="text-2xl font-black text-white">{winnerName}</h2>
        {showMargin && <p className="text-sm text-emerald-300">{winMargin}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3 text-left">
        {firstInnings && (
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3">
            <p className="text-xs text-slate-400 truncate">
              {firstInnings.battingTeam === 'A'
                ? config.teamAName
                : config.teamBName}
            </p>
            <p className="text-xl font-black text-white tabular-nums mt-0.5">
              {firstInnings.totalRuns}/{firstInnings.totalWickets}
            </p>
            <p className="text-[11px] text-slate-500">
              ({formatOvers(firstInnings.legalBalls)} ov)
            </p>
          </div>
        )}

        {secondInnings && (
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3">
            <p className="text-xs text-slate-400 truncate">
              {secondInnings.battingTeam === 'A'
                ? config.teamAName
                : config.teamBName}
            </p>
            <p className="text-xl font-black text-white tabular-nums mt-0.5">
              {secondInnings.totalRuns}/{secondInnings.totalWickets}
            </p>
            <p className="text-[11px] text-slate-500">
              ({formatOvers(secondInnings.legalBalls)} ov)
            </p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNewMatch}
        className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 transition-all cursor-pointer"
      >
        <RotateCcw className="w-5 h-5" />
        NEW MATCH
      </button>
    </motion.div>
  );
};
