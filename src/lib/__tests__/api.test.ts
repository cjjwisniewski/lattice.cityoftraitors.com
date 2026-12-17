import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	ApiError,
	deleteUserAccount,
	fetchCardImpact,
	updateDecklist,
	updateMatch
} from '$lib/api';
import { clearAuthSession, getSessionToken, setSessionToken } from '$lib/stores/auth';

function makeValidJwt(): string {
	const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
	const payload = btoa(
		JSON.stringify({ sub: 'discord_101', exp: Math.floor(Date.now() / 1000) + 3600 })
	);
	return `${header}.${payload}.sig`;
}

describe('api client endpoints', () => {
	const originalFetch = globalThis.fetch;

	beforeEach(() => {
		setSessionToken(makeValidJwt());
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
		clearAuthSession();
		vi.restoreAllMocks();
	});

	it('calls DELETE /api/account with Bearer auth on deleteUserAccount', async () => {
		const mockFetch = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ deleted: true, user_id: 'discord_101' }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			})
		);
		globalThis.fetch = mockFetch as unknown as typeof fetch;

		const res = await deleteUserAccount();
		expect(res.deleted).toBe(true);
		expect(mockFetch).toHaveBeenCalledTimes(1);
		const [url, init] = mockFetch.mock.calls[0];
		expect(String(url)).toMatch(/\/api\/account$/);
		expect(init.method).toBe('DELETE');
		expect((init.headers as Headers).get('Authorization')).toMatch(/^Bearer /);
	});

	it('sends full PATCH payload including pilot_notable_cards on updateMatch', async () => {
		const mockFetch = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ match: { match_id: 'm1', games_won: 2, games_lost: 1 } }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			})
		);
		globalThis.fetch = mockFetch as unknown as typeof fetch;

		await updateMatch('m1', {
			games_won: 2,
			games_lost: 1,
			draws: 0,
			on_play_g1: true,
			round_number: 4,
			observed_opponent_cards: [{ name: 'Sulfuric Vortex', game_seen: 'postboard' }],
			pilot_notable_cards: [{ name: 'Hydroblast', game_seen: 'postboard' }],
			notes: 'Updated notes'
		});

		const [url, init] = mockFetch.mock.calls[0];
		expect(String(url)).toMatch(/\/api\/matches$/);
		expect(init.method).toBe('PATCH');
		const sent = JSON.parse(String(init.body));
		expect(sent.match_id).toBe('m1');
		expect(sent.round_number).toBe(4);
		expect(sent.pilot_notable_cards).toEqual([{ name: 'Hydroblast', game_seen: 'postboard' }]);
	});

	it('builds query parameters cleanly for fetchCardImpact and updates sideboard_plans', async () => {
		const mockFetch = vi
			.fn()
			.mockResolvedValueOnce(
				new Response(
					JSON.stringify({
						format: 'premodern',
						pilot_archetype_slug: 'landstill',
						opponent_archetype_slug: 'sligh',
						card_name_filter: 'Humility',
						min_sample: 3,
						matches_evaluated: 8,
						inclusion_deltas: [],
						nemesis_deltas: []
					}),
					{ status: 200, headers: { 'Content-Type': 'application/json' } }
				)
			)
			.mockResolvedValueOnce(
				new Response(JSON.stringify({ decklist: { decklist_id: 'dl1', sideboard_plans: {} } }), {
					status: 200,
					headers: { 'Content-Type': 'application/json' }
				})
			);
		globalThis.fetch = mockFetch as unknown as typeof fetch;

		const impact = await fetchCardImpact({
			format: 'premodern',
			pilot_deck: 'landstill',
			opponent_deck: 'sligh',
			card_name: 'Humility',
			min_sample: 3
		});
		expect(impact.matches_evaluated).toBe(8);
		const [impactUrl] = mockFetch.mock.calls[0];
		expect(String(impactUrl)).toContain('/api/card-impact?');
		expect(String(impactUrl)).toContain('pilot_deck=landstill');
		expect(String(impactUrl)).toContain('card_name=Humility');

		await updateDecklist({
			decklist_id: 'dl1',
			sideboard_plans: { sligh: { in: { Warmth: 2 }, out: { Standstill: 2 }, notes: 'Keep' } }
		});
		const [, dlInit] = mockFetch.mock.calls[1];
		expect(JSON.parse(String(dlInit.body)).sideboard_plans.sligh.notes).toBe('Keep');
	});

	it('clears auth session and throws ApiError(401) on unauthorized responses', async () => {
		globalThis.fetch = vi
			.fn()
			.mockResolvedValue(
				new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 })
			) as unknown as typeof fetch;

		await expect(deleteUserAccount()).rejects.toBeInstanceOf(ApiError);
		expect(getSessionToken()).toBeNull();
	});
});
