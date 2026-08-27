import { create } from 'zustand';
import { storage } from '../utils/indexedDb';
import { 
  Player, GameEvent, StatRecord, ParentFeedPost, 
  PlaybookDrill, KeyframeMedia, StatType, PlayerBoxScore 
} from '../types';
import { generateNJBEqualShiftMatrix } from '../utils/njbRulesEngine';

interface HoopState {
  // App domain state
  players: Player[];
  events: GameEvent[];
  selectedEventId: string | null;
  statRecords: StatRecord[];
  parentPosts: ParentFeedPost[];
  playbookDrills: PlaybookDrill[];
  keyframes: KeyframeMedia[];

  // Live Game State
  activeGameEventId: string | null;
  currentPeriod: number; // 1..5
  periodTimerSeconds: number; // 360 sec = 6 min
  isTimerRunning: boolean;
  onCourtPlayerIds: string[];
  substitutePlayerIds: string[];
  ourScore: number;
  opponentScore: number;
  foulsCount: Record<string, number>;
  manDownEmergency: boolean;

  // Sync / Offline status
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncedAt: string;

  // Navigation UI
  activeTab: 'home' | 'schedule' | 'roster' | 'stats' | 'resources' | 'parent_hub';

  // Actions
  setActiveTab: (tab: HoopState['activeTab']) => void;
  loadInitialData: () => Promise<void>;
  
  // Player actions
  addPlayer: (player: Omit<Player, 'id'>) => Promise<void>;
  updatePlayer: (id: string, updates: Partial<Player>) => Promise<void>;
  togglePlayerAttendance: (id: string, status: Player['attendanceStatus']) => Promise<void>;
  
  // Event actions
  addEvent: (event: Omit<GameEvent, 'id'>) => Promise<void>;
  updateEvent: (id: string, updates: Partial<GameEvent>) => Promise<void>;
  setSelectedEventId: (id: string | null) => void;

  // Live Stat Tracking
  startLiveGame: (eventId: string) => void;
  endLiveGame: () => void;
  logStat: (playerId: string, statType: StatType) => Promise<void>;
  undoLastStat: () => Promise<void>;
  setPeriod: (period: number) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  tickTimer: () => void;
  substitutePlayers: (inPlayerId: string, outPlayerId: string) => void;
  applyNJBAutoRotation: () => void;
  
  // Parent Hub
  addParentPost: (post: Omit<ParentFeedPost, 'id' | 'timestamp' | 'likes'>) => Promise<void>;
  likeParentPost: (postId: string) => Promise<void>;

  // Media / Keyframes
  addKeyframeMedia: (media: Omit<KeyframeMedia, 'id'>) => Promise<void>;
}

// Initial mock data for first boot
const DEFAULT_PLAYERS: Player[] = [
  { id: 'p1', name: 'Jackson Lee', number: 10, position: 'PG', guardianName: 'Sarah Lee', guardianPhone: '(555) 234-5678', active: true, attendanceStatus: 'present' },
  { id: 'p2', name: 'Marcus Vance', number: 23, position: 'SG', guardianName: 'David Vance', guardianPhone: '(555) 345-6789', active: true, attendanceStatus: 'present' },
  { id: 'p3', name: 'Trey Thompson', number: 5, position: 'SF', guardianName: 'Angela Thompson', guardianPhone: '(555) 456-7890', active: true, attendanceStatus: 'present' },
  { id: 'p4', name: 'Liam Garcia', number: 12, position: 'PF', guardianName: 'Carlos Garcia', guardianPhone: '(555) 567-8901', active: true, attendanceStatus: 'present' },
  { id: 'p5', name: 'Kobe Miller', number: 8, position: 'C', guardianName: 'Rachel Miller', guardianPhone: '(555) 678-9012', active: true, attendanceStatus: 'present' },
  { id: 'p6', name: 'Sam Chen', number: 3, position: 'PG', guardianName: 'Wei Chen', guardianPhone: '(555) 789-0123', active: true, attendanceStatus: 'present' },
  { id: 'p7', name: 'Devon Reed', number: 15, position: 'SG', guardianName: 'Karen Reed', guardianPhone: '(555) 890-1234', active: true, attendanceStatus: 'present' },
  { id: 'p8', name: 'Ethan Patel', number: 21, position: 'PF', guardianName: 'Amit Patel', guardianPhone: '(555) 901-2345', active: true, attendanceStatus: 'present' },
];

const DEFAULT_EVENTS: GameEvent[] = [
  {
    id: 'evt-101',
    type: 'game',
    title: 'NJB Regular Season Game 1',
    opponent: 'Irvine Wildcats',
    location: 'Northwood High School Gym - Court 1',
    date: '2026-08-15',
    time: '10:00 AM',
    homeOrAway: 'home',
    status: 'upcoming',
    ourScore: 0,
    opponentScore: 0,
    notes: 'Pre-game minimum 5-player check required at 9:30 AM.'
  },
  {
    id: 'evt-102',
    type: 'practice',
    title: 'Offensive Spacing & Motion Drill',
    location: 'Tustin Community Center',
    date: '2026-08-12',
    time: '5:30 PM',
    status: 'upcoming',
    notes: 'Focus on 5-out motion offense and boxing out.'
  },
  {
    id: 'evt-103',
    type: 'game',
    title: 'NJB Regular Season Game 2',
    opponent: 'Yorba Linda Thunder',
    location: 'Yorba Linda Community Gym',
    date: '2026-08-22',
    time: '11:30 AM',
    homeOrAway: 'away',
    status: 'upcoming',
  }
];

const DEFAULT_DRILLS: PlaybookDrill[] = [
  {
    id: 'drill-1',
    title: '5-Out Motion & Give-and-Go',
    category: 'Offense',
    durationMinutes: 15,
    description: 'Teach players space awareness, cutting after pass, and filling open perimeter spots.',
    diagramSteps: [
      'Point Guard passes to Wing.',
      'PG hard cuts through the lane to the opposite corner.',
      'Trail player rotates to top of key.',
      'Look for back-door pass if defender overplays.'
    ],
    recommendedAge: 'Rookie (3-4)'
  },
  {
    id: 'drill-2',
    title: 'Shell Defense & Help Side Positioning',
    category: 'Defense',
    durationMinutes: 20,
    description: 'Reinforce ball-you-man triangle concept, jump to the ball, and weak-side rotation.',
    diagramSteps: [
      '4 offensive players on perimeter, 4 defensive players in shell.',
      'Ball moves around key: defender on ball presses up.',
      'Help-side defenders sink into the key on line-of-ball.',
      'On pass to wing, loud "BALL!" call from defender.'
    ],
    recommendedAge: 'Bantam (5-6)'
  },
  {
    id: 'drill-3',
    title: 'Mikan Layup Drill & Rebound Outlet',
    category: 'Shooting',
    durationMinutes: 10,
    description: 'Rhythm layup footwork off right and left foot under the basket, high hands, quick chin-and-pivot.',
    diagramSteps: [
      'Player stands directly under net.',
      'Reverse layup right hand -> grab rebound out of net -> reverse layup left hand.',
      'Keep ball above chin level.'
    ],
    recommendedAge: 'Micro (K-2)'
  }
];

const DEFAULT_POSTS: ParentFeedPost[] = [
  {
    id: 'post-1',
    eventId: 'evt-101',
    timestamp: '10 mins ago',
    type: 'coach_note',
    title: 'Game 1 Readiness & Arrival Time',
    content: 'Parents! Please have players at Northwood Gym by 9:30 AM in white home jerseys. Don\'t forget water bottles and labeled basketballs.',
    author: 'Coach Miller',
    likes: 8,
    pinned: true
  },
  {
    id: 'post-2',
    eventId: 'evt-101',
    timestamp: '1 hour ago',
    type: 'stat_milestone',
    title: 'Equal Playtime Shift Matrix Finalized',
    content: 'All 8 roster players present will receive equal period distributions in accordance with NJB Chapter regulations.',
    author: 'Stat Keeper',
    likes: 12
  }
];

export const useHoopStore = create<HoopState>((set, get) => ({
  players: [],
  events: [],
  selectedEventId: 'evt-101',
  statRecords: [],
  parentPosts: [],
  playbookDrills: DEFAULT_DRILLS,
  keyframes: [],

  activeGameEventId: null,
  currentPeriod: 1,
  periodTimerSeconds: 360, // 6 minutes
  isTimerRunning: false,
  onCourtPlayerIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
  substitutePlayerIds: ['p6', 'p7', 'p8'],
  ourScore: 0,
  opponentScore: 0,
  foulsCount: {},
  manDownEmergency: false,

  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  isSyncing: false,
  lastSyncedAt: new Date().toLocaleTimeString(),

  activeTab: 'home',

  setActiveTab: (tab) => set({ activeTab: tab }),

  loadInitialData: async () => {
    const savedPlayers = await storage.getItem<Player[]>('njb_players', DEFAULT_PLAYERS);
    const savedEvents = await storage.getItem<GameEvent[]>('njb_events', DEFAULT_EVENTS);
    const savedStats = await storage.getItem<StatRecord[]>('njb_stats', []);
    const savedPosts = await storage.getItem<ParentFeedPost[]>('njb_posts', DEFAULT_POSTS);

    set({
      players: savedPlayers,
      events: savedEvents,
      statRecords: savedStats,
      parentPosts: savedPosts,
      onCourtPlayerIds: savedPlayers.slice(0, 5).map(p => p.id),
      substitutePlayerIds: savedPlayers.slice(5).map(p => p.id),
    });
  },

  addPlayer: async (playerData) => {
    const newPlayer: Player = {
      ...playerData,
      id: `p-${Date.now()}`,
    };
    const updated = [...get().players, newPlayer];
    set({ players: updated });
    await storage.setItem('njb_players', updated);
  },

  updatePlayer: async (id, updates) => {
    const updated = get().players.map(p => p.id === id ? { ...p, ...updates } : p);
    set({ players: updated });
    await storage.setItem('njb_players', updated);
  },

  togglePlayerAttendance: async (id, status) => {
    const updated = get().players.map(p => p.id === id ? { ...p, attendanceStatus: status } : p);
    set({ players: updated });
    await storage.setItem('njb_players', updated);
  },

  addEvent: async (eventData) => {
    const newEvent: GameEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
    };
    const updated = [...get().events, newEvent];
    set({ events: updated });
    await storage.setItem('njb_events', updated);
  },

  updateEvent: async (id, updates) => {
    const updated = get().events.map(e => e.id === id ? { ...e, ...updates } : e);
    set({ events: updated });
    await storage.setItem('njb_events', updated);
  },

  setSelectedEventId: (id) => set({ selectedEventId: id }),

  startLiveGame: (eventId) => {
    const { players } = get();
    const present = players.filter(p => p.attendanceStatus === 'present');
    const onCourt = present.slice(0, 5).map(p => p.id);
    const subs = present.slice(5).map(p => p.id);

    set({
      activeGameEventId: eventId,
      currentPeriod: 1,
      periodTimerSeconds: 360,
      isTimerRunning: false,
      onCourtPlayerIds: onCourt,
      substitutePlayerIds: subs,
      ourScore: 0,
      opponentScore: 0,
      foulsCount: {},
      manDownEmergency: onCourt.length < 5,
      activeTab: 'stats',
    });
  },

  endLiveGame: () => {
    set({
      activeGameEventId: null,
      isTimerRunning: false,
    });
  },

  logStat: async (playerId, statType) => {
    const { activeGameEventId, currentPeriod, statRecords, ourScore, foulsCount } = get();
    const eventId = activeGameEventId || get().selectedEventId || 'evt-101';

    let points = 0;
    if (statType === 'pts2_made') points = 2;
    if (statType === 'pts3_made') points = 3;
    if (statType === 'ft_made') points = 1;

    const newFoulCount = statType === 'foul' ? (foulsCount[playerId] || 0) + 1 : (foulsCount[playerId] || 0);

    const record: StatRecord = {
      id: `stat-${Date.now()}`,
      eventId,
      playerId,
      period: currentPeriod,
      timestamp: new Date().toLocaleTimeString(),
      type: statType,
      pointsValue: points,
    };

    const updatedStats = [record, ...statRecords];
    const newOurScore = ourScore + points;

    const updatedFouls = {
      ...foulsCount,
      [playerId]: newFoulCount
    };

    // Auto update event scores if live
    if (activeGameEventId) {
      get().updateEvent(activeGameEventId, { ourScore: newOurScore });
    }

    set({
      statRecords: updatedStats,
      ourScore: newOurScore,
      foulsCount: updatedFouls,
    });

    await storage.setItem('njb_stats', updatedStats);

    // Auto-broadcast milestone to parent portal
    if (points > 0 || statType === 'foul') {
      const player = get().players.find(p => p.id === playerId);
      if (player) {
        let title = '';
        let content = '';
        if (points > 0) {
          title = `🏀 Score Alert! #${player.number} ${player.name}`;
          content = `Made a ${points}-pointer in Period ${currentPeriod}! Team score is now ${newOurScore}.`;
        } else if (statType === 'foul') {
          title = `⚠️ Personal Foul #${newFoulCount}`;
          content = `#${player.number} ${player.name} committed foul ${newFoulCount} of 5.`;
        }

        get().addParentPost({
          eventId,
          type: 'score_update',
          title,
          content,
          author: 'Live Stat Tracker',
        });
      }
    }
  },

  undoLastStat: async () => {
    const { statRecords, ourScore, foulsCount } = get();
    if (statRecords.length === 0) return;

    const [lastRecord, ...rest] = statRecords;
    let newScore = ourScore;
    if (lastRecord.pointsValue > 0) {
      newScore = Math.max(0, ourScore - lastRecord.pointsValue);
    }

    let newFouls = { ...foulsCount };
    if (lastRecord.type === 'foul') {
      newFouls[lastRecord.playerId] = Math.max(0, (newFouls[lastRecord.playerId] || 1) - 1);
    }

    set({
      statRecords: rest,
      ourScore: newScore,
      foulsCount: newFouls,
    });

    await storage.setItem('njb_stats', rest);
  },

  setPeriod: (period) => set({ currentPeriod: period, periodTimerSeconds: 360, isTimerRunning: false }),

  toggleTimer: () => set(state => ({ isTimerRunning: !state.isTimerRunning })),

  resetTimer: () => set({ periodTimerSeconds: 360, isTimerRunning: false }),

  tickTimer: () => set(state => {
    if (!state.isTimerRunning) return state;
    if (state.periodTimerSeconds <= 1) {
      return { periodTimerSeconds: 0, isTimerRunning: false };
    }
    return { periodTimerSeconds: state.periodTimerSeconds - 1 };
  }),

  substitutePlayers: (inPlayerId, outPlayerId) => {
    const { onCourtPlayerIds, substitutePlayerIds } = get();
    const newOnCourt = onCourtPlayerIds.map(id => id === outPlayerId ? inPlayerId : id);
    const newSubs = substitutePlayerIds.map(id => id === inPlayerId ? outPlayerId : id);

    set({
      onCourtPlayerIds: newOnCourt,
      substitutePlayerIds: newSubs,
      manDownEmergency: newOnCourt.length < 5,
    });
  },

  applyNJBAutoRotation: () => {
    const { players, currentPeriod } = get();
    const plan = generateNJBEqualShiftMatrix(players);
    const shift = plan.shifts.find(s => s.period === currentPeriod);
    if (shift) {
      set({
        onCourtPlayerIds: shift.onCourtPlayerIds,
        substitutePlayerIds: shift.substitutePlayerIds,
        manDownEmergency: shift.onCourtPlayerIds.length < 5,
      });
    }
  },

  addParentPost: async (postData) => {
    const newPost: ParentFeedPost = {
      ...postData,
      id: `post-${Date.now()}`,
      timestamp: 'Just now',
      likes: 0,
    };
    const updated = [newPost, ...get().parentPosts];
    set({ parentPosts: updated });
    await storage.setItem('njb_posts', updated);
  },

  likeParentPost: async (postId) => {
    const updated = get().parentPosts.map(p => p.id === postId ? { ...p, likes: p.likes + 1 } : p);
    set({ parentPosts: updated });
    await storage.setItem('njb_posts', updated);
  },

  addKeyframeMedia: async (mediaData) => {
    const newKeyframe: KeyframeMedia = {
      ...mediaData,
      id: `kf-${Date.now()}`,
    };
    set(state => ({ keyframes: [newKeyframe, ...state.keyframes] }));
  }
}));
