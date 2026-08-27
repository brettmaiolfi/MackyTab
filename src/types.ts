export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F';

export interface Player {
  id: string;
  name: string;
  number: number;
  position: Position;
  avatarUrl?: string;
  guardianName: string;
  guardianPhone: string;
  medicalNotes?: string;
  active: boolean;
  attendanceStatus: 'present' | 'absent' | 'late' | 'unknown';
}

export type EventType = 'game' | 'practice' | 'tournament';

export interface GameEvent {
  id: string;
  type: EventType;
  title: string;
  opponent?: string;
  location: string;
  date: string; // ISO date YYYY-MM-DD
  time: string; // e.g. "10:00 AM"
  homeOrAway?: 'home' | 'away';
  status: 'upcoming' | 'live' | 'completed' | 'cancelled';
  ourScore?: number;
  opponentScore?: number;
  notes?: string;
}

export type StatType = 
  | 'pts2_made' | 'pts2_miss' 
  | 'pts3_made' | 'pts3_miss' 
  | 'ft_made' | 'ft_miss' 
  | 'reb_off' | 'reb_def' 
  | 'ast' | 'stl' | 'blk' 
  | 'tov' | 'foul';

export interface StatRecord {
  id: string;
  eventId: string;
  playerId: string;
  period: number; // 1 to 5 for NJB periods
  timestamp: string; // HH:MM:SS inside game
  type: StatType;
  pointsValue: number;
}

export interface PlayerBoxScore {
  playerId: string;
  points: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  fouls: number;
  periodsPlayed: number[];
}

export interface NJBShift {
  period: number; // 1..5
  onCourtPlayerIds: string[]; // 5 players max (unless sub-5 emergency)
  substitutePlayerIds: string[];
}

export type FeedPostType = 'score_update' | 'highlight' | 'coach_note' | 'stat_milestone' | 'q_and_a' | 'parent_qa';

export interface ParentFeedPost {
  id: string;
  eventId: string;
  timestamp: string;
  type: FeedPostType;
  title: string;
  content: string;
  author: string;
  imageUrl?: string;
  likes: number;
  pinned?: boolean;
}

export interface PlaybookDrill {
  id: string;
  title: string;
  category: 'Offense' | 'Defense' | 'Shooting' | 'Conditioning' | 'NJB Fundamentals';
  durationMinutes: number;
  description: string;
  diagramSteps: string[];
  recommendedAge: 'Micro (K-2)' | 'Rookie (3-4)' | 'Bantam (5-6)' | 'Junior (7-8)';
}

export interface KeyframeMedia {
  id: string;
  eventId: string;
  playerId?: string;
  timestamp: string;
  dataUrl: string; // Base64 JPEG frame
  caption: string;
  tags: string[];
}

export interface VoiceStatParseResult {
  playerId?: string;
  playerNumber?: number;
  statType: StatType;
  confidence: number;
  rawTranscript: string;
}

export interface OCRScheduleResult {
  games: Partial<GameEvent>[];
  summary: string;
}
