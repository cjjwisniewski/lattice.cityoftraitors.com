<script lang="ts">
	import { fetchMetagame } from '$lib/api';
	import MacroDistributionBar from '$lib/components/meta/MacroDistributionBar.svelte';
	import MetaArchetypeTable from '$lib/components/meta/MetaArchetypeTable.svelte';
	import { DEMO_METAGAME } from '$lib/data/demoData';
	import { formatLabel, formatStore } from '$lib/stores/app';
	import type { MacroArchetype, MetagameSnapshot } from '$lib/types/lattice';

	let timeframe: 'last_2_weeks' | 'last_2_months' | 'major_events' = 'last_2_months';
	let macroFilter: 'all' | MacroArchetype = 'all';
	const macroOptions: Array<'all' | MacroArchetype> = ['all', 'aggro', 'control', 'combo'];
	let snapshot: MetagameSnapshot | null = null;
	let loading = false;
	let loadSeq = 0;

	async function loadMeta() {
		const seq = ++loadSeq;
		const fmt = $formatStore;
		loading = true;
		try {
			const res = await fetchMetagame(fmt, timeframe);
			if (seq !== loadSeq) return;
			snapshot = res.entries.length > 0 ? res : fmt === 'premodern' ? DEMO_METAGAME : res;
		} catch {
			if (seq !== loadSeq) return;
			snapshot = fmt === 'premodern' ? DEMO_METAGAME : null;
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
		<MetaArchetypeTable entries={visibleEntries} />
	{:else if loading}
		<div class="surface-card empty-card">Loading metagame snapshot…</div>
	{:else}
		<div class="surface-card empty-card">
			No MTGTop8 metagame snapshot available for {formatLabel($formatStore)} in this window yet.
		</div>
	{/if}
</div>

<style>
	.page-wide {
		max-width: 1540px;
		margin: 0 auto;
		padding: 1.25rem 1rem 2rem;
	}
	.page-header {
		margin-bottom: 0.85rem;
	}
	h1 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.page-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.meta-toolbar {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		flex-wrap: wrap;
		margin-bottom: 0.85rem;
	}
	.segmented {
		height: 34px;
		display: inline-flex;
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		padding: 2px;
	}
	.seg-btn {
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.8rem;
		font-weight: 500;
		padding: 0 0.65rem;
		border-radius: var(--radius-xs);
		cursor: pointer;
	}
	.seg-btn.active {
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-weight: 600;
	}
	.ts-note {
		margin-left: auto;
		font-size: 0.74rem;
		color: var(--color-text-muted);
	}
	.empty-card {
		padding: 1.5rem;
		text-align: center;
	}
	@media (max-width: 640px) {
		.segmented {
			width: 100%;
			height: 38px;
		}
		.seg-btn {
			flex: 1;
			padding: 0 0.4rem;
		}
		.ts-note {
			margin-left: 0;
		}
	}
</style>
