import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_MATRIX } from '$lib/data/demoData';
import {
	clearQueuedMatches,
	enqueueMatch,
	flushOutbox,
	getQueuedMatches,
	projectOptimisticMatrix
} from '$lib/offline/outbox';
import type { QueuedMatch } from '$lib/types/lattice';

describe('offline match outbox', () => {
	beforeEach(async () => {
		await clearQueuedMatches();
	});

	it('enqueues, projects optimistically, and flushes cleanly', async () => {
		const queuedMatch: QueuedMatch = {
			client_id: 'offline-001',
			format_id: 'premodern',
			pilot_archetype_slug: 'landstill',
			opponent_archetype_slug: 'replenish',
			games_won: 2,
			games_lost: 0,
			draws: 0,
			on_play_g1: true,
			event_type: 'paper_major',
			event_name: 'LobsterCon',
			observed_opponent_cards: [],
			notes: '',
			played_utc: '2026-11-30T20:00:00Z',
			queued_at: '2026-11-30T20:00:00Z'
		};

		await enqueueMatch(queuedMatch);
		const items = await getQueuedMatches();
		expect(items).toHaveLength(1);

		const projected = projectOptimisticMatrix(DEMO_MATRIX, items);
		expect(projected.rows[0].cells.replenish.wins).toBe(
			DEMO_MATRIX.rows[0].cells.replenish.wins + 1
		);
		expect(projected.kpis.total_matches).toBe(DEMO_MATRIX.kpis.total_matches + 1);

		const flushed = await flushOutbox(async (batch) => ({
			created: batch.length,
			deduplicated: 0,
			results: batch.map((m, i) => ({
				index: i,
				deduplicated: false,
				match: { client_id: m.client_id }
			})),
			errors: []
		}));
		expect(flushed.flushed).toBe(1);
		expect(flushed.remaining).toBe(0);
		expect(await getQueuedMatches()).toHaveLength(0);
	});
});
