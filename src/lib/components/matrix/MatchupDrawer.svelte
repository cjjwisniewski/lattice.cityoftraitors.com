<script lang="ts">
	import { focusTrap } from '$lib/actions/focusTrap';
	import Icon from '$lib/components/brand/Icon.svelte';
	import ConfirmActionButton from '$lib/components/ui/ConfirmActionButton.svelte';
	import { formatLabel } from '$lib/stores/app';
	import type { MatchupDiagnosis } from '$lib/types/lattice';
	import { formatPct, formatRecord } from '$lib/utils/metrics';

	export let open = false;
	export let loading = false;
	export let diagnosis: MatchupDiagnosis | null = null;
	export let opponentMetaPct = 0;
	export let onClose: () => void;
	export let onQuickLog: (pilotSlug: string, oppSlug: string) => void;
	export let onDeleteMatch: ((matchId: string) => Promise<void>) | null = null;

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			onClose();
		}
	}

	function pctWidth(wr: number | null): string {
		if (wr === null || wr === undefined) return '0%';
		return `${Math.round(Math.min(1, Math.max(0, wr)) * 100)}%`;
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if open}
	<div class="drawer-backdrop" on:click={onClose} aria-hidden="true"></div>
	<aside
		class="drawer"
		role="dialog"
		aria-modal="true"
		aria-label="Matchup diagnostics"
		use:focusTrap
	>
		<div class="drawer-header">
			<div>
				{#if diagnosis}
					<h2 class="drawer-title">
						{diagnosis.pilot_archetype.canonical_name} vs {diagnosis.opponent_archetype
							.canonical_name}
					</h2>
					<div class="drawer-sub mono">
						{formatLabel(diagnosis.format)} · {opponentMetaPct.toFixed(1)}% meta share
					</div>
				{:else}
					<h2 class="drawer-title">Matchup Diagnostics</h2>
				{/if}
			</div>

			<div class="drawer-actions">
				{#if diagnosis}
					<button
						type="button"
						class="btn-pri sm"
						on:click={() =>
							diagnosis &&
							onQuickLog(diagnosis.pilot_archetype.slug, diagnosis.opponent_archetype.slug)}
					>
						<Icon name="plus" />
						<span>Log</span>
					</button>
				{/if}
				<button type="button" class="icon-close-btn" on:click={onClose} aria-label="Close drawer">
					<Icon name="xmark" />
				</button>
			</div>
		</div>

		<div class="drawer-body">
			{#if loading}
				<p class="muted">Loading matchup breakdown…</p>
			{:else if diagnosis}
				<div class="summary-grid">
					<div class="sum-box">
						<span class="sum-lbl">Record</span>
						<span class="sum-val mono">
							{diagnosis.summary.wins}-{diagnosis.summary.losses}-{diagnosis.summary.draws}
						</span>
					</div>
					<div class="sum-box">
						<span class="sum-lbl">Raw / Smoothed</span>
						<span class="sum-val mono">
							{formatPct(diagnosis.summary.raw_win_rate)} / {formatPct(
								diagnosis.summary.smoothed_win_rate
							)}
						</span>
					</div>
					<div class="sum-box">
						<span class="sum-lbl">Pilot Delta</span>
						<span
							class="sum-val mono"
							class:pos={(diagnosis.summary.delta_pilot ?? 0) > 0}
							class:neg={(diagnosis.summary.delta_pilot ?? 0) < 0}
						>
							{formatPct(diagnosis.summary.delta_pilot, true)}
						</span>
					</div>
				</div>

				<section class="drawer-sec">
					<h3 class="sec-title">Seat & Game Conversion</h3>
					<div class="split-row">
						<span class="split-lbl">On Play (G1)</span>
						<div class="bar-track">
							<div
								class="bar-fill"
								style="width: {pctWidth(diagnosis.play_draw_and_conversion.on_play.win_rate)}"
							></div>
						</div>
						<span class="split-val mono">
							{formatPct(diagnosis.play_draw_and_conversion.on_play.win_rate)} ({diagnosis
								.play_draw_and_conversion.on_play.wins}/{diagnosis.play_draw_and_conversion.on_play
								.total})
						</span>
					</div>
					<div class="split-row">
						<span class="split-lbl">On Draw (G1)</span>
						<div class="bar-track">
							<div
								class="bar-fill"
								style="width: {pctWidth(diagnosis.play_draw_and_conversion.on_draw.win_rate)}"
							></div>
						</div>
						<span class="split-val mono">
							{formatPct(diagnosis.play_draw_and_conversion.on_draw.win_rate)} ({diagnosis
								.play_draw_and_conversion.on_draw.wins}/{diagnosis.play_draw_and_conversion.on_draw
								.total})
						</span>
					</div>
					<div class="split-row">
						<span class="split-lbl">Game Win %</span>
						<div class="bar-track">
							<div
								class="bar-fill"
								style="width: {pctWidth(diagnosis.play_draw_and_conversion.game_win_rate)}"
							></div>
						</div>
						<span class="split-val mono">
							{formatPct(diagnosis.play_draw_and_conversion.game_win_rate)}
						</span>
					</div>
				</section>

				<section class="drawer-sec">
					<h3 class="sec-title">Decklist &amp; Package Deltas</h3>
					{#if diagnosis.inclusion_deltas.length === 0}
						<p class="muted">No decklist version cohorts meeting the sample threshold yet.</p>
					{:else}
						<div class="delta-list">
							{#each diagnosis.inclusion_deltas as item}
								<div class="pkg-plate" class:package={item.type === 'package'}>
									<div class="pkg-top">
										{#if item.type === 'package'}
											<span class="pkg-tag mono">PACKAGE</span>
										{/if}
										<span class="pkg-label">{item.label}</span>
										<span
											class="pkg-delta mono"
											class:pos={(item.delta_inclusion ?? 0) > 0}
											class:neg={(item.delta_inclusion ?? 0) < 0}
										>
											{formatPct(item.delta_inclusion, true)}
										</span>
									</div>
									<div class="pkg-sub mono">
										With: {item.with_cohort.wins}-{item.with_cohort.total - item.with_cohort.wins} ({formatPct(
											item.with_cohort.win_rate
										)}) · Without: {item.without_cohort.wins}-{item.without_cohort.total -
											item.without_cohort.wins} ({formatPct(item.without_cohort.win_rate)})
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</section>

				<section class="drawer-sec">
					<h3 class="sec-title">Observed Opponent Tech</h3>
					{#if diagnosis.nemesis_deltas.length === 0}
						<p class="muted">Tag opponent key cards during logging to surface nemesis swings.</p>
					{:else}
						<div class="nemesis-wrap">
							{#each diagnosis.nemesis_deltas as nem}
								<span class="nem-chip mono" class:severe={nem.delta_nemesis <= -0.1}>
									{nem.card_name}
									{formatPct(nem.delta_nemesis, true)} · n={nem.seen_cohort.total}
								</span>
							{/each}
						</div>
					{/if}
				</section>

				<section class="drawer-sec">
					<h3 class="sec-title">Match History ({diagnosis.match_history.length})</h3>
					{#if diagnosis.match_history.length === 0}
						<p class="muted">No matches logged for this pairing yet.</p>
					{:else}
						<ul class="history-list">
							{#each diagnosis.match_history as m (m.match_id)}
								<li class="history-item">
									<div class="hist-top">
										<span class="mono hist-score">
											{formatRecord(m.games_won, m.games_lost, m.draws)}
										</span>
										<span class="mono hist-meta">
											{m.on_play_g1 === true ? 'Play' : m.on_play_g1 === false ? 'Draw' : 'Seat?'}
											· {m.event_name || m.event_type}{m.round_number
												? ` · Rd ${m.round_number}`
												: ''}
										</span>
										{#if onDeleteMatch}
											<ConfirmActionButton
												size="xs"
												confirmLabel="Delete?"
												title="Delete match"
												ariaLabel="Delete match"
												onConfirm={() => onDeleteMatch && onDeleteMatch(m.match_id)}
											/>
										{/if}
									</div>
									{#if m.observed_opponent_cards.length > 0}
										<div class="hist-tags mono">
											Seen: {m.observed_opponent_cards.map((c) => c.name).join(', ')}
										</div>
									{/if}
									{#if m.notes}
										<p class="hist-notes">{m.notes}</p>
									{/if}
								</li>
							{/each}
						</ul>
					{/if}
				</section>
			{/if}
		</div>
	</aside>
{/if}

<style>
	.drawer-backdrop {
		position: fixed;
		inset: 0;
		background: var(--color-backdrop);
		z-index: 1090;
	}
	.drawer {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		width: 480px;
		max-width: 100vw;
		background: var(--color-bg-elevated);
		border-left: 1px solid var(--color-border);
		box-shadow: var(--shadow-lg);
		z-index: 1100;
		display: flex;
		flex-direction: column;
	}
	.drawer-header {
		padding: 0.9rem 1rem;
		border-bottom: 1px solid var(--color-border);
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.drawer-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 700;
	}
	.drawer-sub {
		font-size: 0.74rem;
		color: var(--color-text-muted);
		margin-top: 0.15rem;
	}
	.drawer-actions {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.drawer-body {
		padding: 1rem;
		overflow-y: auto;
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}
	.summary-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.sum-box {
		padding: 0.55rem 0.65rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
		border-radius: var(--radius-sm);
	}
	.sum-lbl {
		display: block;
		font-size: 0.68rem;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}
	.sum-val {
		font-size: 0.9rem;
		font-weight: 600;
	}
	.sum-val.pos,
	.pkg-delta.pos {
		color: var(--color-success);
	}
	.sum-val.neg,
	.pkg-delta.neg {
		color: var(--color-error);
	}
	.sec-title {
		margin: 0 0 0.5rem;
		font-size: 0.8rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-secondary);
	}
	.split-row {
		display: grid;
		grid-template-columns: 96px 1fr 112px;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.4rem;
		font-size: 0.78rem;
	}
	.bar-track {
		height: 6px;
		background: var(--color-bg-secondary);
		border-radius: var(--radius-xs);
		overflow: hidden;
	}
	.bar-fill {
		height: 100%;
		background: var(--color-primary);
	}
	.split-val {
		text-align: right;
		font-size: 0.74rem;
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
	.pkg-top {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-wrap: wrap;
	}
	.pkg-tag {
		font-size: 0.64rem;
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
	.pkg-sub {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		margin-top: 0.25rem;
	}
	.nemesis-wrap {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.nem-chip {
		padding: 0.2rem 0.5rem;
		border-radius: var(--radius-xs);
		font-size: 0.74rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
	}
	.nem-chip.severe {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
		color: var(--color-error);
	}
	.history-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}
	.history-item {
		padding: 0.55rem 0.65rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
	}
	.hist-top {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.hist-score {
		font-weight: 700;
		font-size: 0.84rem;
	}
	.hist-meta {
		font-size: 0.74rem;
		color: var(--color-text-muted);
		flex: 1;
	}
	.hist-tags {
		font-size: 0.72rem;
		color: var(--color-text-secondary);
		margin-top: 0.25rem;
	}
	.hist-notes {
		margin: 0.25rem 0 0;
		font-size: 0.8rem;
		color: var(--color-text-primary);
	}
	.muted {
		margin: 0;
		font-size: 0.82rem;
		color: var(--color-text-muted);
	}
	@media (max-width: 768px) {
		.drawer {
			width: 100vw;
			border-left: none;
		}
		.drawer-body {
			padding: 0.85rem;
			padding-bottom: calc(1rem + env(safe-area-inset-bottom));
		}
		.summary-grid {
			grid-template-columns: 1fr 1.3fr 1fr;
			gap: 0.4rem;
		}
		.sum-box {
			padding: 0.45rem 0.5rem;
		}
		.sum-val {
			font-size: 0.78rem;
		}
		.split-row {
			grid-template-columns: 78px 1fr 98px;
			gap: 0.4rem;
			font-size: 0.74rem;
		}
		.drawer-actions :global(.btn-pri) {
			height: 36px;
		}
	}
</style>
