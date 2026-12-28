import React from 'react';
import { motion } from 'framer-motion';
import { Play, Trophy } from 'lucide-react';
import type { InningsState, MatchConfig } from '../types/match';
import { formatOvers } from '../engine/scoringEngine';

interface InningsBreakScreenProps {
  firstInnings: InningsState;
  config: MatchConfig;
  targetScore: number;
  onStartChase: () => void;
}

export const InningsBreakScreen: React.FC<InningsBreakScreenProps> = ({
  firstInnings,
  config,
  targetScore,
  onStartChase,
}) => {
  const battingName =
    firstInnings.battingTeam === 'A' ? config.teamAName : config.teamBName;
  const chasingName =
    firstInnings.bowlingTeam === 'A' ? config.teamAName : config.teamBName;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-2xl"
    >
      <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
        <Trophy className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Innings Break
        </span>
        <h2 className="text-2xl font-black text-white">
          {battingName} {firstInnings.totalRuns}/{firstInnings.totalWickets}
        </h2>
        <p className="text-sm text-slate-400">
          Overs: {formatOvers(firstInnings.legalBalls)} / {config.overs}
        </p>
      </div>

      <div className="bg-slate-950/70 border border-amber-500/30 rounded-2xl p-4 space-y-1">
        <p className="text-xs text-slate-400 uppercase tracking-wider">
          Target for {chasingName}
        </p>
        <p className="text-4xl font-black text-amber-400 tabular-nums">
          {targetScore}
        </p>
        <p className="text-xs text-slate-400">
          Needs {targetScore} runs in {config.overs} overs (RRR:{' '}
          {(targetScore / config.overs).toFixed(2)})
        </p>
      </div>

      <button
        type="button"
        onClick={onStartChase}
        className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 transition-all cursor-pointer"
      >
        <Play className="w-5 h-5 fill-current" />
        START CHASE
      </button>
    </motion.div>
  );
};
