import React from 'react';
import { motion } from 'framer-motion';
import { Target, Zap, AlertCircle } from 'lucide-react';

interface ChaseDashboardProps {
  battingTeamName: string;
  targetScore: number;
  runsRemaining: number;
  ballsRemaining: number;
  wicketsRemaining: number;
  rrr: number;
  runsNeededPerOver: number;
  chaseProgressPct: number;
  insights: string[];
}

export const ChaseDashboard: React.FC<ChaseDashboardProps> = ({
  battingTeamName,
  targetScore,
  runsRemaining,
  ballsRemaining,
  wicketsRemaining,
  rrr,
  runsNeededPerOver,
  chaseProgressPct,
  insights,
}) => {
  return (
    <div className="bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-4 space-y-3">
      {/* Prominent Live Match Message */}
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
          <Target className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-snug">
            {runsRemaining <= 0
              ? `${battingTeamName} has reached the target!`
              : `${battingTeamName} needs ${runsRemaining} ${
                  runsRemaining === 1 ? 'run' : 'runs'
                } from ${ballsRemaining} ${
                  ballsRemaining === 1 ? 'ball' : 'balls'
                } with ${wicketsRemaining} ${
                  wicketsRemaining === 1 ? 'wicket' : 'wickets'
                } remaining`}
          </p>
          <p className="text-xs text-amber-300/80 mt-0.5">
            Target: {targetScore} • RRR:{' '}
            {Number.isFinite(rrr) ? rrr.toFixed(2) : '0.00'} •{' '}
            {Number.isFinite(runsNeededPerOver)
              ? runsNeededPerOver.toFixed(1)
              : '0.0'}{' '}
            runs/over
          </p>
        </div>
      </div>

      {/* Chase Progress Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>Chase Progress</span>
          <span className="font-semibold text-amber-400">
            {Math.max(0, Math.min(100, Math.round(chaseProgressPct)))}%
          </span>
        </div>
        <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full"
            initial={{ width: 0 }}
            animate={{
              width: `${Math.max(0, Math.min(100, chaseProgressPct))}%`,
            }}
            transition={{ duration: 0.35 }}
          />
        </div>
      </div>

      {/* Contextual Insights */}
      {insights.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {insights.map((insight, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-800/90 text-amber-300 border border-amber-500/20"
            >
              {idx === 0 ? (
                <Zap className="w-3 h-3 text-amber-400" />
              ) : (
                <AlertCircle className="w-3 h-3 text-sky-400" />
              )}
              {insight}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
