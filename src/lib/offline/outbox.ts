import { del, get, set } from 'idb-keyval';
import type { MatrixCell, MatrixResponse, QueuedMatch } from '$lib/types/lattice';
import { bayesianWinRate, sampleConfidenceTier } from '$lib/utils/metrics';

const OUTBOX_KEY_PREFIX = 'lattice_match_outbox_v1';

let activeOutboxScope = 'anon';
const memoryOutboxByScope = new Map<string, QueuedMatch[]>();
let activeFlushPromise: Promise<{
	flushed: number;
	remaining: number;
	error: string | null;
}> | null = null;

function activeOutboxKey(): string {
	return `${OUTBOX_KEY_PREFIX}:${activeOutboxScope}`;
}

export function setOutboxUserScope(userId: string | null | undefined): void {
	const cleaned = typeof userId === 'string' && userId.trim() ? userId.trim() : 'anon';
	activeOutboxScope = cleaned;
}

function hasIndexedDb(): boolean {
	return typeof indexedDB !== 'undefined';
}

export async function getQueuedMatches(): Promise<QueuedMatch[]> {
	const mem = memoryOutboxByScope.get(activeOutboxScope) ?? [];
	if (!hasIndexedDb()) {
		return [...mem];
	}
	try {
		const data = await get<QueuedMatch[]>(activeOutboxKey());
		return Array.isArray(data) ? data : [];
	} catch {
		return [...mem];
	}
}

async function saveQueue(items: QueuedMatch[], expectedScope?: string): Promise<void> {
	const targetScope = expectedScope ?? activeOutboxScope;
	if (expectedScope && expectedScope !== activeOutboxScope) return;
	const targetKey = `${OUTBOX_KEY_PREFIX}:${targetScope}`;
	if (items.length === 0) {
		memoryOutboxByScope.delete(targetScope);
		if (!hasIndexedDb()) return;
		try {
			await del(targetKey);
		} catch {
			// Ignore IndexedDB cleanup errors
		}
		return;
	}
	memoryOutboxByScope.set(targetScope, [...items]);
	if (!hasIndexedDb()) return;
	try {
		await set(targetKey, items);
	} catch {
		// Fallback stays in memoryOutboxByScope
	}
}

export async function enqueueMatch(match: QueuedMatch): Promise<QueuedMatch[]> {
	const scopeAtStart = activeOutboxScope;
	const current = await getQueuedMatches();
	if (activeOutboxScope !== scopeAtStart) {
		return current;
	}
	if (current.some((m) => m.client_id === match.client_id)) {
		return current;
	}
	const next = [match, ...current];
	await saveQueue(next, scopeAtStart);
	return next;
}

export async function removeQueuedMatch(clientId: string): Promise<QueuedMatch[]> {
	const scopeAtStart = activeOutboxScope;
	const current = await getQueuedMatches();
	if (activeOutboxScope !== scopeAtStart) {
		return current;
	}
	const next = current.filter((m) => m.client_id !== clientId);
	await saveQueue(next, scopeAtStart);
	return next;
}

export async function clearQueuedMatches(): Promise<void> {
	await saveQueue([]);
}

export interface FlushBatchResult {
	created: number;
	deduplicated: number;
	results: Array<{ index: number; deduplicated: boolean; match: { client_id: string } }>;
	errors: Array<{ index: number; error: string }>;
}

export async function flushOutbox(
	sendBatch: (matches: QueuedMatch[]) => Promise<FlushBatchResult>
): Promise<{ flushed: number; remaining: number; error: string | null }> {
	if (activeFlushPromise) {
		return activeFlushPromise;
	}

	activeFlushPromise = (async () => {
		const scopeAtStart = activeOutboxScope;
		const queue = await getQueuedMatches();
		if (queue.length === 0) {
			return { flushed: 0, remaining: 0, error: null };
		}

		try {
			const resp = await sendBatch(queue);
			const failedIndices = new Set((resp.errors || []).map((e) => e.index));
			const syncedIds = new Set<string>();
			queue.forEach((item, idx) => {
				if (!failedIndices.has(idx)) {
					syncedIds.add(item.client_id);
				}
			});
			// Re-read latest queue so matches enqueued while sendBatch was in flight are preserved
			const remainingItems =
				activeOutboxScope === scopeAtStart
					? (await getQueuedMatches()).filter((item) => !syncedIds.has(item.client_id))
					: queue.filter((item) => !syncedIds.has(item.client_id));
			if (activeOutboxScope === scopeAtStart) {
				await saveQueue(remainingItems);
			}
			return {
				flushed: syncedIds.size,
				remaining: remainingItems.length,
				error:
					resp.errors && resp.errors.length > 0 ? resp.errors.map((e) => e.error).join('; ') : null
			};
		} catch (err) {
			return {
				flushed: 0,
				remaining: queue.length,
				error: err instanceof Error ? err.message : 'Sync failed'
			};
		} finally {
			activeFlushPromise = null;
		}
	})();

	return activeFlushPromise;
}

function emptyCell(): MatrixCell {
	return {
		wins: 0,
		losses: 0,
		draws: 0,
		total: 0,
		raw_wr: null,
		smoothed_wr: null,
		display_wr: null,
		confidence_tier: 'low',
		community_wins: 0,
		community_losses: 0,
		community_total: 0,
		community_wr: null,
		delta_pilot: null,
		delta_status: 'insufficient_data'
	};
}

export function projectOptimisticMatrix(
	matrix: MatrixResponse,
	queued: QueuedMatch[],
	filter?: { tournamentId?: string | null; majorEventId?: string | null }
): MatrixResponse {
	if (matrix.scope === 'community' || filter?.majorEventId) {
		return matrix;
	}
	const relevant = queued.filter((q) => {
		if (q.format_id !== matrix.format) return false;
		if (filter?.tournamentId && q.tournament_id !== filter.tournamentId) return false;
		return true;
	});
	if (relevant.length === 0) return matrix;

	const cloned: MatrixResponse = JSON.parse(JSON.stringify(matrix));
	const metaShareBySlug = new Map(cloned.columns.map((c) => [c.archetype_slug, c.meta_share_pct]));

	for (const item of relevant) {
		let row = cloned.rows.find((r) => r.pilot_archetype_slug === item.pilot_archetype_slug);
		if (!row) {
			row = {
				pilot_archetype_slug: item.pilot_archetype_slug,
				canonical_name: item.pilot_archetype_slug,
				macro_archetype: 'aggro',
				active_decklist_id: item.pilot_decklist_id ?? null,
				active_version_label: null,
				summary: {
					p_field: null,
					raw_win_rate: null,
					field_coverage_pct: 0,
					uncovered_field_pct: 100,
					execution_spread: null,
					total_matches: 0,
					record: { wins: 0, losses: 0, draws: 0 }
				},
				cells: {}
			};
			cloned.rows.push(row);
		}

		const cell = row.cells[item.opponent_archetype_slug] ?? emptyCell();
		if (item.games_won > item.games_lost) cell.wins += 1;
		else if (item.games_lost > item.games_won) cell.losses += 1;
		else cell.draws += 1;

		cell.total = cell.wins + cell.losses + cell.draws;
		cell.raw_wr = cell.total > 0 ? Number((cell.wins / cell.total).toFixed(4)) : null;
		cell.smoothed_wr =
			cell.total > 0 ? Number(bayesianWinRate(cell.wins, cell.total, 4).toFixed(4)) : null;
		cell.display_wr = cloned.smoothed ? cell.smoothed_wr : cell.raw_wr;
		cell.confidence_tier = sampleConfidenceTier(cell.total);

		if (cell.display_wr !== null && cell.community_wr !== null) {
			cell.delta_pilot = Number((cell.display_wr - cell.community_wr).toFixed(4));
			cell.delta_status =
				cell.delta_pilot <= -0.1 ? 'leak' : cell.delta_pilot >= 0.1 ? 'edge' : 'neutral';
		}

		row.cells[item.opponent_archetype_slug] = cell;
	}

	// Recompute row summaries & overall KPIs
	let overallWins = 0;
	let overallLosses = 0;
	let overallDraws = 0;
	const overallByOpp = new Map<string, { wins: number; total: number }>();

	for (const row of cloned.rows) {
		let rWins = 0;
		let rLosses = 0;
		let rDraws = 0;
		let cov = 0;
		let weightedSum = 0;

		for (const [oppSlug, cell] of Object.entries(row.cells)) {
			if (cell.total <= 0) continue;
			rWins += cell.wins;
			rLosses += cell.losses;
			rDraws += cell.draws;

			const prevOpp = overallByOpp.get(oppSlug) ?? { wins: 0, total: 0 };
			overallByOpp.set(oppSlug, {
				wins: prevOpp.wins + cell.wins,
				total: prevOpp.total + cell.total
			});

			const share = metaShareBySlug.get(oppSlug) || 0;
			if (share > 0 && cell.display_wr !== null) {
				cov += share;
				weightedSum += share * cell.display_wr;
			}
		}

		const rTotal = rWins + rLosses + rDraws;
		const rRaw = rTotal > 0 ? Number((rWins / rTotal).toFixed(4)) : null;
		const pField = cov > 0 ? Number((weightedSum / cov).toFixed(4)) : null;
		row.summary = {
			p_field: pField,
			raw_win_rate: rRaw,
			field_coverage_pct: Number(Math.min(cov, 100).toFixed(2)),
			uncovered_field_pct: Number(Math.max(0, 100 - cov).toFixed(2)),
			execution_spread:
				pField !== null && rRaw !== null ? Number((pField - rRaw).toFixed(4)) : null,
			total_matches: rTotal,
			record: { wins: rWins, losses: rLosses, draws: rDraws }
		};

		overallWins += rWins;
		overallLosses += rLosses;
		overallDraws += rDraws;
	}

	let totalCov = 0;
	let totalWeighted = 0;
	for (const [oppSlug, rec] of overallByOpp.entries()) {
		const share = metaShareBySlug.get(oppSlug) || 0;
		if (share > 0 && rec.total > 0) {
			const wr = cloned.smoothed ? bayesianWinRate(rec.wins, rec.total, 4) : rec.wins / rec.total;
			totalCov += share;
			totalWeighted += share * wr;
		}
	}

	const overallTotal = overallWins + overallLosses + overallDraws;
	const overallRaw = overallTotal > 0 ? Number((overallWins / overallTotal).toFixed(4)) : null;
	const overallPField = totalCov > 0 ? Number((totalWeighted / totalCov).toFixed(4)) : null;

	cloned.kpis = {
		p_field: overallPField,
		raw_win_rate: overallRaw,
		field_coverage_pct: Number(Math.min(totalCov, 100).toFixed(2)),
		uncovered_field_pct: Number(Math.max(0, 100 - totalCov).toFixed(2)),
		execution_spread:
			overallPField !== null && overallRaw !== null
				? Number((overallPField - overallRaw).toFixed(4))
				: null,
		total_matches: overallTotal,
		record: { wins: overallWins, losses: overallLosses, draws: overallDraws }
	};

	return cloned;
}
