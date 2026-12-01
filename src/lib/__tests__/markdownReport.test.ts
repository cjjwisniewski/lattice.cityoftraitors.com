import { describe, expect, it } from 'vitest';
import { DEMO_DECKLISTS, DEMO_MATRIX } from '$lib/data/demoData';
import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

describe('markdown report exporter', () => {
	it('generates a clean markdown telemetry report', () => {
		const md = generateTournamentMarkdownReport(
			DEMO_MATRIX,
			'landstill',
			DEMO_DECKLISTS[0],
			'LobsterCon 2026'
		);
		expect(md).toContain('## Lattice Telemetry Report — Landstill (UW Landstill v1.4) [PREMODERN]');
		expect(md).toContain('### Matchup Breakdown');
		expect(md).toContain('| Replenish | 12.4% | 5-7 | 41.7% | -6.1% |');
		expect(md).toContain('pkg-04a9b2');
	});
});
