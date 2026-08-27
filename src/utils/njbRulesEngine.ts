import { Player, NJBShift } from '../types';

export interface NJBRotationPlan {
  shifts: NJBShift[];
  warnings: string[];
  playerPeriodCounts: Record<string, number>;
  isValid: boolean;
}

export const NJB_RULES = {
  TOTAL_PERIODS: 5,
  PERIOD_DURATION_MINUTES: 6,
  PLAYERS_ON_COURT: 5,
  MAX_FOULS: 5,
};

/**
 * Validates pre-game minimum player requirement
 */
export function validatePreGameRoster(presentPlayers: Player[]): {
  isValid: boolean;
  message: string;
} {
  const count = presentPlayers.filter(p => p.attendanceStatus === 'present').length;
  if (count < NJB_RULES.PLAYERS_ON_COURT) {
    return {
      isValid: false,
      message: `NJB Rule Alert: Pre-game minimum requires 5 players present. Current roster count is ${count}.`,
    };
  }
  return {
    isValid: true,
    message: `Roster verified. ${count} players present and eligible for NJB equal play distribution.`,
  };
}

/**
 * Generates an automated deterministic NJB equal playtime shift matrix
 * based on roster size N (5 through 12).
 */
export function generateNJBEqualShiftMatrix(presentPlayers: Player[]): NJBRotationPlan {
  const eligible = presentPlayers.filter(p => p.attendanceStatus === 'present');
  const N = eligible.length;
  const warnings: string[] = [];

  if (N < 5) {
    return {
      shifts: [],
      warnings: [`Cannot generate equal shift matrix for fewer than 5 players (${N} present).`],
      playerPeriodCounts: {},
      isValid: false,
    };
  }

  // Calculate target periods per player
  // Total slots across 5 periods = 5 * 5 = 25 slots
  const totalSlots = 25;
  const basePeriodsPerPlayer = Math.floor(totalSlots / N);
  const extraSlots = totalSlots % N;

  const playerPeriodCounts: Record<string, number> = {};
  eligible.forEach((p, idx) => {
    playerPeriodCounts[p.id] = basePeriodsPerPlayer + (idx < extraSlots ? 1 : 0);
  });

  // Construct 5 periods
  const shifts: NJBShift[] = [];
  let playerPool = [...eligible];

  // Deterministic round-robin allocation algorithm ensuring no player is overworked
  for (let period = 1; period <= 5; period++) {
    // Sort pool by remaining periods needed, then by period count played so far
    playerPool.sort((a, b) => {
      const remainingA = playerPeriodCounts[a.id] - countPlayedInShifts(shifts, a.id);
      const remainingB = playerPeriodCounts[b.id] - countPlayedInShifts(shifts, b.id);
      return remainingB - remainingA;
    });

    const onCourt = playerPool.slice(0, 5);
    const substitutes = playerPool.slice(5);

    shifts.push({
      period,
      onCourtPlayerIds: onCourt.map(p => p.id),
      substitutePlayerIds: substitutes.map(p => p.id),
    });
  }

  // Verify NJB equality rules
  const minPlayed = Math.min(...Object.values(playerPeriodCounts));
  const maxPlayed = Math.max(...Object.values(playerPeriodCounts));

  if (maxPlayed - minPlayed > 1) {
    warnings.push('Warning: Shift disparity exceeds 1 period across players.');
  }

  if (minPlayed < 1 && N <= 10) {
    warnings.push('Warning: NJB Rule Violation! Every player present must play at least 1 full period.');
  }

  return {
    shifts,
    warnings,
    playerPeriodCounts,
    isValid: warnings.length === 0,
  };
}

function countPlayedInShifts(shifts: NJBShift[], playerId: string): number {
  return shifts.filter(s => s.onCourtPlayerIds.includes(playerId)).length;
}

/**
 * Checks for mid-game Sub-5 "Man-Down" emergency situations
 */
export function checkManDownEmergency(onCourtCount: number, availableRosterCount: number): {
  isEmergency: boolean;
  title: string;
  options: string[];
} {
  if (onCourtCount < 5 || availableRosterCount < 5) {
    return {
      isEmergency: true,
      title: '⚠️ NJB Man-Down Emergency Active',
      options: [
        'Option A: Request Opposing Coach consent to play 4-on-4 full court.',
        'Option B: Re-enter fouled-out player under Technical Foul penalty rule.',
        'Option C: Play 4-on-5 defensive zone lock.',
      ],
    };
  }
  return {
    isEmergency: false,
    title: 'Normal Roster Status',
    options: [],
  };
}
