import type { MatrixResponse, MatrixRow, PilotDecklist } from '$lib/types/lattice';
import { formatPct } from '$lib/utils/metrics';

export function generateTournamentMarkdownReport(
	matrix: MatrixResponse,
	focusPilotSlug?: string | null,
	decklist?: PilotDecklist | null,
	windowLabel = 'All Logged Matches'
): string {
	const row: MatrixRow | undefined =
		(focusPilotSlug
			? matrix.rows.find((r) => r.pilot_archetype_slug === focusPilotSlug)
			: matrix.rows[0]) ?? matrix.rows[0];

	const formatTitle = matrix.format.toUpperCase();
	const titleDeck = row ? row.canonical_name : formatTitle;
	const versionSuffix = row?.active_version_label ? ` (${row.active_version_label})` : '';
	const summary = row ? row.summary : matrix.kpis;

	const lines: string[] = [
		`## Lattice Telemetry Report — ${titleDeck}${versionSuffix} [${formatTitle}]`,
		`*Window: ${windowLabel} · Smoothing: ${matrix.smoothed ? 'Bayesian k=4' : 'Raw'}*`,
		'',
		'| Metric | Value | Notes |',
		'| :--- | :--- | :--- |',
		`| **Field-Weighted Win % ($P_{\\text{field}}$)** | ${formatPct(summary.p_field)} | Weighted by MTGTop8 metagame share |`,
		`| **Raw Match Win %** | ${formatPct(summary.raw_win_rate)} | ${summary.record.wins}-${summary.record.losses}-${summary.record.draws} (${summary.total_matches} matches) |`,
		`| **Field Coverage** | ${summary.field_coverage_pct.toFixed(1)}% | ${summary.uncovered_field_pct.toFixed(1)}% untested |`,
		`| **Execution Spread** | ${formatPct(summary.execution_spread, true)} | $P_{\\text{field}} - W_{\\text{raw}}$ |`,
		''
	];

	if (row) {
		const playedCols = matrix.columns.filter((c) => (row.cells[c.archetype_slug]?.total || 0) > 0);
		if (playedCols.length > 0) {
			lines.push(
				'### Matchup Breakdown',
				'',
				'| Opponent | Meta % | Record | Win % | Pilot Delta ($\\Delta_{\\text{pilot}}$) |',
				'| :--- | ---: | :---: | ---: | ---: |'
			);
			for (const col of playedCols) {
				const cell = row.cells[col.archetype_slug];
				const rec = `${cell.wins}-${cell.losses}${cell.draws ? `-${cell.draws}` : ''}`;
				lines.push(
					`| ${col.canonical_name} | ${col.meta_share_pct.toFixed(1)}% | ${rec} | ${formatPct(cell.display_wr)} | ${formatPct(cell.delta_pilot, true)} |`
				);
			}
			lines.push('');
		}
	}

	if (decklist?.package_diff && decklist.package_diff.changed_cards.length > 0) {
		lines.push(
			`### Active Decklist Package Diff (${decklist.version_label})`,
			`- **Package ID:** \`${decklist.package_diff.package_id}\``,
			`- **Changes:** ${decklist.package_diff.summary}`,
			''
		);
	}

	return lines.join('\n');
}
