import { beforeEach, describe, expect, it } from 'vitest';
import {
	clearUserReadCache,
	readUserCache,
	setReadCacheUserScope,
	writeUserCache
} from '$lib/offline/readCache';
import type { MatchRecord } from '$lib/types/lattice';
import {
	buildFullLedgerJson,
	exportMatchesToCsv,
	parseCsvMatches
} from '$lib/utils/dataPortability';

describe('dataPortability utilities', () => {
	it('exports matches to properly escaped CSV and round-trips through parseCsvMatches', () => {
		const sample: MatchRecord[] = [
			{
				match_id: 'm1',
				client_id: 'c1',
				format_id: 'premodern',
				pilot_archetype_slug: 'landstill',
				pilot_decklist_id: 'dl1',
				opponent_archetype_slug: 'sligh',
				games_won: 2,
				games_lost: 1,
				draws: 0,
				on_play_g1: true,
				won_g1: false,
				event_type: 'paper_major',
				event_name: 'LobsterCon, Day 1',
				round_number: 3,
				observed_opponent_cards: [{ name: 'Sulfuric Vortex', game_seen: 'postboard' }],
				pilot_notable_cards: [{ name: 'Warmth', game_seen: 'postboard' }],
				notes: 'Kept "good" hand, won postboard',
				played_utc: '2026-12-01T15:00:00.000Z'
			}
		];

		const csv = exportMatchesToCsv(sample);
		expect(csv).toContain('"LobsterCon, Day 1"');
		expect(csv).toContain('"Kept ""good"" hand, won postboard"');

		const parsed = parseCsvMatches(csv, 'premodern');
		expect(parsed.errors).toEqual([]);
		expect(parsed.matches).toHaveLength(1);
		expect(parsed.matches[0].pilot_archetype_slug).toBe('landstill');
		expect(parsed.matches[0].opponent_archetype_slug).toBe('sligh');
		expect(parsed.matches[0].on_play_g1).toBe(true);
		expect(parsed.matches[0].won_g1).toBe(false);
		expect(parsed.matches[0].event_name).toBe('LobsterCon, Day 1');
		expect(parsed.matches[0].notes).toBe('Kept "good" hand, won postboard');
		expect(parsed.matches[0].observed_opponent_cards).toEqual([
			{ name: 'Sulfuric Vortex', game_seen: 'both' }
		]);
		expect(parsed.matches[0].pilot_notable_cards).toEqual([{ name: 'Warmth', game_seen: 'both' }]);

		// Deterministic client_id across repeated parses
		const parsedAgain = parseCsvMatches(csv, 'premodern');
		expect(parsedAgain.matches[0].client_id).toBe(parsed.matches[0].client_id);
	});

	it('supports compact score column and reports invalid rows cleanly', () => {
		const csv = [
			'date,pilot_deck,opponent_deck,score,seat',
			'2026-12-02,Landstill,Sligh,2-1,play',
			'2026-12-02,,Sligh,2-0,draw',
			'2026-12-02,Landstill,Sligh,5-0,play'
		].join('\n');

		const parsed = parseCsvMatches(csv, 'premodern');
		expect(parsed.matches).toHaveLength(1);
		expect(parsed.matches[0].games_won).toBe(2);
		expect(parsed.matches[0].games_lost).toBe(1);
		expect(parsed.matches[0].on_play_g1).toBe(true);
		expect(parsed.errors).toHaveLength(2);
	});

	it('neutralizes CSV formula injection prefixes on export and round-trips cleanly', () => {
		const sample: MatchRecord[] = [
			{
				match_id: 'm2',
				client_id: 'c2',
				format_id: 'premodern',
				pilot_archetype_slug: 'landstill',
				pilot_decklist_id: null,
				opponent_archetype_slug: 'sligh',
				games_won: 2,
				games_lost: 0,
				draws: 0,
				on_play_g1: true,
				won_g1: true,
				event_type: 'testing',
				event_name: '=HYPERLINK("https://evil.example","Click")',
				round_number: 1,
				observed_opponent_cards: [],
				pilot_notable_cards: [],
				notes: '+cmd|"/C calc"!A0',
				played_utc: '2026-12-03T12:00:00.000Z'
			}
		];
		const csv = exportMatchesToCsv(sample);
		expect(csv).toContain(`"'=HYPERLINK(""https://evil.example"",""Click"")"`);
		expect(csv).toContain(`"'+cmd|""/C calc""!A0"`);

		const parsed = parseCsvMatches(csv, 'premodern');
		expect(parsed.errors).toEqual([]);
		expect(parsed.matches[0].event_name).toBe('=HYPERLINK("https://evil.example","Click")');
		expect(parsed.matches[0].notes).toBe('+cmd|"/C calc"!A0');
	});

	it('builds full ledger JSON backup with schema metadata', () => {
		const raw = buildFullLedgerJson({
			user: null,
			matches: [],
			decklists: [],
			tournaments: []
		});
		const obj = JSON.parse(raw);
		expect(obj.schema_version).toBe(1);
		expect(obj.matches).toEqual([]);
	});
});

describe('user-scoped offline readCache', () => {
	beforeEach(async () => {
		setReadCacheUserScope('discord_101');
		await clearUserReadCache('discord_101');
		setReadCacheUserScope('discord_202');
		await clearUserReadCache('discord_202');
	});

	it('isolates cached entries per user and clears completely on logout', async () => {
		setReadCacheUserScope('discord_101');
		await writeUserCache('decklists:premodern', { decklists: [{ id: 'd1' }] });
		expect(await readUserCache('decklists:premodern')).toEqual({ decklists: [{ id: 'd1' }] });

		setReadCacheUserScope('discord_202');
		expect(await readUserCache('decklists:premodern')).toBeNull();

		setReadCacheUserScope('discord_101');
		await clearUserReadCache();
		expect(await readUserCache('decklists:premodern')).toBeNull();
	});

	it('ignores stale writes when expectedScope does not match active user scope', async () => {
		setReadCacheUserScope('discord_202');
		await writeUserCache('matrix:premodern', { secret: 'user1' }, 'discord_101');
		expect(await readUserCache('matrix:premodern')).toBeNull();
	});
});
