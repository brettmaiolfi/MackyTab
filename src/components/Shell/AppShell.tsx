import React, { useEffect } from 'react';
import { 
  Home, 
  Calendar, 
  Users, 
  BarChart3, 
  BookOpen, 
  Heart, 
  Wifi, 
  WifiOff, 
  Flame, 
  ShieldCheck,
  Activity
} from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';

interface AppShellProps {
  children: React.ReactNode;
}

interface NavItem {
  id: 'home' | 'schedule' | 'roster' | 'stats' | 'resources' | 'parent_hub';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { 
    activeTab, 
    setActiveTab, 
    isOnline, 
    events, 
    selectedEventId, 
    setSelectedEventId,
    activeGameEventId,
    ourScore,
    opponentScore,
    currentPeriod,
    isTimerRunning,
    loadInitialData
  } = useHoopStore();

  useEffect(() => {
    loadInitialData();
  }, []);

  const selectedEvent = events.find(e => e.id === (activeGameEventId || selectedEventId)) || events[0];

  const navItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'roster', label: 'Roster', icon: Users },
    { id: 'stats', label: 'Stat Tracker', icon: BarChart3, badge: activeGameEventId ? 'LIVE' : undefined },
    { id: 'resources', label: 'Resources', icon: BookOpen },
    { id: 'parent_hub', label: 'Parent Hub', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">NJB HoopCraft</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-emerald-200">
                  v5.0
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">Youth Coaching Engine & Parent Portal</p>
            </div>
          </div>

          {/* Center Game Ticker / Event Selector */}
          {selectedEvent && (
            <div className="hidden md:flex items-center bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700">
              <span className="font-semibold text-slate-900 mr-2">Active Event:</span>
              <select 
                value={selectedEvent.id} 
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="bg-transparent font-medium text-emerald-700 focus:outline-none cursor-pointer"
              >
                {events.map(ev => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} {ev.opponent ? `vs ${ev.opponent}` : ''} ({ev.date})
                  </option>
                ))}
              </select>
              {activeGameEventId && (
                <div className="ml-3 flex items-center space-x-2 bg-emerald-600 text-white px-2 py-0.5 rounded-md text-[11px] font-bold animate-pulse">
                  <Activity className="w-3 h-3" />
                  <span>P{currentPeriod} | {ourScore} - {opponentScore}</span>
                </div>
              )}
            </div>
          )}

          {/* Offline/Online System Status Pill */}
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
              isOnline 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Offline Core Ready + Cloud Sync</span>
                  <span className="sm:hidden">Synced</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                  <span>Offline Local Mode</span>
                </>
              )}
            </div>

            <div className="hidden lg:flex items-center text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 mr-1" />
              <span>NJB Rules Enforced</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
        {children}
      </main>

      {/* Bottom Navigation Bar for Mobile & Desktop Shell Navigation */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-50 shadow-2xl">
        <div className="max-w-4xl mx-auto px-2 sm:px-6 flex justify-around items-center h-16">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'text-emerald-600 font-bold' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/60 font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  {item.badge && (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-extrabold px-1 rounded-full animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-0.5 tracking-tight">{item.label}</span>
                {isActive && (
                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-emerald-600" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
