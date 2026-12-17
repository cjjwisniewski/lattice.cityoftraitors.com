import { describe, expect, it } from 'vitest';
import { DEMO_DECKLISTS, buildDemoDiagnosis, getDemoMetagame } from '$lib/data/demoData';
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

	it('validates all demo decklists are 60/15 and all active demo sideboard plans are balanced and legal', () => {
		for (const dl of DEMO_DECKLISTS) {
			expect(sumCardMap(dl.maindeck)).toBe(60);
			expect(sumCardMap(dl.sideboard)).toBe(15);

			const metaSlugs = new Set(
				getDemoMetagame(dl.format_id).entries.map((entry) => entry.archetype_slug)
			);
			const plans = dl.sideboard_plans || {};

			if (dl.is_active) {
				expect(Object.keys(plans).length).toBeGreaterThanOrEqual(metaSlugs.size);
			}

			for (const [oppSlug, plan] of Object.entries(plans)) {
				expect(metaSlugs.has(oppSlug)).toBe(true);
				const balance = planBalanceDelta(plan);
				expect(balance.inTotal).toBeGreaterThan(0);
				expect(balance.balanced).toBe(true);
				expect((plan.notes || '').trim().length).toBeGreaterThan(20);

				for (const [card, qty] of Object.entries(plan.in || {})) {
					expect(dl.sideboard[card] ?? 0).toBeGreaterThanOrEqual(qty);
				}
				for (const [card, qty] of Object.entries(plan.out || {})) {
					expect(dl.maindeck[card] ?? 0).toBeGreaterThanOrEqual(qty);
				}

				if (dl.is_active) {
					const diag = buildDemoDiagnosis(dl.archetype_slug, oppSlug, dl.format_id);
					expect(diag.sideboard_plan?.decklist_id).toBe(dl.decklist_id);
				}
			}
		}
	});
});
