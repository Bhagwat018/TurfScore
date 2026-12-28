import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { InningsState, MatchConfig } from '../types/match';
import { formatOvers } from '../engine/scoringEngine';

interface ScorecardAnalyticsProps {
  firstInnings: InningsState | null;
  secondInnings: InningsState | null;
  config: MatchConfig;
}

const buildWormData = (
  first: InningsState | null,
  second: InningsState | null
) => {
  const overMap = new Map<
    number,
    { over: number; innings1?: number; innings2?: number }
  >();

  const processInnings = (
    innings: InningsState | null,
    key: 'innings1' | 'innings2'
  ) => {
    if (!innings) return;
    let cumulative = 0;
    let currentOver = 1;
    let legalInOver = 0;

    for (const ball of innings.ballsHistory) {
      cumulative += ball.runs + ball.extraRuns;
      if (ball.isLegal) {
        legalInOver += 1;
        if (legalInOver === 6) {
          const entry = overMap.get(currentOver) || { over: currentOver };
          entry[key] = cumulative;
          overMap.set(currentOver, entry);
          currentOver += 1;
          legalInOver = 0;
        }
      }
    }
    if (legalInOver > 0 || (innings.ballsHistory.length > 0 && currentOver === 1)) {
      const entry = overMap.get(currentOver) || { over: currentOver };
      entry[key] = cumulative;
      overMap.set(currentOver, entry);
    }
  };

  processInnings(first, 'innings1');
  processInnings(second, 'innings2');

  return Array.from(overMap.values()).sort((a, b) => a.over - b.over);
};

export const ScorecardAnalytics: React.FC<ScorecardAnalyticsProps> = ({
  firstInnings,
  secondInnings,
  config,
}) => {
  const activeInnings = secondInnings || firstInnings;
  if (!activeInnings) return null;

  const wormData = buildWormData(firstInnings, secondInnings);

  const renderInningsTable = (innings: InningsState) => {
    const teamName =
      innings.battingTeam === 'A' ? config.teamAName : config.teamBName;

    return (
      <div
        key={innings.inningsNumber}
        className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden"
      >
        <div className="px-4 py-3 bg-slate-800/50 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">
            {teamName} ({innings.inningsNumber === 1 ? '1st' : '2nd'} Inn)
          </h3>
          <span className="text-sm font-bold text-emerald-400 tabular-nums">
            {innings.totalRuns}/{innings.totalWickets} (
            {formatOvers(innings.legalBalls)})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800/80">
              <tr>
                <th className="py-2 px-3 font-medium">Batter</th>
                <th className="py-2 px-2 text-right font-medium">R</th>
                <th className="py-2 px-2 text-right font-medium">B</th>
                <th className="py-2 px-2 text-right font-medium">4s</th>
                <th className="py-2 px-2 text-right font-medium">6s</th>
                <th className="py-2 px-3 text-right font-medium">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {innings.batters.map((b) => {
                const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(0) : '0';
                return (
                  <tr key={b.id} className="text-slate-200">
                    <td className="py-2 px-3">
                      <div className="font-medium text-white">
                        {b.name}
                        {b.isOnStrike && !b.isOut && (
                          <span className="text-emerald-400 ml-1">*</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 capitalize">
                        {b.isOut
                          ? b.wicketType?.replace('_', ' ') || 'out'
                          : b.balls === 0 && !b.isOnStrike
                          ? 'yet to bat'
                          : 'not out'}
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right font-bold tabular-nums">
                      {b.runs}
                    </td>
                    <td className="py-2 px-2 text-right text-slate-400 tabular-nums">
                      {b.balls}
                    </td>
                    <td className="py-2 px-2 text-right text-slate-400 tabular-nums">
                      {b.fours}
                    </td>
                    <td className="py-2 px-2 text-right text-slate-400 tabular-nums">
                      {b.sixes}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-400 tabular-nums">
                      {sr}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-slate-950/50 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Extras: {innings.extras.total}</span>
          <span>
            Wd {innings.extras.wides} • Nb {innings.extras.noBalls} • B{' '}
            {innings.extras.byes} • Lb {innings.extras.legByes}
          </span>
        </div>

        {innings.bowlers.length > 0 && (
          <div className="overflow-x-auto border-t border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 bg-slate-900/60 border-b border-slate-800/80">
                <tr>
                  <th className="py-2 px-3 font-medium">Bowler</th>
                  <th className="py-2 px-2 text-right font-medium">O</th>
                  <th className="py-2 px-2 text-right font-medium">R</th>
                  <th className="py-2 px-2 text-right font-medium">W</th>
                  <th className="py-2 px-3 text-right font-medium">Econ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {innings.bowlers.map((bw) => {
                  const econ =
                    bw.legalBalls > 0
                      ? ((bw.runsConceded / bw.legalBalls) * 6).toFixed(2)
                      : '0.00';
                  return (
                    <tr key={bw.id} className="text-slate-200">
                      <td className="py-2 px-3 font-medium text-white">
                        {bw.name}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-400 tabular-nums">
                        {formatOvers(bw.legalBalls)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums">
                        {bw.runsConceded}
                      </td>
                      <td className="py-2 px-2 text-right font-bold text-emerald-400 tabular-nums">
                        {bw.wickets}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-400 tabular-nums">
                        {econ}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Worm Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <BarChart3 className="w-4 h-4 text-emerald-400" />
          <span>Run Progression (Worm)</span>
        </div>

        {wormData.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            Bowl at least one ball to see the run progression chart.
          </p>
        ) : (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={wormData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="over"
                  stroke="#64748b"
                  fontSize={11}
                  tickFormatter={(v) => `Ov ${v}`}
                />
                <YAxis stroke="#64748b" fontSize={11} width={30} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="innings1"
                  name="1st Innings"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                {secondInnings && (
                  <Line
                    type="monotone"
                    dataKey="innings2"
                    name="2nd Innings"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Batting Scorecards */}
      {secondInnings && renderInningsTable(secondInnings)}
      {firstInnings && renderInningsTable(firstInnings)}
    </div>
  );
};
