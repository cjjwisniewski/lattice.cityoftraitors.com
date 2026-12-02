import { describe, expect, it } from 'vitest';
import { computeLocalDiff, parsePlaintextDecklist } from '$lib/utils/decklist';

describe('decklist parser and diff', () => {
	it('parses MTGO plaintext lists and resolves card names', () => {
		const cards = [
			{
				o: '1',
				n: 'Swords to Plowshares',
				norm: 'swordstoplowshares',
				m: '{W}',
				t: 'Instant',
				f: ['premodern']
			},
			{
				o: '2',
				n: 'Hydroblast',
				norm: 'hydroblast',
				m: '{U}',
				t: 'Instant',
				f: ['premodern']
			}
		];
		const parsed = parsePlaintextDecklist(
			'4 Swords to Plowshares (ICE) 54\n1 Mystery Card\n\nSideboard\n3 Hydroblast',
			cards
		);
		expect(parsed.maindeck).toEqual({ 'Swords to Plowshares': 4, 'Mystery Card': 1 });
		expect(parsed.sideboard).toEqual({ Hydroblast: 3 });
		expect(parsed.maindeckCount).toBe(5);
		expect(parsed.sideboardCount).toBe(3);
		expect(parsed.unresolvedCards).toEqual(['Mystery Card']);
	});

	it('detects package diffs when multiple cards swap together', () => {
		const diff = computeLocalDiff(
			{ 'Wrath of God': 2, Standstill: 4 },
			{ Disenchant: 2 },
			{ Humility: 2, Standstill: 4 },
			{ 'Seal of Cleansing': 2 }
		);
		expect(diff.is_package).toBe(true);
		expect(diff.added.main).toEqual({ Humility: 2 });
		expect(diff.removed.main).toEqual({ 'Wrath of God': 2 });
	});

	it('parses inline Sideboard: card lines without dropping them', () => {
		const parsed = parsePlaintextDecklist('4 Standstill\nSideboard: 2 Pyroblast\nsb: 1 Hydroblast');
		expect(parsed.maindeck).toEqual({ Standstill: 4 });
		expect(parsed.sideboard).toEqual({ Pyroblast: 2, Hydroblast: 1 });
		expect(parsed.maindeckCount).toBe(4);
		expect(parsed.sideboardCount).toBe(3);
	});

	it('strips Moxfield foil and etched markers along with set codes', () => {
		const parsed = parsePlaintextDecklist(
			'4 Swords to Plowshares (ICE) 54 *F*\n2 Brainstorm (MMQ) 61 *e*'
		);
		expect(parsed.maindeck).toEqual({ 'Swords to Plowshares': 4, Brainstorm: 2 });
		expect(parsed.maindeckCount).toBe(6);
	});
});
