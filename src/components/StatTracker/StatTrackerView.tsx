import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Mic, 
  Undo2, 
  ShieldAlert, 
  Users, 
  Plus, 
  Activity,
  Award,
  Clock,
  ArrowRightLeft,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { StatType } from '../../types';
import { checkManDownEmergency } from '../../utils/njbRulesEngine';

interface StatTrackerViewProps {
  onOpenVoiceModal: () => void;
}

export const StatTrackerView: React.FC<StatTrackerViewProps> = ({ onOpenVoiceModal }) => {
  const { 
    players, 
    events, 
    selectedEventId, 
    activeGameEventId,
    currentPeriod, 
    setPeriod,
    periodTimerSeconds,
    isTimerRunning,
    toggleTimer,
    resetTimer,
    tickTimer,
    onCourtPlayerIds,
    substitutePlayerIds,
    substitutePlayers,
    applyNJBAutoRotation,
    ourScore,
    opponentScore,
    statRecords,
    logStat,
    undoLastStat,
    foulsCount,
    manDownEmergency
  } = useHoopStore();

  const [selectedPlayerForSub, setSelectedPlayerForSub] = useState<string | null>(null);
  const [showSubModal, setShowSubModal] = useState(false);

  const activeEvent = events.find(e => e.id === (activeGameEventId || selectedEventId)) || events[0];

  // Timer interval tick effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        tickTimer();
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const onCourtPlayers = players.filter(p => onCourtPlayerIds.includes(p.id));
  const benchPlayers = players.filter(p => substitutePlayerIds.includes(p.id));

  const emergency = checkManDownEmergency(onCourtPlayers.length, players.filter(p => p.attendanceStatus === 'present').length);

  // Compute Box Score totals for selected event
  const eventStats = statRecords.filter(s => s.eventId === (activeEvent?.id || 'evt-101'));

  const boxScores = players.map(p => {
    const pStats = eventStats.filter(s => s.playerId === p.id);
    const pts = pStats.reduce((acc, s) => acc + s.pointsValue, 0);
    const rebs = pStats.filter(s => s.type === 'reb_off' || s.type === 'reb_def').length;
    const asts = pStats.filter(s => s.type === 'ast').length;
    const stls = pStats.filter(s => s.type === 'stl').length;
    const blks = pStats.filter(s => s.type === 'blk').length;
    const tovs = pStats.filter(s => s.type === 'tov').length;
    const fouls = pStats.filter(s => s.type === 'foul').length;

    return {
      player: p,
      pts,
      rebs,
      asts,
      stls,
      blks,
      tovs,
      fouls,
    };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Game Control Board & Scoreboard */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl space-y-6 relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/50">
              Live Event Stat Tracker • Event ID: {activeEvent?.id}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-2">
              {activeEvent?.title} {activeEvent?.opponent ? `vs ${activeEvent.opponent}` : ''}
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenVoiceModal}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-2 transition-all active:scale-95 cursor-pointer"
            >
              <Mic className="w-4 h-4 text-emerald-200 animate-pulse" />
              <span>Voice-to-Stat</span>
            </button>

            <button
              onClick={undoLastStat}
              disabled={eventStats.length === 0}
              className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-700 flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Undo2 className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Undo Stat</span>
            </button>
          </div>
        </div>

        {/* Score & Timer Display */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-slate-800/60 p-6 rounded-2xl border border-slate-700/50">
          
          {/* Team Score */}
          <div className="flex items-center justify-around sm:justify-center space-x-8">
            <div className="text-center">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block">Our Team</span>
              <span className="text-4xl sm:text-5xl font-black text-emerald-400 font-mono tracking-tight">{ourScore}</span>
            </div>
            <span className="text-2xl font-bold text-slate-600 font-mono">:</span>
            <div className="text-center">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block">Opponent</span>
              <span className="text-4xl sm:text-5xl font-black text-slate-300 font-mono tracking-tight">{opponentScore}</span>
            </div>
          </div>

          {/* NJB Period Selector */}
          <div className="flex flex-col items-center space-y-2">
            <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">NJB Game Period</span>
            <div className="flex space-x-1.5">
              {[1, 2, 3, 4, 5].map((period) => (
                <button
                  key={period}
                  onClick={() => setPeriod(period)}
                  className={`w-9 h-9 rounded-xl font-black text-sm transition-all cursor-pointer ${
                    currentPeriod === period 
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 scale-105' 
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  P{period}
                </button>
              ))}
            </div>
          </div>

          {/* Period Timer Controls */}
          <div className="flex flex-col items-center justify-center space-y-2">
            <span className="text-3xl font-black text-white font-mono tracking-widest bg-slate-900/80 px-6 py-1.5 rounded-xl border border-slate-700">
              {formatTimer(periodTimerSeconds)}
            </span>
            <div className="flex items-center space-x-2 text-xs">
              <button
                onClick={toggleTimer}
                className={`px-4 py-1.5 rounded-xl font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  isTimerRunning 
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' 
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                }`}
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isTimerRunning ? 'PAUSE' : 'START'}</span>
              </button>

              <button
                onClick={resetTimer}
                className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl transition-colors cursor-pointer"
                title="Reset Period Clock"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* NJB Auto Rotation & Man Down Alert Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/40 p-4 rounded-xl border border-slate-700/60 text-xs">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300 font-medium">On-Court: {onCourtPlayers.length} Players • Bench: {benchPlayers.length} Substitutes</span>
          </div>

          <button
            onClick={applyNJBAutoRotation}
            className="bg-slate-700 hover:bg-slate-600 text-emerald-300 font-bold px-3.5 py-1.5 rounded-lg border border-slate-600 flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Apply NJB P{currentPeriod} Shift Matrix</span>
          </button>
        </div>

        {/* Sub-5 Emergency Banner if active */}
        {emergency.isEmergency && (
          <div className="p-4 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-200 text-xs space-y-2">
            <div className="flex items-center space-x-2 font-bold text-amber-300">
              <ShieldAlert className="w-4 h-4" />
              <span>{emergency.title}</span>
            </div>
            <p className="text-slate-300">NJB Chapter Emergency Rules Triggered:</p>
            <ul className="list-disc list-inside space-y-1 text-slate-300 font-medium">
              {emergency.options.map((opt, idx) => (
                <li key={idx}>{opt}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* On-Court Players Stat Logging Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-emerald-600" />
            <span>Tap-to-Log Active Court Players (Period {currentPeriod})</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500">Tap stat button to immediately record action</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {onCourtPlayers.map((player) => {
            const fouls = foulsCount[player.id] || 0;
            const isFouledOut = fouls >= 5;

            return (
              <div 
                key={player.id}
                className={`bg-white rounded-2xl p-5 border shadow-xl transition-all space-y-3 relative ${
                  isFouledOut ? 'border-red-400 bg-red-50/20' : 'border-slate-200/80 hover:border-emerald-500/60'
                }`}
              >
                {/* Player Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-black text-base flex items-center justify-center">
                      #{player.number}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{player.name}</h3>
                      <span className="text-[11px] font-semibold text-slate-500">Pos: {player.position}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      fouls >= 4 ? 'bg-red-100 text-red-800 border border-red-200 font-extrabold' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {fouls} / 5 Fouls
                    </span>

                    <button
                      onClick={() => {
                        setSelectedPlayerForSub(player.id);
                        setShowSubModal(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title="Substitute player"
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Scoring Buttons Grid */}
                <div className="grid grid-cols-3 gap-1.5 text-xs font-bold pt-1">
                  <button
                    onClick={() => logStat(player.id, 'pts2_made')}
                    className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    +2 PTS
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'pts2_miss')}
                    className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all active:scale-95 cursor-pointer"
                  >
                    Miss 2
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'pts3_made')}
                    className="py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    +3 PTS
                  </button>
                </div>

                {/* Free Throws & Rebounds */}
                <div className="grid grid-cols-4 gap-1.5 text-[11px] font-bold">
                  <button
                    onClick={() => logStat(player.id, 'ft_made')}
                    className="py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    +1 FT
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'ft_miss')}
                    className="py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all active:scale-95 cursor-pointer"
                  >
                    FT Miss
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'reb_def')}
                    className="py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    D-REB
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'reb_off')}
                    className="py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    O-REB
                  </button>
                </div>

                {/* Other Stats Row */}
                <div className="grid grid-cols-4 gap-1.5 text-[11px] font-bold">
                  <button
                    onClick={() => logStat(player.id, 'ast')}
                    className="py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    AST
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'stl')}
                    className="py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    STL
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'blk')}
                    className="py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    BLK
                  </button>
                  <button
                    onClick={() => logStat(player.id, 'foul')}
                    className="py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white transition-all active:scale-95 cursor-pointer"
                  >
                    FOUL
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Live Event Box Score Table */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-extrabold text-slate-900">Event Box Score (Event ID: {activeEvent?.id})</h2>
          <span className="text-xs text-slate-500 font-medium">Real-time Local Calculations</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-medium text-slate-700">
            <thead className="bg-slate-50 text-slate-900 font-extrabold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-3">Player</th>
                <th className="p-3 text-center">PTS</th>
                <th className="p-3 text-center">REB</th>
                <th className="p-3 text-center">AST</th>
                <th className="p-3 text-center">STL</th>
                <th className="p-3 text-center">BLK</th>
                <th className="p-3 text-center">TOV</th>
                <th className="p-3 text-center">FOULS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {boxScores.map(({ player, pts, rebs, asts, stls, blks, tovs, fouls }) => (
                <tr key={player.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-bold text-slate-900 flex items-center space-x-2">
                    <span className="w-5 text-slate-400">#{player.number}</span>
                    <span>{player.name}</span>
                  </td>
                  <td className="p-3 text-center font-extrabold text-emerald-700">{pts}</td>
                  <td className="p-3 text-center font-semibold">{rebs}</td>
                  <td className="p-3 text-center font-semibold">{asts}</td>
                  <td className="p-3 text-center font-semibold">{stls}</td>
                  <td className="p-3 text-center font-semibold">{blks}</td>
                  <td className="p-3 text-center font-semibold text-slate-400">{tovs}</td>
                  <td className={`p-3 text-center font-bold ${fouls >= 4 ? 'text-red-600' : 'text-slate-700'}`}>{fouls}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bench Substitution Modal */}
      {showSubModal && selectedPlayerForSub && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">Select Bench Substitute</h2>
              <button 
                onClick={() => setShowSubModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Substituting out <strong className="text-slate-900">#{players.find(p => p.id === selectedPlayerForSub)?.number} {players.find(p => p.id === selectedPlayerForSub)?.name}</strong>:
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {benchPlayers.map(sub => (
                <button
                  key={sub.id}
                  onClick={() => {
                    substitutePlayers(sub.id, selectedPlayerForSub);
                    setShowSubModal(false);
                    setSelectedPlayerForSub(null);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-all text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-6 font-bold text-slate-500">#{sub.number}</span>
                    <span>{sub.name} ({sub.position})</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">Sub In</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
