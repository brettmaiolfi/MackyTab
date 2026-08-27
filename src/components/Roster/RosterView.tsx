import React, { useState } from 'react';
import { 
  UserPlus, 
  Phone, 
  ShieldCheck, 
  AlertCircle, 
  UserCheck, 
  HeartHandshake, 
  Edit3,
  Check,
  X
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { Player, Position } from '../../types';
import { validatePreGameRoster } from '../../utils/njbRulesEngine';

export const RosterView: React.FC = () => {
  const { players, addPlayer, updatePlayer, togglePlayerAttendance } = useHoopStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [number, setNumber] = useState(1);
  const [position, setPosition] = useState<Position>('PG');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');

  const preGameCheck = validatePreGameRoster(players);
  const presentCount = players.filter(p => p.attendanceStatus === 'present').length;

  const handleSavePlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !guardianName) return;

    if (editingPlayer) {
      await updatePlayer(editingPlayer.id, {
        name,
        number: Number(number),
        position,
        guardianName,
        guardianPhone,
        medicalNotes,
      });
      setEditingPlayer(null);
    } else {
      await addPlayer({
        name,
        number: Number(number),
        position,
        guardianName,
        guardianPhone,
        medicalNotes,
        active: true,
        attendanceStatus: 'present',
      });
    }

    resetForm();
    setShowAddModal(false);
  };

  const resetForm = () => {
    setName('');
    setNumber(1);
    setPosition('PG');
    setGuardianName('');
    setGuardianPhone('');
    setMedicalNotes('');
  };

  const openEdit = (player: Player) => {
    setEditingPlayer(player);
    setName(player.name);
    setNumber(player.number);
    setPosition(player.position);
    setGuardianName(player.guardianName);
    setGuardianPhone(player.guardianPhone);
    setMedicalNotes(player.medicalNotes || '');
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header & Pre-Game Minimum Checker */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Team Roster & Attendance</h1>
            <p className="text-xs text-slate-500 mt-1">
              NJB Chapter Roster ({players.length} Total Players, {presentCount} Present for Next Match)
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setEditingPlayer(null);
              setShowAddModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Player</span>
          </button>
        </div>

        {/* NJB 5-Player Rule Banner */}
        <div className={`p-4 rounded-xl border flex items-center justify-between text-xs ${
          preGameCheck.isValid 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">{preGameCheck.message}</span>
          </div>
          <span className="font-extrabold bg-white px-2.5 py-1 rounded-md border text-slate-800">
            {presentCount} / 5 Min
          </span>
        </div>
      </div>

      {/* Roster Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {players.map((player) => (
          <div 
            key={player.id}
            className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all space-y-4 relative"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-lg shadow-md">
                  #{player.number}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{player.name}</h3>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                    Pos: {player.position}
                  </span>
                </div>
              </div>

              <button
                onClick={() => openEdit(player)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>

            {/* Attendance Status Buttons */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Game Day Attendance</span>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(['present', 'late', 'absent'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => togglePlayerAttendance(player.id, status)}
                    className={`py-1.5 rounded-lg font-bold text-[11px] capitalize transition-all cursor-pointer ${
                      player.attendanceStatus === status
                        ? status === 'present' 
                          ? 'bg-emerald-600 text-white shadow-xs' 
                          : status === 'late' 
                            ? 'bg-amber-500 text-white shadow-xs' 
                            : 'bg-red-500 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Guardian & Medical Info */}
            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">Guardian: {player.guardianName}</span>
                <span className="flex items-center text-slate-500">
                  <Phone className="w-3 h-3 mr-1 text-slate-400" />
                  {player.guardianPhone}
                </span>
              </div>
              {player.medicalNotes && (
                <p className="text-[11px] text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200/60 font-medium">
                  <strong>Medical:</strong> {player.medicalNotes}
                </p>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Add / Edit Player Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingPlayer ? 'Edit Player' : 'Add Youth Player'}
              </h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlayer} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Player Full Name</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    placeholder="e.g. Jackson Lee"
                    required 
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jersey #</label>
                  <input 
                    type="number" 
                    value={number} 
                    onChange={e => setNumber(Number(e.target.value))} 
                    required 
                    min={0}
                    max={99}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Primary Position</label>
                <select 
                  value={position} 
                  onChange={e => setPosition(e.target.value as Position)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                >
                  <option value="PG">Point Guard (PG)</option>
                  <option value="SG">Shooting Guard (SG)</option>
                  <option value="SF">Small Forward (SF)</option>
                  <option value="PF">Power Forward (PF)</option>
                  <option value="C">Center (C)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Guardian Name</label>
                  <input 
                    type="text" 
                    value={guardianName} 
                    onChange={e => setGuardianName(e.target.value)} 
                    placeholder="Parent / Guardian"
                    required
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Guardian Phone</label>
                  <input 
                    type="tel" 
                    value={guardianPhone} 
                    onChange={e => setGuardianPhone(e.target.value)} 
                    placeholder="(555) 000-0000"
                    required
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Medical / Asthma Notes (Optional)</label>
                <textarea 
                  value={medicalNotes} 
                  onChange={e => setMedicalNotes(e.target.value)} 
                  placeholder="e.g. Asthma inhaler in bench bag."
                  rows={2}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
                >
                  Save Player
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
