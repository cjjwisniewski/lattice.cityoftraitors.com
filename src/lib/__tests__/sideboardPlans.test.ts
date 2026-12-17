import { describe, expect, it } from 'vitest';
import {
	isPlanEmpty,
	normalizePlanEntry,
	planBalanceDelta,
	sumCardMap,
	upsertSideboardPlan
} from '$lib/utils/sideboardPlans';

describe('sideboardPlans utilities', () => {
	it('normalizes quantities, trims names, and caps counts cleanly', () => {
		const norm = normalizePlanEntry({
			in: { ' Hydroblast ': 3, Invalid: 0, Negative: -1, Huge: 20 },
			out: { Standstill: 2.9, '': 4 },
			notes: '  Keep interaction on the draw.  '
		});
		expect(norm).toEqual({
			in: { Hydroblast: 3, Huge: 15 },
			out: { Standstill: 2 },
			notes: 'Keep interaction on the draw.'
		});
		expect(sumCardMap(norm.in)).toBe(18);
		expect(isPlanEmpty(norm)).toBe(false);
	});

	it('computes balanced vs unbalanced sideboard deltas', () => {
		expect(
			planBalanceDelta({ in: { Hydroblast: 3 }, out: { Standstill: 2, Humility: 1 } })
		).toEqual({
			inTotal: 3,
			outTotal: 3,
			balanced: true
		});
		expect(planBalanceDelta({ in: { Hydroblast: 3 }, out: { Standstill: 2 } })).toEqual({
			inTotal: 3,
			outTotal: 2,
			balanced: false
		});
	});

	it('upserts and removes empty plans cleanly', () => {
		const added = upsertSideboardPlan({}, 'Sligh', {
			in: { Warmth: 2 },
			out: { Standstill: 2 },
			notes: ''
		});
		expect(added).toEqual({ sligh: { in: { Warmth: 2 }, out: { Standstill: 2 } } });

		const cleared = upsertSideboardPlan(added, 'sligh', { in: {}, out: {}, notes: '   ' });
		expect(cleared).toEqual({});
		expect(isPlanEmpty({ in: {}, out: {}, notes: '' })).toBe(true);
	});
});
