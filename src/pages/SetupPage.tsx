import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Users,
  Clock,
  Coins,
  ChevronDown,
  ChevronUp,
  Play,
  Settings2,
  Sparkles,
} from 'lucide-react';
import type { MatchConfig, MatchRules } from '../types/match';
import { useMatchStore } from '../store/useMatchStore';

const OVERS_PRESETS = [3, 5, 6, 8, 10, 12];
const PLAYERS_PRESETS = [4, 5, 6, 7, 8, 11];

const DEFAULT_RULES: MatchRules = {
  wideRuns: 1,
  noBallRuns: 1,
  rebowlWide: true,
  rebowlNoBall: true,
  lastManBatting: false,
};

export const SetupPage: React.FC = () => {
  const navigate = useNavigate();
  const startMatch = useMatchStore((s) => s.startMatch);

  const [overs, setOvers] = useState<number>(6);
  const [customOvers, setCustomOvers] = useState<string>('');
  const [isCustomOvers, setIsCustomOvers] = useState<boolean>(false);

  const [playersPerTeam, setPlayersPerTeam] = useState<number>(6);
  const [customPlayers, setCustomPlayers] = useState<string>('');
  const [isCustomPlayers, setIsCustomPlayers] = useState<boolean>(false);

  const [teamAName, setTeamAName] = useState<string>('Team A');
  const [teamBName, setTeamBName] = useState<string>('Team B');
  const [battingFirst, setBattingFirst] = useState<'A' | 'B'>('A');

  const [teamAPlayers, setTeamAPlayers] = useState<string[]>([]);
  const [teamBPlayers, setTeamBPlayers] = useState<string[]>([]);

  const [rules, setRules] = useState<MatchRules>(DEFAULT_RULES);

  const [showTeams, setShowTeams] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);

  const [isTossing, setIsTossing] = useState<boolean>(false);
  const [tossResult, setTossResult] = useState<'A' | 'B' | null>(null);
  const tossTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (tossTimerRef.current) {
        clearTimeout(tossTimerRef.current);
      }
    };
  }, []);

  const parsedCustomOvers = parseInt(customOvers, 10);
  const isCustomOversValid =
    !isCustomOvers ||
    (!Number.isNaN(parsedCustomOvers) &&
      parsedCustomOvers >= 1 &&
      parsedCustomOvers <= 50);

  const effectiveOvers = isCustomOvers
    ? Math.min(50, Math.max(1, Number.isNaN(parsedCustomOvers) ? 1 : parsedCustomOvers))
    : overs;

  const parsedCustomPlayers = parseInt(customPlayers, 10);
  const isCustomPlayersValid =
    !isCustomPlayers ||
    (!Number.isNaN(parsedCustomPlayers) &&
      parsedCustomPlayers >= 2 &&
      parsedCustomPlayers <= 11);

  const effectivePlayers = isCustomPlayers
    ? Math.min(11, Math.max(2, Number.isNaN(parsedCustomPlayers) ? 2 : parsedCustomPlayers))
    : playersPerTeam;

  const displayTeamA = teamAName.trim() || 'Team A';
  const displayTeamB = teamBName.trim() || 'Team B';

  const handleCoinToss = () => {
    if (isTossing) return;
    setIsTossing(true);
    setTossResult(null);
    tossTimerRef.current = setTimeout(() => {
      const winner: 'A' | 'B' = Math.random() < 0.5 ? 'A' : 'B';
      setTossResult(winner);
      setBattingFirst(winner);
      setIsTossing(false);
    }, 800);
  };

  const getPlayerList = (customList: string[], count: number, prefix: string) => {
    return Array.from({ length: count }, (_, i) => {
      const custom = customList[i]?.trim();
      return custom ? custom : `${prefix} ${i + 1}`;
    });
  };

  const handleStartMatch = () => {
    if (isTossing) return;

    const config: MatchConfig = {
      overs: effectiveOvers,
      playersPerTeam: effectivePlayers,
      teamAName: displayTeamA,
      teamBName: displayTeamB,
      teamAPlayers: getPlayerList(teamAPlayers, effectivePlayers, `${displayTeamA} P`),
      teamBPlayers: getPlayerList(teamBPlayers, effectivePlayers, `${displayTeamB} P`),
      battingFirst,
      rules,
    };

    startMatch(config);
    navigate('/live');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-32">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 py-3.5">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white leading-none">
                TurfScore
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Quick Match Setup</p>
            </div>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            &lt;15s Setup
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-5 space-y-5">
        {/* Overs Selection */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Overs per Innings</span>
            </div>
            <span className="text-sm font-bold text-emerald-400">
              {effectiveOvers} {effectiveOvers === 1 ? 'Over' : 'Overs'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {OVERS_PRESETS.map((val) => {
              const active = !isCustomOvers && overs === val;
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setIsCustomOvers(false);
                    setOvers(val);
                  }}
                  className={`min-h-[44px] py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
                  }`}
                >
                  {val}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={isCustomOvers}
              onClick={() => setIsCustomOvers(true)}
              className={`col-span-2 min-h-[44px] py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isCustomOvers
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              Custom
            </button>
          </div>

          {isCustomOvers && (
            <div className="pt-1 space-y-1">
              <input
                type="number"
                min={1}
                max={50}
                aria-label="Custom overs per innings"
                placeholder="Enter overs (1 - 50)"
                value={customOvers}
                onChange={(e) => setCustomOvers(e.target.value)}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              {!isCustomOversValid && (
                <p className="text-xs text-amber-400">
                  Enter a number between 1 and 50 (clamped to {effectiveOvers}).
                </p>
              )}
            </div>
          )}
        </section>

        {/* Players per Team */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Users className="w-4 h-4 text-sky-400" />
              <span>Players per Team</span>
            </div>
            <span className="text-sm font-bold text-sky-400">
              {effectivePlayers} Players
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PLAYERS_PRESETS.map((val) => {
              const active = !isCustomPlayers && playersPerTeam === val;
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setIsCustomPlayers(false);
                    setPlayersPerTeam(val);
                  }}
                  className={`min-h-[44px] py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/25'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
                  }`}
                >
                  {val}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={isCustomPlayers}
              onClick={() => setIsCustomPlayers(true)}
              className={`col-span-2 min-h-[44px] py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isCustomPlayers
                  ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              Custom
            </button>
          </div>

          {isCustomPlayers && (
            <div className="pt-1 space-y-1">
              <input
                type="number"
                min={2}
                max={11}
                aria-label="Custom players per team"
                placeholder="Enter players (2 - 11)"
                value={customPlayers}
                onChange={(e) => setCustomPlayers(e.target.value)}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              {!isCustomPlayersValid && (
                <p className="text-xs text-amber-400">
                  Enter a number between 2 and 11 (clamped to {effectivePlayers}).
                </p>
              )}
            </div>
          )}
        </section>

        {/* Batting First & Virtual Coin Toss */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200">
              Batting First
            </span>
            <button
              type="button"
              onClick={handleCoinToss}
              disabled={isTossing}
              className="min-h-[36px] flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 transition-colors cursor-pointer disabled:opacity-60"
            >
              <motion.div
                animate={isTossing ? { rotateY: [0, 360, 720] } : { rotateY: 0 }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
              >
                <Coins className="w-3.5 h-3.5" />
              </motion.div>
              {isTossing ? 'Tossing...' : 'Coin Toss'}
            </button>
          </div>

          {tossResult && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                <strong>
                  {tossResult === 'A' ? displayTeamA : displayTeamB}
                </strong>{' '}
                won the toss &amp; will bat first!
              </span>
            </motion.div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            {(['A', 'B'] as const).map((team) => {
              const active = battingFirst === team;
              const label = team === 'A' ? displayTeamA : displayTeamB;
              return (
                <button
                  key={team}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setBattingFirst(team);
                    setTossResult(null);
                  }}
                  className={`min-h-[44px] py-3 px-3 rounded-xl text-sm font-semibold truncate transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300 border-2 border-emerald-500'
                      : 'bg-slate-800/70 text-slate-400 border border-slate-700/60 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Collapsible Team & Player Names */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <button
            type="button"
            aria-expanded={showTeams}
            onClick={() => setShowTeams(!showTeams)}
            className="w-full min-h-[44px] flex items-center justify-between p-4 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <div>
              <h2 className="text-sm font-semibold text-slate-200">
                Teams &amp; Player Names
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {displayTeamA} vs {displayTeamB} (Optional)
              </p>
            </div>
            {showTeams ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <AnimatePresence>
            {showTeams && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-slate-800"
              >
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="team-a-name"
                        className="block text-xs text-slate-400 mb-1"
                      >
                        Team A Name
                      </label>
                      <input
                        id="team-a-name"
                        type="text"
                        value={teamAName}
                        onChange={(e) => setTeamAName(e.target.value)}
                        placeholder="Team A"
                        className="w-full min-h-[44px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-base text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="team-b-name"
                        className="block text-xs text-slate-400 mb-1"
                      >
                        Team B Name
                      </label>
                      <input
                        id="team-b-name"
                        type="text"
                        value={teamBName}
                        onChange={(e) => setTeamBName(e.target.value)}
                        placeholder="Team B"
                        className="w-full min-h-[44px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-base text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <span className="text-xs font-medium text-slate-400">
                        {displayTeamA} Players
                      </span>
                      {Array.from({ length: effectivePlayers }, (_, i) => (
                        <input
                          key={`a-${i}`}
                          type="text"
                          aria-label={`${displayTeamA} Player ${i + 1}`}
                          value={teamAPlayers[i] || ''}
                          onChange={(e) => {
                            const next = [...teamAPlayers];
                            next[i] = e.target.value;
                            setTeamAPlayers(next);
                          }}
                          placeholder={`Player ${i + 1}`}
                          className="w-full min-h-[40px] bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-base text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                        />
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-xs font-medium text-slate-400">
                        {displayTeamB} Players
                      </span>
                      {Array.from({ length: effectivePlayers }, (_, i) => (
                        <input
                          key={`b-${i}`}
                          type="text"
                          aria-label={`${displayTeamB} Player ${i + 1}`}
                          value={teamBPlayers[i] || ''}
                          onChange={(e) => {
                            const next = [...teamBPlayers];
                            next[i] = e.target.value;
                            setTeamBPlayers(next);
                          }}
                          placeholder={`Player ${i + 1}`}
                          className="w-full min-h-[40px] bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-base text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Collapsible Turf Rules */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <button
            type="button"
            aria-expanded={showRules}
            onClick={() => setShowRules(!showRules)}
            className="w-full min-h-[44px] flex items-center justify-between p-4 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-slate-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-200">
                  Custom Turf Rules
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Wide/No-Ball runs, Rebowls, Last Man Batting
                </p>
              </div>
            </div>
            {showRules ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <AnimatePresence>
            {showRules && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-slate-800"
              >
                <div className="p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Wide Ball Runs</span>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          aria-pressed={rules.wideRuns === r}
                          onClick={() => setRules({ ...rules, wideRuns: r })}
                          className={`min-w-[40px] min-h-[40px] rounded-lg text-xs font-bold cursor-pointer ${
                            rules.wideRuns === r
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">No Ball Runs</span>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          aria-pressed={rules.noBallRuns === r}
                          onClick={() => setRules({ ...rules, noBallRuns: r })}
                          className={`min-w-[40px] min-h-[40px] rounded-lg text-xs font-bold cursor-pointer ${
                            rules.noBallRuns === r
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between min-h-[44px] pt-1 cursor-pointer">
                    <span className="text-slate-300">Rebowl Wide</span>
                    <input
                      type="checkbox"
                      checked={rules.rebowlWide}
                      onChange={(e) =>
                        setRules({ ...rules, rebowlWide: e.target.checked })
                      }
                      className="w-5 h-5 accent-emerald-500"
                    />
                  </label>

                  <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
                    <span className="text-slate-300">Rebowl No Ball</span>
                    <input
                      type="checkbox"
                      checked={rules.rebowlNoBall}
                      onChange={(e) =>
                        setRules({ ...rules, rebowlNoBall: e.target.checked })
                      }
                      className="w-5 h-5 accent-emerald-500"
                    />
                  </label>

                  <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
                    <span className="text-slate-300">Last Man Batting</span>
                    <input
                      type="checkbox"
                      checked={rules.lastManBatting}
                      onChange={(e) =>
                        setRules({ ...rules, lastManBatting: e.target.checked })
                      }
                      className="w-5 h-5 accent-emerald-500"
                    />
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Fixed Bottom Start Match Button */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-slate-950/90 backdrop-blur-md border-t border-slate-800/80 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="max-w-lg mx-auto">
          <button
            type="button"
            disabled={isTossing}
            onClick={handleStartMatch}
            className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-extrabold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="w-5 h-5 fill-current" />
            START MATCH
          </button>
        </div>
      </div>
    </div>
  );
};
