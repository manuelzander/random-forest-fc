import { describe, expect, it } from 'vitest';
import { buildOverallDebt, type FinancialGame, type FinancialSignup } from './overallDebt';

const player = { id: 'p1', name: 'Player', user_id: 'u1' };
const profile = { user_id: 'u1', credit: 100 };
const game = (id: string, cost: number | null, date = '2026-11-01T18:00:00Z'): FinancialGame =>
  ({ id, total_cost: cost, pitch_size: 'small', scheduled_at: date });
const signup = (id: string, gameId: string, playerId = 'p1'): FinancialSignup =>
  ({ id, game_schedule_id: gameId, player_id: playerId, guest_id: null, signed_up_at: '2026-01-01T00:00:00Z' });

describe('overall debt and credit', () => {
  it('counts £100 credit once against £60 archived and £20 live charges', () => {
    const result = buildOverallDebt([game('live', 240), game('archive', 720, '2025-11-01T18:00:00Z')],
      [signup('s1', 'live'), signup('s2', 'archive')], [player], [], [profile]);
    expect(result).toHaveLength(1);
    expect(result[0].credit).toBe(100);
    expect(result[0].totalDebt).toBe(80);
    expect(result[0].netBalance).toBe(20);
    expect(result[0].gamesOwed).toHaveLength(2);
  });
  it('keeps £100 prepaid credit when there are no games', () => {
    expect(buildOverallDebt([], [], [player], [], [profile])[0].netBalance).toBe(100);
  });
  it('deduplicates fixture and signup copies, preferring live records', () => {
    const result = buildOverallDebt([game('g', 240), game('g', 720)],
      [signup('s', 'g'), signup('s', 'g')], [player], [], [profile]);
    expect(result[0].totalDebt).toBe(20);
    expect(result[0].gamesOwed).toHaveLength(1);
  });
  it('shares one credit across player records linked to the same account', () => {
    const result = buildOverallDebt([game('g1', 240), game('g2', 240)],
      [signup('s1', 'g1'), signup('s2', 'g2', 'p2')], [player, { ...player, id: 'p2' }], [], [profile]);
    expect(result).toHaveLength(1);
    expect(result[0].credit).toBe(100);
    expect(result[0].netBalance).toBe(60);
  });
  it('matches orphaned guest names to a single saved guest balance', () => {
    const guestSignup = { ...signup('s', 'g'), player_id: null, guest_name: 'GUEST name!', is_guest: true };
    const result = buildOverallDebt([game('g', 240)], [guestSignup], [],
      [{ id: 'guest', name: 'Guest Name', credit: 50 }], []);
    expect(result).toHaveLength(1);
    expect(result[0].guestId).toBe('guest');
    expect(result[0].netBalance).toBe(30);
  });
  it('does not combine different authoritative guest IDs with identical names', () => {
    const result = buildOverallDebt([game('g', 240)], [{ ...signup('s', 'g'), player_id: null, is_guest: true,
      guest_id: 'old', guest_name: 'Guest' }], [], [{ id: 'new', name: 'Guest', credit: 50 }], []);
    expect(result).toHaveLength(2);
    expect(result.find(row => row.guestId === 'old')?.credit).toBe(0);
  });
  it('uses the account credit once for archived signups of a claimed guest', () => {
    const result = buildOverallDebt([game('g', 240)], [{ ...signup('s', 'g'), player_id: null,
      guest_id: 'guest', is_guest: true }], [player],
      [{ id: 'guest', name: 'Guest', credit: 100, claimed_by: 'u1' }], [profile]);
    expect(result).toHaveLength(1);
    expect(result[0].netBalance).toBe(80);
  });
  it('keeps late dropouts chargeable and signup positions beyond capacity exempt', () => {
    const signups = Array.from({ length: 13 }, (_, index) => ({ ...signup(`s${index}`, 'g', `p${index}`),
      signed_up_at: `2026-01-01T00:${String(index).padStart(2, '0')}:00Z`, last_minute_dropout: index === 0 }));
    const result = buildOverallDebt([game('g', 120)], signups,
      signups.map(s => ({ id: s.player_id || '', name: s.player_id || '', user_id: null })), [], []);
    expect(result.find(row => row.playerId === 'p0')?.totalDebt).toBe(10);
    expect(result.find(row => row.playerId === 'p0')?.gamesOwed[0].isDropout).toBe(true);
    expect(result.find(row => row.playerId === 'p12')).toBeUndefined();
  });
  it('uses £93.60 for legacy games without a cost', () => {
    const result = buildOverallDebt([game('g', null)], [signup('s', 'g')], [player], [], []);
    expect(result[0].totalDebt).toBeCloseTo(7.8);
  });
  it('uses 14 places for a big pitch and preserves zero-cost fixtures', () => {
    const result = buildOverallDebt([{ ...game('big', 140), pitch_size: 'big' }, game('free', 0)],
      [signup('s1', 'big'), signup('s2', 'free')], [player], [], []);
    expect(result[0].totalDebt).toBe(10);
    expect(result[0].gamesOwed).toHaveLength(2);
  });
});
