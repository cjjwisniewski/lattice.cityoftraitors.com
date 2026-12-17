<script lang="ts">
	import { fetchMetagameWithFallback } from '$lib/api';
	import MacroDistributionBar from '$lib/components/meta/MacroDistributionBar.svelte';
	import MetaArchetypeTable from '$lib/components/meta/MetaArchetypeTable.svelte';
	import { formatLabel, formatStore } from '$lib/stores/app';
	import type { MacroArchetype, MetagameSnapshot } from '$lib/types/lattice';

	let timeframe: 'last_2_weeks' | 'last_2_months' | 'major_events' = 'last_2_months';
	let macroFilter: 'all' | MacroArchetype = 'all';
	const macroOptions: Array<'all' | MacroArchetype> = ['all', 'aggro', 'control', 'combo'];
	let snapshot: MetagameSnapshot | null = null;
	let trendBySlug: Record<string, number> = {};
	let loading = false;
	let loadSeq = 0;

	async function loadMeta() {
		const seq = ++loadSeq;
		const fmt = $formatStore;
		loading = true;
		try {
			const [res, twoWeekSnap, twoMonthSnap] = await Promise.all([
				fetchMetagameWithFallback(fmt, timeframe),
				timeframe === 'last_2_weeks'
					? Promise.resolve(null)
					: fetchMetagameWithFallback(fmt, 'last_2_weeks').catch(() => null),
				timeframe === 'last_2_months'
					? Promise.resolve(null)
					: fetchMetagameWithFallback(fmt, 'last_2_months').catch(() => null)
			]);
			if (seq !== loadSeq) return;
			snapshot = res;
			const w2 = timeframe === 'last_2_weeks' ? res : twoWeekSnap;
			const m2 = timeframe === 'last_2_months' ? res : twoMonthSnap;
			const nextTrend: Record<string, number> = {};
			if (w2 && m2) {
				const m2Map = new Map(m2.entries.map((e) => [e.archetype_slug, e.meta_share_pct]));
				for (const entry of w2.entries) {
					const baseline = m2Map.get(entry.archetype_slug) ?? 0;
					nextTrend[entry.archetype_slug] = Number((entry.meta_share_pct - baseline).toFixed(1));
				}
				for (const entry of m2.entries) {
					if (!(entry.archetype_slug in nextTrend)) {
						nextTrend[entry.archetype_slug] = Number((-entry.meta_share_pct).toFixed(1));
					}
				}
			}
			trendBySlug = nextTrend;
		} finally {
			if (seq === loadSeq) {
				loading = false;
			}
		}
	}

	$: if ($formatStore && timeframe) {
		loadMeta();
	}

	$: visibleEntries = (snapshot?.entries || []).filter(
		(e) => macroFilter === 'all' || e.macro_archetype === macroFilter
	);
</script>

<svelte:head>
	<title>Metagame | Lattice</title>
</svelte:head>

<div class="page-wide">
	<header class="page-header">
		<h1>Metagame Explorer ({formatLabel($formatStore)})</h1>
		<p class="page-sub">
			MTGTop8 archetype prevalence and staple inclusion rates · Click any row to view staple cards
		</p>
	</header>

	<div class="meta-toolbar">
		<div class="segmented" role="group" aria-label="Timeframe">
			<button
				type="button"
				class="seg-btn"
				class:active={timeframe === 'last_2_weeks'}
				aria-pressed={timeframe === 'last_2_weeks'}
				on:click={() => (timeframe = 'last_2_weeks')}
			>
				Last 2 Weeks
			</button>
			<button
				type="button"
				class="seg-btn"
				class:active={timeframe === 'last_2_months'}
				aria-pressed={timeframe === 'last_2_months'}
				on:click={() => (timeframe = 'last_2_months')}
			>
				Last 2 Months
			</button>
			<button
				type="button"
				class="seg-btn"
				class:active={timeframe === 'major_events'}
				aria-pressed={timeframe === 'major_events'}
				on:click={() => (timeframe = 'major_events')}
			>
				Major Events
			</button>
		</div>

		<div class="segmented" role="group" aria-label="Macro filter">
			{#each macroOptions as mc}
				<button
					type="button"
					class="seg-btn"
					class:active={macroFilter === mc}
					aria-pressed={macroFilter === mc}
					on:click={() => (macroFilter = mc)}
				>
					{mc === 'all' ? 'All' : mc[0].toUpperCase() + mc.slice(1)}
				</button>
			{/each}
		</div>

		{#if snapshot?.scraped_utc}
			<span class="mono ts-note"
				>Updated {snapshot.scraped_utc.slice(0, 16).replace('T', ' ')} UTC</span
			>
		{/if}
	</div>

	{#if snapshot && snapshot.entries.length > 0}
		<MacroDistributionBar breakdown={snapshot.macro_breakdown} />
		<MetaArchetypeTable entries={visibleEntries} {trendBySlug} />
	{:else if loading}
		<div class="surface-card empty-card">Loading metagame snapshot…</div>
	{:else}
		<div class="surface-card empty-card">
			No MTGTop8 metagame snapshot available for {formatLabel($formatStore)} in this window yet.
		</div>
	{/if}
</div>

<style>
	.meta-toolbar {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		flex-wrap: wrap;
		margin-bottom: 0.85rem;
	}
	.ts-note {
		margin-left: auto;
		font-size: 0.74rem;
		color: var(--color-text-muted);
	}
	@media (max-width: 640px) {
		.meta-toolbar :global(.segmented) {
			width: 100%;
			height: 38px;
		}
		.meta-toolbar :global(.seg-btn) {
			flex: 1;
			padding: 0 0.4rem;
		}
		.ts-note {
			margin-left: 0;
		}
	}
</style>
