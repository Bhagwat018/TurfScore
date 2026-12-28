import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, X, ShieldAlert } from 'lucide-react';
import type { ExtraType, WicketType } from '../types/match';

export interface BallInput {
  runs: number;
  extraType: ExtraType;
  extraRuns?: number;
  isWicket?: boolean;
  wicketType?: WicketType;
}

interface QuickScoringPadProps {
  onRecordBall: (input: BallInput) => void;
  onUndo: () => void;
  canUndo: boolean;
  disabled?: boolean;
}

const WICKET_TYPES: { value: WicketType; label: string }[] = [
  { value: 'bowled', label: 'Bowled' },
  { value: 'caught', label: 'Caught' },
  { value: 'run_out', label: 'Run Out' },
  { value: 'lbw', label: 'LBW' },
  { value: 'stumped', label: 'Stumped' },
  { value: 'hit_wicket', label: 'Hit Wicket' },
  { value: 'retired_hurt', label: 'Retired Hurt' },
  { value: 'other', label: 'Other' },
];

export const QuickScoringPad: React.FC<QuickScoringPadProps> = ({
  onRecordBall,
  onUndo,
  canUndo,
  disabled = false,
}) => {
  const [modalMode, setModalMode] = useState<'wicket' | 'bye' | 'leg_bye' | null>(
    null
  );

  const handleRunTap = (runs: number) => {
    if (disabled) return;
    onRecordBall({ runs, extraType: 'none' });
  };

  const handleExtraTap = (extraType: 'wide' | 'no_ball') => {
    if (disabled) return;
    onRecordBall({ runs: 0, extraType, extraRuns: 0 });
  };

  return (
    <>
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-3.5 space-y-2.5 shadow-xl">
        {/* Primary Runs Grid: 0, 1, 2, 3, 4, 6 */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(0)}
            className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-lg border border-slate-700/70 transition-all cursor-pointer disabled:opacity-40"
          >
            0 <span className="text-xs font-normal text-slate-400">Dot</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(1)}
            className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xl border border-slate-700/70 transition-all cursor-pointer disabled:opacity-40"
          >
            1
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(2)}
            className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xl border border-slate-700/70 transition-all cursor-pointer disabled:opacity-40"
          >
            2
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(3)}
            className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xl border border-slate-700/70 transition-all cursor-pointer disabled:opacity-40"
          >
            3
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(4)}
            className="h-14 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 active:scale-95 text-emerald-300 font-black text-xl border border-emerald-500/40 transition-all cursor-pointer disabled:opacity-40"
          >
            4
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(6)}
            className="h-14 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 active:scale-95 text-amber-300 font-black text-xl border border-amber-500/40 transition-all cursor-pointer disabled:opacity-40"
          >
            6
          </button>
        </div>

        {/* Secondary Row: 5, Wide, No Ball, Bye, Leg Bye */}
        <div className="grid grid-cols-5 gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleRunTap(5)}
            className="h-11 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-sm border border-slate-700/60 transition-all cursor-pointer disabled:opacity-40"
          >
            5
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleExtraTap('wide')}
            className="h-11 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 active:scale-95 text-sky-300 font-bold text-xs border border-sky-500/30 transition-all cursor-pointer disabled:opacity-40"
          >
            Wide
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleExtraTap('no_ball')}
            className="h-11 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 active:scale-95 text-sky-300 font-bold text-xs border border-sky-500/30 transition-all cursor-pointer disabled:opacity-40"
          >
            No Ball
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setModalMode('bye')}
            className="h-11 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-slate-300 font-semibold text-xs border border-slate-700/60 transition-all cursor-pointer disabled:opacity-40"
          >
            Bye
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setModalMode('leg_bye')}
            className="h-11 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-slate-300 font-semibold text-xs border border-slate-700/60 transition-all cursor-pointer disabled:opacity-40"
          >
            Leg Bye
          </button>
        </div>

        {/* Action Row: Wicket & Undo */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setModalMode('wicket')}
            className="h-12 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 active:scale-95 text-rose-300 font-bold text-sm border border-rose-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40"
          >
            <ShieldAlert className="w-4 h-4" />
            WICKET
          </button>
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-sm border border-slate-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
            UNDO
          </button>
        </div>
      </div>

      {/* Modal/Drawer for Wicket or Bye/Leg Bye */}
      <AnimatePresence>
        {modalMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">
                  {modalMode === 'wicket'
                    ? 'Select Wicket Type'
                    : modalMode === 'bye'
                    ? 'Select Bye Runs'
                    : 'Select Leg Bye Runs'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {modalMode === 'wicket' ? (
                <div className="grid grid-cols-2 gap-2">
                  {WICKET_TYPES.map((wt) => (
                    <button
                      key={wt.value}
                      type="button"
                      onClick={() => {
                        onRecordBall({
                          runs: 0,
                          extraType: 'none',
                          isWicket: true,
                          wicketType: wt.value,
                        });
                        setModalMode(null);
                      }}
                      className="py-3 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 font-semibold text-sm border border-rose-500/30 transition-colors cursor-pointer"
                    >
                      {wt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        onRecordBall({
                          runs: 0,
                          extraType: modalMode,
                          extraRuns: r,
                        });
                        setModalMode(null);
                      }}
                      className="py-3.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 font-bold text-lg border border-sky-500/30 transition-colors cursor-pointer"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
