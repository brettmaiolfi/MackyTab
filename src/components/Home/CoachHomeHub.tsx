import React, { useState } from 'react';
import { 
  Play, 
  Users, 
  Calendar, 
  ShieldAlert, 
  Sparkles, 
  Heart, 
  CheckCircle2, 
  ChevronRight, 
  Clock, 
  MapPin, 
  Grid, 
  Camera
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { validatePreGameRoster, generateNJBEqualShiftMatrix } from '../../utils/njbRulesEngine';

interface CoachHomeHubProps {
  onOpenOCRModal: () => void;
  onOpenVoiceModal: () => void;
}

export const CoachHomeHub: React.FC<CoachHomeHubProps> = ({ onOpenOCRModal, onOpenVoiceModal }) => {
  const { 
    players, 
    events, 
    setActiveTab, 
    startLiveGame, 
    parentPosts,
    togglePlayerAttendance 
  } = useHoopStore();

  const [aiTip, setAiTip] = useState<string>('Press get tip for real-time NJB tactical suggestions.');
  const [loadingAi, setLoadingAi] = useState(false);

  const upcomingGames = events.filter(e => e.type === 'game');
  const nextGame = upcomingGames[0] || events[0];

  const presentPlayers = players.filter(p => p.attendanceStatus === 'present');
  const preGameCheck = validatePreGameRoster(players);
  const shiftPlan = generateNJBEqualShiftMatrix(players);

  const fetchAiTip = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai-coach-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameData: { currentPeriod: 1, presentCount: presentPlayers.length } })
      });
      const data = await res.json();
      if (data.tips && data.tips.length > 0) {
        setAiTip(data.tips[0]);
      }
    } catch {
      setAiTip('Focus on defensive communication and boxing out on every shot attempt.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Coach Command Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome Coach Miller
            </h1>
            <p className="text-slate-300 text-sm max-w-xl">
              Deterministic offline coaching, NJB equal shift rotations, live stat logging, and automated parent updates.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                if (nextGame) startLiveGame(nextGame.id);
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center space-x-2 transition-all transform active:scale-95 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Launch Live Game</span>
            </button>

            <button
              onClick={onOpenOCRModal}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-3 rounded-2xl border border-white/20 flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4 text-emerald-400" />
              <span>OCR Schedule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Next Game & NJB Pre-Game Checker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Next Game Focus Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base">Next Matchup</h2>
                <p className="text-xs text-slate-500">Upcoming NJB Schedule Event</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('schedule')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1 cursor-pointer"
            >
              <span>View Schedule</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {nextGame ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    {nextGame.homeOrAway === 'home' ? 'Home Game' : 'Away Game'}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                    {nextGame.title} {nextGame.opponent ? `vs ${nextGame.opponent}` : ''}
                  </h3>
                  <div className="flex flex-wrap items-center text-xs text-slate-600 gap-4 mt-2">
                    <span className="flex items-center">
                      <Clock className="w-3.5 h-3.5 text-slate-400 mr-1" />
                      {nextGame.date} at {nextGame.time}
                    </span>
                    <span className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1" />
                      {nextGame.location}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col justify-end items-end gap-2">
                  <button
                    onClick={() => startLiveGame(nextGame.id)}
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
                    <span>Start Game</span>
                  </button>
                </div>
              </div>

              {/* NJB Pre-Game Roster Readiness */}
              <div className={`p-4 rounded-xl border flex items-start space-x-3 ${
                preGameCheck.isValid 
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' 
                  : 'bg-amber-50/80 border-amber-200 text-amber-900'
              }`}>
                {preGameCheck.isValid ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="text-xs space-y-1">
                  <span className="font-bold block">
                    {preGameCheck.isValid ? 'Pre-Game Minimum 5-Player Requirement Passed' : 'Roster Alert'}
                  </span>
                  <p className="text-slate-700">{preGameCheck.message}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-4">No upcoming games scheduled.</p>
          )}
        </div>

        {/* Attendance & Quick Roster Check */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <h2 className="font-bold text-slate-900 text-base">Roster Attendance</h2>
            </div>
            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
              {presentPlayers.length} / {players.length} Present
            </span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {players.map(player => (
              <div key={player.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-700 w-6">#{player.number}</span>
                  <span className="font-semibold text-slate-900">{player.name}</span>
                </div>
                <button
                  onClick={() => togglePlayerAttendance(player.id, player.attendanceStatus === 'present' ? 'absent' : 'present')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all text-[11px] cursor-pointer ${
                    player.attendanceStatus === 'present' 
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  {player.attendanceStatus === 'present' ? 'Present' : 'Absent'}
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => setActiveTab('roster')}
            className="w-full text-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 py-1.5 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            Manage Roster & Details
          </button>
        </div>

      </div>

      {/* Grid: Equal Shift Rotation Preview & AI Coach Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* NJB Equal Shift Matrix Generator Preview */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Grid className="w-5 h-5 text-emerald-600" />
              <div>
                <h2 className="font-bold text-slate-900 text-base">Equal Shift Rotation Matrix</h2>
                <p className="text-xs text-slate-500">Automated NJB equal playtime distribution (N={presentPlayers.length})</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('resources')}
              className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
            >
              Full Rules
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-2 text-center text-xs font-bold text-slate-600">
              <div className="bg-slate-100 p-2 rounded-lg">P1</div>
              <div className="bg-slate-100 p-2 rounded-lg">P2</div>
              <div className="bg-slate-100 p-2 rounded-lg">P3</div>
              <div className="bg-slate-100 p-2 rounded-lg">P4</div>
              <div className="bg-slate-100 p-2 rounded-lg">P5</div>
            </div>

            {shiftPlan.shifts.length > 0 ? (
              <div className="grid grid-cols-5 gap-2 text-xs">
                {shiftPlan.shifts.map((s) => (
                  <div key={s.period} className="bg-slate-50 p-2 rounded-lg border border-slate-100 space-y-1 text-center">
                    <span className="font-extrabold text-emerald-700 block text-[11px]">5 Players</span>
                    <div className="text-[10px] text-slate-500 leading-tight truncate">
                      {s.onCourtPlayerIds.map(id => {
                        const p = players.find(x => x.id === id);
                        return p ? `#${p.number}` : id;
                      }).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-2">Need at least 5 present players to calculate shifts.</p>
            )}
          </div>
        </div>

        {/* AI Tactical Assistant */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <div>
                <h2 className="font-bold text-slate-900 text-base">AI Volunteer Coach Assistant</h2>
                <p className="text-xs text-slate-500">Gemini-driven tactical advice</p>
              </div>
            </div>
            <button
              onClick={fetchAiTip}
              disabled={loadingAi}
              className="text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
            >
              {loadingAi ? 'Thinking...' : 'Get Tip'}
            </button>
          </div>

          <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs text-slate-800 space-y-2">
            <span className="font-bold text-emerald-900 block">💡 Tactical Focus:</span>
            <p className="text-slate-700 leading-relaxed font-medium">{aiTip}</p>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
            <span>Parent Feed Posts: {parentPosts.length}</span>
            <button 
              onClick={() => setActiveTab('parent_hub')}
              className="text-emerald-600 font-bold hover:underline flex items-center space-x-1 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-red-500 fill-current" />
              <span>Go to Parent Hub</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
