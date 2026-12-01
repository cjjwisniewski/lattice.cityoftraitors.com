import { describe, expect, it } from 'vitest';
import {
	bayesianWinRate,
	formatPct,
	getDeltaClass,
	getWinRateHeatClass,
	sampleConfidenceTier,
	sanitizeExternalUrl
} from '$lib/utils/metrics';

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
});
