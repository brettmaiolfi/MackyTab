import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  MapPin, 
  Clock, 
  Play, 
  BarChart3, 
  Camera, 
  CheckCircle,
  FileText
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { GameEvent, EventType } from '../../types';

interface ScheduleViewProps {
  onOpenOCRModal: () => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ onOpenOCRModal }) => {
  const { 
    events, 
    addEvent, 
    selectedEventId, 
    setSelectedEventId, 
    startLiveGame, 
    setActiveTab,
    statRecords
  } = useHoopStore();

  const [filter, setFilter] = useState<'all' | 'game' | 'practice'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New event form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventType>('game');
  const [opponent, setOpponent] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('2026-08-20');
  const [time, setTime] = useState('10:00 AM');
  const [homeOrAway, setHomeOrAway] = useState<'home' | 'away'>('home');
  const [notes, setNotes] = useState('');

  const filteredEvents = events.filter(e => filter === 'all' ? true : e.type === filter);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !location) return;

    await addEvent({
      title,
      type,
      opponent: type === 'game' ? opponent : undefined,
      location,
      date,
      time,
      homeOrAway: type === 'game' ? homeOrAway : undefined,
      status: 'upcoming',
      notes,
    });

    setTitle('');
    setOpponent('');
    setLocation('');
    setNotes('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xl">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Team Schedule & Games</h1>
          <p className="text-xs text-slate-500 mt-1">
            All stats, box scores, and parent updates are bound strictly to a unique event ID.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenOCRModal}
            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Camera className="w-4 h-4 text-emerald-600" />
            <span>Scan OCR Schedule</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            filter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Events ({events.length})
        </button>
        <button
          onClick={() => setFilter('game')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            filter === 'game' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Games ({events.filter(e => e.type === 'game').length})
        </button>
        <button
          onClick={() => setFilter('practice')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            filter === 'practice' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Practices ({events.filter(e => e.type === 'practice').length})
        </button>
      </div>

      {/* Events List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredEvents.map((ev) => {
          const isSelected = selectedEventId === ev.id;
          const eventStatsCount = statRecords.filter(s => s.eventId === ev.id).length;

          return (
            <div 
              key={ev.id}
              className={`bg-white rounded-2xl p-6 border transition-all shadow-md hover:shadow-xl space-y-4 ${
                isSelected ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                    ev.type === 'game' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {ev.type} {ev.homeOrAway ? `• ${ev.homeOrAway}` : ''}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">
                    {ev.title} {ev.opponent ? `vs ${ev.opponent}` : ''}
                  </h3>
                </div>

                <button
                  onClick={() => setSelectedEventId(ev.id)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isSelected ? 'Active Event' : 'Select'}
                </button>
              </div>

              <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-800">{ev.date} at {ev.time}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ev.location}</span>
                </div>
                {ev.notes && (
                  <div className="flex items-start space-x-2 pt-1 border-t border-slate-200/60">
                    <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                    <span className="italic text-slate-500">{ev.notes}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                  <span>{eventStatsCount} Stats Logged</span>
                </div>

                {ev.type === 'game' && (
                  <button
                    onClick={() => {
                      setSelectedEventId(ev.id);
                      startLiveGame(ev.id);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
                    <span>Track Live Game</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900">Add Schedule Event</h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Event Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="e.g. NJB Game 3 or Team Practice"
                  required 
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Event Type</label>
                  <select 
                    value={type} 
                    onChange={e => setType(e.target.value as EventType)}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    <option value="game">Game</option>
                    <option value="practice">Practice</option>
                  </select>
                </div>

                {type === 'game' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Opponent Name</label>
                    <input 
                      type="text" 
                      value={opponent} 
                      onChange={e => setOpponent(e.target.value)} 
                      placeholder="e.g. Tustin Lakers"
                      className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date</label>
                  <input 
                    type="date" 
                    value={date} 
                    onChange={e => setDate(e.target.value)} 
                    required
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Time</label>
                  <input 
                    type="text" 
                    value={time} 
                    onChange={e => setTime(e.target.value)} 
                    placeholder="10:00 AM"
                    required
                    className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Location / Gym Court</label>
                <input 
                  type="text" 
                  value={location} 
                  onChange={e => setLocation(e.target.value)} 
                  placeholder="e.g. Northwood Gym Court 1"
                  required
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes / Reminders</label>
                <textarea 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)} 
                  placeholder="e.g. Wear blue away jerseys."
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
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
