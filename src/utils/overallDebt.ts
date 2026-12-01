import { TOTAL_GAME_COST, type GameScheduleForDebt, type SignupForDebt } from './debtCalculation';

export interface FinancialGame extends GameScheduleForDebt { scheduled_at: string }
export interface FinancialSignup extends SignupForDebt {
  is_guest?: boolean | null;
  last_minute_dropout?: boolean | null;
}
export interface FinancialPlayer { id: string; name: string; user_id: string | null }
export interface FinancialGuest { id: string; name: string; credit: number; claimed_by?: string | null }
export interface FinancialProfile { user_id: string; credit: number; display_name?: string | null }
export interface PlayerDebtSummary {
  key: string;
  playerId?: string;
  userId?: string;
  guestId?: string;
  playerName: string;
  isGuest: boolean;
  isVerified: boolean;
  canEditCredit: boolean;
  totalDebt: number;
  credit: number;
  netBalance: number;
  gamesOwed: Array<{
    gameDate: string;
    pitchSize: string;
    isDropout: boolean;
    costPerPlayer: number;
    position: number;
    signupDate: string;
  }>;
}

const normalize = (name?: string | null) => (name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const uniqueById = <T extends { id: string }>(rows: T[]): T[] =>
  Array.from(new Map(rows.slice().reverse().map(row => [row.id, row])).values());

/** One credit balance per stable account/guest, against charges from every supplied season.
 * Financial positions intentionally retain dropouts: promotion does not change the charging rule.
 * Pass live records first so they take precedence over any duplicate archive copies.
 */
export function buildOverallDebt(
  games: FinancialGame[], signups: FinancialSignup[], players: FinancialPlayer[],
  guests: FinancialGuest[], profiles: FinancialProfile[],
): PlayerDebtSummary[] {
  const playerMap = new Map(players.map(player => [player.id, player]));
  const playersByUser = new Map<string, FinancialPlayer>();
  players.forEach(player => { if (player.user_id && !playersByUser.has(player.user_id)) playersByUser.set(player.user_id, player); });
  const profileMap = new Map(profiles.map(profile => [profile.user_id, profile]));
  const guestMap = new Map(guests.map(guest => [guest.id, guest]));
  const guestsByName = new Map(guests.map(guest => [normalize(guest.name), guest]));
  const signupGuestIds = new Map<string, string>();
  signups.forEach(signup => {
    if (signup.is_guest && signup.guest_id && signup.guest_name) {
      signupGuestIds.set(normalize(signup.guest_name), signup.guest_id);
    }
  });
  const summaries = new Map<string, PlayerDebtSummary>();
  const account = (userId: string, fallback?: FinancialPlayer): PlayerDebtSummary => {
    const player = playersByUser.get(userId) || fallback;
    return {
      key: `account-${userId}`, userId, playerId: player?.id,
      playerName: player?.name || profileMap.get(userId)?.display_name || 'Unknown Player',
      isGuest: false, isVerified: true, canEditCredit: profileMap.has(userId),
      totalDebt: 0, credit: Number(profileMap.get(userId)?.credit || 0), netBalance: 0, gamesOwed: [],
    };
  };
  const guestSummary = (guest?: FinancialGuest, name?: string | null, guestId?: string | null): PlayerDebtSummary => {
    if (guest?.claimed_by) return account(guest.claimed_by);
    const id = guest?.id || guestId || undefined;
    const resolvedName = guest?.name || name || 'Unknown Guest';
    return {
      key: id ? `guest-${id}` : `guest-name-${normalize(resolvedName)}`, guestId: id,
      playerName: resolvedName, isGuest: true, isVerified: false, canEditCredit: !!guest,
      totalDebt: 0, credit: Number(guest?.credit || 0), netBalance: 0, gamesOwed: [],
    };
  };
  const resolve = (signup: FinancialSignup): PlayerDebtSummary => {
    if (signup.is_guest) {
      const name = normalize(signup.guest_name);
      const id = signup.guest_id || guestsByName.get(name)?.id || signupGuestIds.get(name);
      return guestSummary(id ? guestMap.get(id) : undefined, signup.guest_name, id);
    }
    const player = signup.player_id ? playerMap.get(signup.player_id) : undefined;
    if (player?.user_id) return account(player.user_id, player);
    return {
      key: `player-${signup.player_id || signup.id}`, playerId: signup.player_id || undefined,
      playerName: player?.name || 'Unknown Player', isGuest: false, isVerified: false, canEditCredit: false,
      totalDebt: 0, credit: 0, netBalance: 0, gamesOwed: [],
    };
  };
  const ensure = (summary: PlayerDebtSummary) => {
    const existing = summaries.get(summary.key);
    if (existing) return existing;
    summaries.set(summary.key, summary);
    return summary;
  };
  // Include prepaid balances even without any chargeable signup.
  profiles.forEach(profile => { if (Number(profile.credit) !== 0) ensure(account(profile.user_id)); });
  guests.forEach(guest => { if (!guest.claimed_by && Number(guest.credit) !== 0) ensure(guestSummary(guest)); });

  const byGame = new Map<string, FinancialSignup[]>();
  uniqueById(signups).forEach(signup => {
    const list = byGame.get(signup.game_schedule_id) || [];
    list.push(signup);
    byGame.set(signup.game_schedule_id, list);
  });
  uniqueById(games).forEach(game => {
    const capacity = game.pitch_size === 'small' ? 12 : 14;
    const cost = (game.total_cost ?? TOTAL_GAME_COST) / capacity;
    const ordered = (byGame.get(game.id) || []).sort((a, b) =>
      a.signed_up_at.localeCompare(b.signed_up_at) || a.id.localeCompare(b.id));
    ordered.slice(0, capacity).forEach((signup, index) => {
      const summary = ensure(resolve(signup));
      summary.totalDebt += cost;
      summary.gamesOwed.push({
        gameDate: game.scheduled_at, pitchSize: game.pitch_size || 'big',
        isDropout: signup.last_minute_dropout === true, costPerPlayer: cost,
        position: index + 1, signupDate: signup.signed_up_at,
      });
    });
  });
  return Array.from(summaries.values()).map(summary => ({
    ...summary, netBalance: summary.credit - summary.totalDebt,
    gamesOwed: summary.gamesOwed.sort((a, b) => b.gameDate.localeCompare(a.gameDate)),
  })).sort((a, b) => a.netBalance - b.netBalance || a.playerName.localeCompare(b.playerName));
}
