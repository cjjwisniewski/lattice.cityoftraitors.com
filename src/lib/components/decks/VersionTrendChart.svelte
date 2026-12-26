<script lang="ts">
	import type { MatchRecord, PilotDecklist } from '$lib/types/lattice';
	import { formatPct } from '$lib/utils/metrics';

	export let matches: MatchRecord[] = [];
	export let decklists: PilotDecklist[] = [];
	export let pilotSlug = '';
	export let windowSize = 10;

	$: scopedMatches = (
		pilotSlug ? matches.filter((m) => m.pilot_archetype_slug === pilotSlug) : matches
	)
		.slice()
		.sort((a, b) => a.played_utc.localeCompare(b.played_utc));

	$: rollingPoints = (() => {
		if (scopedMatches.length === 0) return [];
		const pts: Array<{ idx: number; wr: number; date: string }> = [];
		for (let i = 0; i < scopedMatches.length; i++) {
			const start = Math.max(0, i - windowSize + 1);
			const slice = scopedMatches.slice(start, i + 1);
			let wins = 0;
			for (const m of slice) {
				if (m.games_won > m.games_lost) wins += 1;
			}
			pts.push({
				idx: i,
				wr: wins / slice.length,
				date: scopedMatches[i].played_utc.slice(0, 10)
			});
		}
		return pts;
	})();

	$: svgPolyline = (() => {
		if (rollingPoints.length < 2) return '';
		const w = 420;
		const h = 96;
		const padX = 8;
		const padY = 10;
		const innerW = w - padX * 2;
		const innerH = h - padY * 2;
		return rollingPoints
			.map((pt, i) => {
				const x = padX + (i / (rollingPoints.length - 1)) * innerW;
				const y = padY + (1 - pt.wr) * innerH;
				return `${x.toFixed(1)},${y.toFixed(1)}`;
			})
			.join(' ');
	})();

	$: latestRollingWr = rollingPoints.length > 0 ? rollingPoints[rollingPoints.length - 1].wr : null;

	$: versionStats = (() => {
		const scopedLists = pilotSlug
			? decklists.filter((d) => d.archetype_slug === pilotSlug)
			: decklists;
		return scopedLists
			.map((dl) => {
				const dlMatches = scopedMatches.filter((m) => m.pilot_decklist_id === dl.decklist_id);
				let wins = 0;
				let losses = 0;
				let draws = 0;
				for (const m of dlMatches) {
					if (m.games_won > m.games_lost) wins += 1;
					else if (m.games_lost > m.games_won) losses += 1;
					else draws += 1;
				}
				const total = wins + losses + draws;
				return {
					decklist_id: dl.decklist_id,
					label: dl.version_label,
					is_active: dl.is_active,
					wins,
					losses,
					draws,
					total,
					wr: total > 0 ? wins / total : null
				};
			})
			.filter((v) => v.total > 0);
	})();
</script>

{#if scopedMatches.length > 0 || versionStats.length > 0}
	<div class="trend-grid">
		<section class="trend-card">
			<div class="trend-head">
				<h4>Rolling {Math.min(windowSize, scopedMatches.length)}-Match Win %</h4>
				<span class="mono trend-val">
					{formatPct(latestRollingWr)} · n={scopedMatches.length}
				</span>
			</div>
			{#if rollingPoints.length >= 2}
				<svg
					viewBox="0 0 420 96"
					class="sparkline"
					role="img"
					aria-label="Rolling match win-rate trend chart"
				>
					<line x1="8" y1="48" x2="412" y2="48" class="mid-line" />
					<polyline points={svgPolyline} class="spark-path" />
				</svg>
				<div class="spark-axis mono">
					<span>{rollingPoints[0].date}</span>
					<span>50% baseline</span>
					<span>{rollingPoints[rollingPoints.length - 1].date}</span>
				</div>
			{:else}
				<p class="muted">Log at least 2 matches to plot a rolling performance trend.</p>
			{/if}
		</section>

		<section class="trend-card">
			<div class="trend-head">
				<h4>Version Comparison</h4>
				<span class="mono trend-val">{versionStats.length} tested</span>
			</div>
			{#if versionStats.length === 0}
				<p class="muted">Link matches to versioned 75-card lists to compare builds.</p>
			{:else}
				<div class="ver-bars">
					{#each versionStats as v (v.decklist_id)}
						<div class="ver-row">
							<span class="ver-name" title={v.label}>
								{v.label}{#if v.is_active}<span class="ver-dot" title="Active">●</span>{/if}
							</span>
							<div class="ver-track">
								<div class="ver-fill" style="width: {Math.round((v.wr ?? 0) * 100)}%"></div>
							</div>
							<span class="ver-stat mono">
								{formatPct(v.wr)} ({v.wins}-{v.losses}{v.draws ? `-${v.draws}` : ''})
							</span>
						</div>
					{/each}
				</div>
			{/if}
		</section>
	</div>
{/if}

<style>
	.trend-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}
	.trend-card {
		padding: 0.7rem 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}
	.trend-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.trend-head h4 {
		margin: 0;
		font-size: 0.76rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-secondary);
	}
	.trend-val {
		font-size: 0.76rem;
		font-weight: 600;
		color: var(--color-primary);
	}
	.sparkline {
		width: 100%;
		height: 84px;
		display: block;
	}
	.mid-line {
		stroke: var(--color-border-hover);
		stroke-width: 1;
		stroke-dasharray: 4 4;
	}
	.spark-path {
		fill: none;
		stroke: var(--color-primary);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.spark-axis {
		display: flex;
		justify-content: space-between;
		font-size: 0.6875rem;
		color: var(--color-text-muted);
	}
	.ver-bars {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.ver-row {
		display: grid;
		grid-template-columns: minmax(70px, 120px) 1fr 94px;
		align-items: center;
		gap: 0.45rem;
		font-size: 0.76rem;
	}
	.ver-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}
	.ver-dot {
		color: var(--color-etherium);
		margin-left: 0.25rem;
		font-size: 0.6875rem;
	}
	.ver-track {
		height: 6px;
		background: var(--color-bg-elevated);
		border-radius: var(--radius-xs);
		overflow: hidden;
	}
	.ver-fill {
		height: 100%;
		background: var(--color-primary);
	}
	.ver-stat {
		text-align: right;
		font-size: 0.72rem;
		color: var(--color-text-secondary);
	}
	.muted {
		margin: 0;
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
	@media (max-width: 820px) {
		.trend-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
