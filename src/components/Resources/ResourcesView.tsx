import React, { useState } from 'react';
import { 
  BookOpen, 
  Grid, 
  Dumbbell, 
  ShieldCheck, 
  ChevronRight, 
  CheckCircle2, 
  Layers,
  Sparkles
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { generateNJBEqualShiftMatrix } from '../../utils/njbRulesEngine';

export const ResourcesView: React.FC = () => {
  const { playbookDrills, players } = useHoopStore();
  const [selectedRosterCount, setSelectedRosterCount] = useState<number>(8);
  const [activeCategory, setActiveCategory] = useState<'all' | 'Offense' | 'Defense' | 'Shooting'>('all');

  // Generate sample players for selected count N to render rotation matrix
  const samplePlayers = Array.from({ length: selectedRosterCount }, (_, idx) => ({
    id: `sim-p${idx + 1}`,
    name: `Player #${idx + 1}`,
    number: idx + 1,
    position: 'PG' as const,
    guardianName: 'Guardian',
    guardianPhone: '555',
    active: true,
    attendanceStatus: 'present' as const
  }));

  const simulatedShiftMatrix = generateNJBEqualShiftMatrix(samplePlayers);

  const filteredDrills = playbookDrills.filter(d => 
    activeCategory === 'all' ? true : d.category === activeCategory
  );

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xl space-y-2">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Coaching Resources & NJB Rules</h1>
            <p className="text-xs text-slate-500">Official NJB Chapter Guidelines, Equal Shift Matrix, and Drills</p>
          </div>
        </div>
      </div>

      {/* NJB Equal Shift Matrix Generator Tool */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Grid className="w-5 h-5 text-emerald-600" />
              <h2 className="font-extrabold text-slate-900 text-base">NJB Equal Playing Time Matrix Calculator</h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Deterministic period distribution for roster sizes N = 5 to 12.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700">Roster Size (N):</span>
            <select
              value={selectedRosterCount}
              onChange={(e) => setSelectedRosterCount(Number(e.target.value))}
              className="bg-slate-100 font-extrabold text-emerald-700 p-2 rounded-xl border border-slate-200 text-xs focus:outline-none"
            >
              {[5, 6, 7, 8, 9, 10, 11, 12].map(n => (
                <option key={n} value={n}>{n} Players</option>
              ))}
            </select>
          </div>
        </div>

        {/* Matrix Visualization */}
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-3 text-center text-xs font-extrabold">
            {[1, 2, 3, 4, 5].map(p => (
              <div key={p} className="bg-slate-900 text-white p-2.5 rounded-xl">
                Period {p}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-3 text-xs">
            {simulatedShiftMatrix.shifts.map((shift) => (
              <div key={shift.period} className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-2">
                <span className="text-[11px] font-bold text-emerald-700 block uppercase border-b border-slate-200 pb-1">
                  On Court (5)
                </span>
                <div className="space-y-1 text-[11px] font-semibold text-slate-800">
                  {shift.onCourtPlayerIds.map(id => (
                    <div key={id} className="bg-white p-1 rounded border border-slate-100 text-slate-700">
                      {id.replace('sim-', '').toUpperCase()}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Breakdown summary */}
          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
            <span className="font-bold block">Equal Distribution Rules for N = {selectedRosterCount}:</span>
            <p className="text-slate-700">
              Each player present receives between {Math.floor(25 / selectedRosterCount)} and {Math.ceil(25 / selectedRosterCount)} periods of active play time across 5 periods.
            </p>
          </div>
        </div>
      </div>

      {/* Official NJB Rulebook Reference Accordion */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h2 className="font-extrabold text-slate-900 text-base">NJB Chapter Regulations Reference</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <span className="font-bold text-slate-900 block text-sm">1. Pre-Game 5-Player Rule</span>
            <p className="text-slate-600 leading-relaxed">
              Teams must have at least 5 eligible players in uniform on court at scheduled tip-off time. A 10-minute grace period applies before forfeiture.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <span className="font-bold text-slate-900 block text-sm">2. 5-Period Equal Play Rule</span>
            <p className="text-slate-600 leading-relaxed">
              Games consist of five 6-minute periods with running clock except last 2 minutes of 5th period. No player may play 4 periods before all players have played 2 periods.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <span className="font-bold text-slate-900 block text-sm">3. Sub-5 "Man-Down" Emergency</span>
            <p className="text-slate-600 leading-relaxed">
              If a team drops below 5 players due to fouls/injury, opposing coach determines whether to play 4-on-4 or permit fouled-out player to return under tech foul penalty.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <span className="font-bold text-slate-900 block text-sm">4. Defensive Restrictions</span>
            <p className="text-slate-600 leading-relaxed">
              No backcourt pressure permitted in Rookie / Bantam divisions until 5th period if lead is under 10 points.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Youth Playbook & Drills */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Dumbbell className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-slate-900 text-base">Practice Drills & Motion Playbook</h2>
          </div>

          <div className="flex space-x-1.5 text-xs">
            {(['all', 'Offense', 'Defense', 'Shooting'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  activeCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredDrills.map((drill) => (
            <div key={drill.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {drill.category} • {drill.durationMinutes} Mins
                </span>
                <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border">
                  {drill.recommendedAge}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-sm">{drill.title}</h3>
              <p className="text-xs text-slate-600">{drill.description}</p>

              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1 text-xs">
                <span className="font-extrabold text-slate-800 block text-[11px] uppercase">Diagram Steps:</span>
                <ol className="list-decimal list-inside text-slate-600 space-y-1 text-[11px]">
                  {drill.diagramSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
