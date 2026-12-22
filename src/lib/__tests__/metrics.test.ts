import { describe, expect, it } from 'vitest';
import type { MatrixCell, MatrixColumn, MatrixRow } from '$lib/types/lattice';
import {
	bayesianWinRate,
	formatPct,
	getDeltaClass,
	getWinRateHeatClass,
	hasMatrixCellData,
	partitionRowMatchups,
	sampleConfidenceTier,
	sanitizeExternalUrl,
	sortMatrixColumnsByData,
	sortMatrixRowsByData
} from '$lib/utils/metrics';

function makeCell(overrides: Partial<MatrixCell> = {}): MatrixCell {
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
		delta_status: 'insufficient_data',
		...overrides
	};
}

describe('metrics helpers', () => {
	it('computes Bayesian smoothed win rates with k=4', () => {
		expect(bayesianWinRate(1, 1, 4)).toBeCloseTo(0.6, 4);
		expect(bayesianWinRate(0, 0, 4)).toBeCloseTo(0.5, 4);
	});

	it('classifies heat and delta classes cleanly', () => {
		expect(getWinRateHeatClass(null)).toBe('heat-unplayed');
		expect(getWinRateHeatClass(0.65)).toBe('heat-pos-strong');
		expect(getWinRateHeatClass(0.57)).toBe('heat-pos-mild');
		expect(getWinRateHeatClass(0.5)).toBe('heat-even');
		expect(getWinRateHeatClass(0.42)).toBe('heat-neg-mild');
		expect(getWinRateHeatClass(0.35)).toBe('heat-neg-strong');

		expect(getDeltaClass(0.08)).toBe('delta-pos');
		expect(getDeltaClass(-0.07)).toBe('delta-neg');
		expect(getDeltaClass(-0.15)).toBe('delta-leak');
	});

	it('formats percentages and classifies sample tiers', () => {
		expect(formatPct(0.625)).toBe('62.5%');
		expect(formatPct(0.114, true)).toBe('+11.4%');
		expect(formatPct(-0.082, true)).toBe('-8.2%');
		expect(sampleConfidenceTier(2)).toBe('low');
		expect(sampleConfidenceTier(10)).toBe('medium');
		expect(sampleConfidenceTier(15)).toBe('high');
	});

	it('blocks unsafe external URL protocols', () => {
		expect(sanitizeExternalUrl('https://www.mtgtop8.com/event?e=1')).toBe(
			'https://www.mtgtop8.com/event?e=1'
		);
		expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
		expect(sanitizeExternalUrl('data:text/html,<script>')).toBeNull();
	});

	it('prioritizes matchups with recorded data first across views', () => {
		const columns: MatrixColumn[] = [
			{ archetype_slug: 'top-unplayed', canonical_name: 'Top', macro_archetype: 'combo', meta_share_pct: 15 },
			{ archetype_slug: 'mid-played', canonical_name: 'Mid', macro_archetype: 'aggro', meta_share_pct: 8 },
			{ archetype_slug: 'low-played', canonical_name: 'Low', macro_archetype: 'control', meta_share_pct: 5 },
			{ archetype_slug: 'low-unplayed', canonical_name: 'Other', macro_archetype: 'aggro', meta_share_pct: 3 }
		];

		const emptySummary = {
			p_field: null,
			raw_win_rate: null,
			field_coverage_pct: 0,
			uncovered_field_pct: 100,
			execution_spread: null,
			total_matches: 0,
			record: { wins: 0, losses: 0, draws: 0 }
		};

		const rows: MatrixRow[] = [
			{
				pilot_archetype_slug: 'empty-pilot',
				canonical_name: 'Empty Pilot',
				macro_archetype: 'control',
				active_decklist_id: null,
				active_version_label: null,
				summary: emptySummary,
				cells: {
					'top-unplayed': makeCell(),
					'mid-played': makeCell(),
					'low-played': makeCell(),
					'low-unplayed': makeCell()
				}
			},
			{
				pilot_archetype_slug: 'active-pilot',
				canonical_name: 'Active Pilot',
				macro_archetype: 'aggro',
				active_decklist_id: null,
				active_version_label: null,
				summary: emptySummary,
				cells: {
					'top-unplayed': makeCell(),
					'mid-played': makeCell({ wins: 2, losses: 1, total: 3, raw_wr: 0.667, display_wr: 0.667 }),
					'low-played': makeCell({
						wins: 3,
						losses: 1,
						total: 4,
						community_wins: 10,
						community_losses: 10,
						community_total: 20,
						community_wr: 0.5,
						delta_pilot: 0.25,
						delta_status: 'edge'
					}),
					'low-unplayed': makeCell()
				}
			}
		];

		expect(hasMatrixCellData(rows[1].cells['mid-played'], 'personal')).toBe(true);
		expect(hasMatrixCellData(rows[1].cells['mid-played'], 'delta')).toBe(false);
		expect(hasMatrixCellData(rows[1].cells['low-played'], 'delta')).toBe(true);

		const personalCols = sortMatrixColumnsByData(columns, rows, 'personal');
		expect(personalCols.playedCount).toBe(2);
		expect(personalCols.unplayedCount).toBe(2);
		expect(personalCols.sorted.map((c) => c.archetype_slug)).toEqual([
			'mid-played',
			'low-played',
			'top-unplayed',
			'low-unplayed'
		]);

		const deltaCols = sortMatrixColumnsByData(columns, rows, 'delta');
		expect(deltaCols.playedCount).toBe(1);
		expect(deltaCols.sorted.map((c) => c.archetype_slug)[0]).toBe('low-played');

		const partitioned = partitionRowMatchups(rows[1], columns, 'personal');
		expect(partitioned.played.map((c) => c.archetype_slug)).toEqual(['mid-played', 'low-played']);
		expect(partitioned.unplayed.map((c) => c.archetype_slug)).toEqual(['top-unplayed', 'low-unplayed']);

		const sortedRows = sortMatrixRowsByData(rows, columns, 'personal');
		expect(sortedRows.map((r) => r.pilot_archetype_slug)).toEqual(['active-pilot', 'empty-pilot']);
	});
});
