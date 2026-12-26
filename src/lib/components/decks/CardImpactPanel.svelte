<script lang="ts">
	import { fetchCardImpact, fetchMatches } from '$lib/api';
	import VersionTrendChart from '$lib/components/decks/VersionTrendChart.svelte';
	import { DEMO_MATCHES, buildDemoDiagnosis } from '$lib/data/demoData';
	import { pushToast } from '$lib/stores/app';
	import type {
		ActiveFormatId,
		CardImpactResponse,
		MatchRecord,
		MetagameEntry,
		PilotDecklist
	} from '$lib/types/lattice';
	import { formatPct } from '$lib/utils/metrics';

	export let format: ActiveFormatId;
	export let metagameEntries: MetagameEntry[] = [];
	export let decklists: PilotDecklist[] = [];
	export let defaultPilotSlug = '';
	export let isDemo = false;

	let pilotDeck = defaultPilotSlug;
	let opponentDeck = '';
	let cardName = '';
	let minSample = 3;
	let loading = false;
	let data: CardImpactResponse | null = null;
	let recentMatches: MatchRecord[] = [];
	let reqSeq = 0;

	$: if (defaultPilotSlug && !pilotDeck) {
		pilotDeck = defaultPilotSlug;
	}

	async function loadImpact() {
		const seq = ++reqSeq;
		if (isDemo) {
			recentMatches = DEMO_MATCHES.filter((m) => m.format_id === format);
			const samplePilot = pilotDeck || metagameEntries[0]?.archetype_slug || 'landstill';
			const sampleOpp = opponentDeck || metagameEntries[1]?.archetype_slug || 'sligh';
			const diag = buildDemoDiagnosis(samplePilot, sampleOpp, format);
			data = {
				format,
				pilot_archetype_slug: pilotDeck || null,
				opponent_archetype_slug: opponentDeck || null,
				card_name_filter: cardName.trim() || null,
				min_sample: minSample,
				matches_evaluated: diag.summary.total,
				inclusion_deltas: diag.inclusion_deltas.filter(
					(d) => !cardName.trim() || d.label.toLowerCase().includes(cardName.trim().toLowerCase())
				),
				nemesis_deltas: diag.nemesis_deltas.filter(
					(n) =>
						!cardName.trim() || n.card_name.toLowerCase().includes(cardName.trim().toLowerCase())
				)
			};
			return;
		}

		loading = true;
		try {
			const [res, mRes] = await Promise.all([
				fetchCardImpact({
					format,
					pilot_deck: pilotDeck || null,
					opponent_deck: opponentDeck || null,
					card_name: cardName.trim() || null,
					min_sample: minSample
				}),
				fetchMatches({ format, limit: 250 }).catch(() => ({ matches: [] }))
			]);
			if (seq !== reqSeq) return;
			data = res;
			recentMatches = mRes.matches || [];
		} catch (err) {
			if (seq !== reqSeq) return;
			pushToast(err instanceof Error ? err.message : 'Failed to analyze card impact', 'error');
		} finally {
			if (seq === reqSeq) loading = false;
		}
	}

	$: if (format && pilotDeck !== undefined && opponentDeck !== undefined && minSample) {
		loadImpact();
	}
</script>

<div class="impact-panel">
	<div class="impact-filters">
		<label class="field">
			<span class="field-label">Pilot Archetype</span>
			<select class="select" bind:value={pilotDeck}>
				<option value="">All Pilot Archetypes</option>
				{#each metagameEntries as entry (entry.archetype_slug)}
					<option value={entry.archetype_slug}>{entry.canonical_name}</option>
				{/each}
			</select>
		</label>

		<label class="field">
			<span class="field-label">Opponent Archetype</span>
			<select class="select" bind:value={opponentDeck}>
				<option value="">All Opponents</option>
				{#each metagameEntries as entry (entry.archetype_slug)}
					<option value={entry.archetype_slug}>{entry.canonical_name}</option>
				{/each}
			</select>
		</label>

		<label class="field">
			<span class="field-label">Card Name Filter</span>
			<input
				type="text"
				class="input"
				bind:value={cardName}
				placeholder="e.g. Humility, Sulfuric Vortex"
				on:keydown={(e) => e.key === 'Enter' && loadImpact()}
			/>
		</label>

		<label class="field sample-field">
			<span class="field-label">Min Sample</span>
			<select class="select mono" bind:value={minSample}>
				<option value={1}>n ≥ 1</option>
				<option value={3}>n ≥ 3</option>
				<option value={5}>n ≥ 5</option>
				<option value={10}>n ≥ 10</option>
			</select>
		</label>

		<button
			type="button"
			class="btn-sec btn-sm filter-btn"
			disabled={loading}
			on:click={loadImpact}
		>
			{loading ? 'Analyzing…' : 'Apply'}
		</button>
	</div>

	{#if loading && !data}
		<p class="muted">Analyzing decklist revisions and opponent card tags…</p>
	{:else if data}
		<VersionTrendChart matches={recentMatches} {decklists} pilotSlug={pilotDeck} />
		<div class="impact-meta mono">
			Evaluated {data.matches_evaluated} match{data.matches_evaluated === 1 ? '' : 'es'} · Cohort threshold
			n ≥ {data.min_sample}
		</div>

		<div class="impact-cols">
			<section class="impact-sec">
				<h4>Decklist &amp; Package Deltas (Δ<sub>inclusion</sub>)</h4>
				{#if data.inclusion_deltas.length === 0}
					<p class="muted">
						No flex-slot or package cohorts meet n ≥ {data.min_sample} for this filter yet.
					</p>
				{:else}
					<div class="delta-list">
						{#each data.inclusion_deltas as item}
							<div class="pkg-plate" class:package={item.type === 'package'}>
								<div class="pkg-top">
									{#if item.type === 'package'}
										<span class="pkg-tag mono">PACKAGE</span>
									{/if}
									<span class="pkg-label">{item.label}</span>
									<span
										class="pkg-delta mono"
										class:pos={item.delta_inclusion > 0}
										class:neg={item.delta_inclusion < 0}
									>
										{formatPct(item.delta_inclusion, true)}
									</span>
								</div>
								<div class="pkg-sub mono">
									With: {item.with_cohort.wins}-{item.with_cohort.total - item.with_cohort.wins}
									({formatPct(item.with_cohort.win_rate)}) · Without:
									{item.without_cohort.wins}-{item.without_cohort.total - item.without_cohort.wins}
									({formatPct(item.without_cohort.win_rate)})
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</section>

			<section class="impact-sec">
				<h4>Opponent Tech Vulnerability (Δ<sub>nemesis</sub>)</h4>
				{#if data.nemesis_deltas.length === 0}
					<p class="muted">
						No tagged opponent cards meet n ≥ {data.min_sample} for this filter yet.
					</p>
				{:else}
					<div class="delta-list">
						{#each data.nemesis_deltas as nem}
							<div class="pkg-plate" class:severe={nem.delta_nemesis <= -0.1}>
								<div class="pkg-top">
									<span class="pkg-label">{nem.card_name}</span>
									<span
										class="pkg-delta mono"
										class:pos={nem.delta_nemesis > 0}
										class:neg={nem.delta_nemesis < 0}
									>
										{formatPct(nem.delta_nemesis, true)}
									</span>
								</div>
								<div class="pkg-sub mono">
									Seen: {nem.seen_cohort.wins}-{nem.seen_cohort.total - nem.seen_cohort.wins}
									({formatPct(nem.seen_cohort.win_rate)}) · Unseen:
									{nem.unseen_cohort.wins}-{nem.unseen_cohort.total - nem.unseen_cohort.wins}
									({formatPct(nem.unseen_cohort.win_rate)})
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</section>
		</div>
	{/if}
</div>

<style>
	.impact-panel {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}
	.impact-filters {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr)) 110px auto;
		gap: 0.6rem;
		align-items: end;
	}
	.impact-meta {
		font-size: 0.74rem;
		color: var(--color-text-muted);
	}
	.impact-cols {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.9rem;
	}
	.impact-sec h4 {
		margin: 0 0 0.5rem;
		font-size: 0.78rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-secondary);
	}
	.delta-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.pkg-plate {
		padding: 0.55rem 0.7rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
	}
	.pkg-plate.package {
		background: var(--color-etherium-bg);
		border-color: var(--color-etherium-border);
	}
	.pkg-plate.severe {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
	}
	.pkg-top {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-wrap: wrap;
	}
	.pkg-tag {
		font-size: 0.6875rem;
		font-weight: 700;
		padding: 0.08rem 0.35rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
	}
	.pkg-label {
		font-size: 0.82rem;
		font-weight: 600;
		flex: 1;
	}
	.pkg-delta {
		font-size: 0.82rem;
		font-weight: 700;
	}
	.pkg-delta.pos {
		color: var(--color-success);
	}
	.pkg-delta.neg {
		color: var(--color-error);
	}
	.pkg-sub {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		margin-top: 0.25rem;
	}
	.muted {
		margin: 0;
		font-size: 0.82rem;
		color: var(--color-text-muted);
	}
	@media (max-width: 900px) {
		.impact-filters,
		.impact-cols {
			grid-template-columns: 1fr;
		}
		.filter-btn {
			width: 100%;
		}
	}
</style>
