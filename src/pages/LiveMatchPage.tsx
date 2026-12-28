import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, BarChart3, Radio, RotateCcw } from 'lucide-react';
import { useMatchStore } from '../store/useMatchStore';
import { calculateMatchMetrics } from '../engine/scoringEngine';
import { ScoreHeader } from '../components/ScoreHeader';
import { ChaseDashboard } from '../components/ChaseDashboard';
import { QuickScoringPad } from '../components/QuickScoringPad';
import { ScorecardAnalytics } from '../components/ScorecardAnalytics';
import { InningsBreakScreen } from '../components/InningsBreakScreen';
import { MatchCompletedScreen } from '../components/MatchCompletedScreen';

export const LiveMatchPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'live' | 'scorecard'>('live');

  const {
    status,
    config,
    firstInnings,
    secondInnings,
    targetScore,
    winner,
    winMargin,
    historyStack,
    recordBall,
    undoLastBall,
    startSecondInnings,
    resetMatch,
  } = useMatchStore();

  useEffect(() => {
    if (status === 'setup' || !firstInnings) {
      navigate('/', { replace: true });
    }
  }, [status, firstInnings, navigate]);

  if (status === 'setup' || !firstInnings) {
    return null;
  }

  const activeInnings =
    status === 'second_innings' || status === 'completed'
      ? secondInnings || firstInnings
      : firstInnings;

  const metrics = calculateMatchMetrics(
    activeInnings,
    config,
    targetScore ?? undefined
  );

  const handleNewMatch = () => {
    resetMatch();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-8">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Trophy className="w-4 h-4" />
            </div>
            <span className="font-bold text-white text-sm">TurfScore</span>
          </div>

          <div
            role="tablist"
            aria-label="Match views"
            className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'live'}
              onClick={() => setActiveTab('live')}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'live'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Live
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scorecard'}
              onClick={() => setActiveTab('scorecard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'scorecard'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Scorecard
            </button>
          </div>

          <button
            type="button"
            onClick={handleNewMatch}
            aria-label="New Match"
            title="New Match"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {activeTab === 'scorecard' ? (
          <ScorecardAnalytics
            firstInnings={firstInnings}
            secondInnings={secondInnings}
            config={config}
          />
        ) : (
          <>
            {status === 'innings_break' && targetScore !== null && (
              <InningsBreakScreen
                firstInnings={firstInnings}
                config={config}
                targetScore={targetScore}
                onStartChase={startSecondInnings}
                onUndo={undoLastBall}
                canUndo={historyStack.length > 0}
              />
            )}

            {status === 'completed' && (
              <MatchCompletedScreen
                winner={winner}
                winMargin={winMargin}
                config={config}
                firstInnings={firstInnings}
                secondInnings={secondInnings}
                onNewMatch={handleNewMatch}
              />
            )}

            {(status === 'first_innings' || status === 'second_innings') && (
              <>
                <ScoreHeader
                  innings={activeInnings}
                  config={config}
                  crr={metrics.crr}
                  projectedScore={metrics.projectedScore}
                  ballsRemaining={metrics.ballsRemaining}
                  wicketsRemaining={metrics.wicketsRemaining}
                  playersYetToBat={metrics.playersYetToBat}
                />

                {status === 'second_innings' && targetScore !== null && (
                  <ChaseDashboard
                    battingTeamName={
                      activeInnings.battingTeam === 'A'
                        ? config.teamAName
                        : config.teamBName
                    }
                    targetScore={targetScore}
                    runsRemaining={metrics.runsRemaining ?? 0}
                    ballsRemaining={metrics.ballsRemaining}
                    wicketsRemaining={metrics.wicketsRemaining}
                    rrr={metrics.rrr ?? 0}
                    runsNeededPerOver={metrics.runsNeededPerOver ?? 0}
                    chaseProgressPct={metrics.chaseProgressPct ?? 0}
                    insights={metrics.insights}
                  />
                )}

                <QuickScoringPad
                  onRecordBall={(input) => recordBall(input)}
                  onUndo={undoLastBall}
                  canUndo={historyStack.length > 0}
                />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
};
