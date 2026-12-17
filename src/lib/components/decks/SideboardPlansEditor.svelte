<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import ConfirmActionButton from '$lib/components/ui/ConfirmActionButton.svelte';
	import type { MetagameEntry, PilotDecklist, SideboardPlanEntry } from '$lib/types/lattice';
	import {
		normalizePlanEntry,
		planBalanceDelta,
		upsertSideboardPlan
	} from '$lib/utils/sideboardPlans';

	export let decklist: PilotDecklist;
	export let metagameEntries: MetagameEntry[] = [];
	export let readOnly = false;
	export let onSavePlans: (plans: Record<string, SideboardPlanEntry>) => Promise<void> | void;

	let selectedOpponent = '';
	let editIn: Record<string, number> = {};
	let editOut: Record<string, number> = {};
	let editNotes = '';
	let saving = false;
	let loadedKey = '';

	$: mainCards = Object.entries(decklist.maindeck || {}).sort(([a], [b]) => a.localeCompare(b));
	$: sideCards = Object.entries(decklist.sideboard || {}).sort(([a], [b]) => a.localeCompare(b));
	$: configuredSlugs = Object.keys(decklist.sideboard_plans || {}).sort();
	$: opponentNameMap = new Map(metagameEntries.map((e) => [e.archetype_slug, e.canonical_name]));
	$: availableOpponents = (() => {
		const seen = new Set<string>();
		const opts: Array<{ slug: string; name: string; hasPlan: boolean }> = [];
		for (const slug of configuredSlugs) {
			seen.add(slug);
			opts.push({
				slug,
				name: opponentNameMap.get(slug) || slug,
				hasPlan: true
			});
		}
		for (const entry of metagameEntries) {
			if (!seen.has(entry.archetype_slug)) {
				seen.add(entry.archetype_slug);
				opts.push({
					slug: entry.archetype_slug,
					name: entry.canonical_name,
					hasPlan: false
				});
			}
		}
		return opts;
	})();

	$: if (!selectedOpponent && availableOpponents.length > 0) {
		selectedOpponent = availableOpponents[0].slug;
	}

	$: {
		const key = `${decklist.decklist_id}:${selectedOpponent}`;
		if (selectedOpponent && key !== loadedKey) {
			loadedKey = key;
			const existing = normalizePlanEntry(decklist.sideboard_plans?.[selectedOpponent]);
			editIn = { ...existing.in };
			editOut = { ...existing.out };
			editNotes = existing.notes;
		}
	}

	$: balance = planBalanceDelta({ in: editIn, out: editOut });

	function adjustCard(side: 'in' | 'out', card: string, delta: number, maxQty: number) {
		const map = side === 'in' ? { ...editIn } : { ...editOut };
		const nextVal = Math.max(0, Math.min(maxQty, (map[card] || 0) + delta));
		if (nextVal <= 0) {
			delete map[card];
		} else {
			map[card] = nextVal;
		}
		if (side === 'in') editIn = map;
		else editOut = map;
	}

	async function handleSave() {
		if (!selectedOpponent || readOnly || saving) return;
		saving = true;
		try {
			const nextPlans = upsertSideboardPlan(decklist.sideboard_plans || {}, selectedOpponent, {
				in: editIn,
				out: editOut,
				notes: editNotes
			});
			await onSavePlans(nextPlans);
			loadedKey = '';
		} finally {
			saving = false;
		}
	}

	async function handleDeletePlan(slug: string) {
		if (readOnly || saving) return;
		saving = true;
		try {
			const nextPlans = upsertSideboardPlan(decklist.sideboard_plans || {}, slug, {
				in: {},
				out: {},
				notes: ''
			});
			await onSavePlans(nextPlans);
			if (selectedOpponent === slug) {
				editIn = {};
				editOut = {};
				editNotes = '';
			}
			loadedKey = '';
		} finally {
			saving = false;
		}
	}
</script>

<div class="sb-editor">
	<div class="sb-top-bar">
		<label class="field opp-picker">
			<span class="field-label">Opponent Matchup</span>
			<select class="select" bind:value={selectedOpponent}>
				{#each availableOpponents as opt (opt.slug)}
					<option value={opt.slug}>
						{opt.hasPlan ? '● ' : ''}{opt.name}
					</option>
				{/each}
			</select>
		</label>

		<div class="balance-pill mono" class:balanced={balance.balanced} class:warn={!balance.balanced}>
			+{balance.inTotal} In / −{balance.outTotal} Out
			{#if !balance.balanced}
				<span>(Unbalanced)</span>
			{/if}
		</div>
	</div>

	{#if configuredSlugs.length > 0}
		<div class="saved-strip">
			<span class="saved-lbl">Saved plans:</span>
			<div class="saved-chips">
				{#each configuredSlugs as slug (slug)}
					<button
						type="button"
						class="plan-chip"
						class:active={selectedOpponent === slug}
						on:click={() => (selectedOpponent = slug)}
					>
						{opponentNameMap.get(slug) || slug}
					</button>
				{/each}
			</div>
		</div>
	{/if}

	{#if selectedOpponent}
		<div class="sb-grid">
			<div class="sb-pane">
				<h4 class="pane-hdr in">Bring In (from Sideboard)</h4>
				{#if sideCards.length === 0}
					<p class="muted">No sideboard cards on this list.</p>
				{:else}
					<ul class="step-list">
						{#each sideCards as [card, maxQty] (card)}
							{@const cur = editIn[card] || 0}
							<li class:selected={cur > 0}>
								<span class="card-name">
									{card} <span class="max mono">({maxQty})</span>
								</span>
								<div class="stepper">
									<button
										type="button"
										class="step-btn"
										disabled={readOnly || cur <= 0}
										aria-label="Remove {card} from bring in"
										on:click={() => adjustCard('in', card, -1, maxQty)}
									>
										−
									</button>
									<span class="step-val mono">{cur}</span>
									<button
										type="button"
										class="step-btn"
										disabled={readOnly || cur >= maxQty}
										aria-label="Add {card} to bring in"
										on:click={() => adjustCard('in', card, 1, maxQty)}
									>
										+
									</button>
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div class="sb-pane">
				<h4 class="pane-hdr out">Cut (from Mainboard)</h4>
				{#if mainCards.length === 0}
					<p class="muted">No mainboard cards on this list.</p>
				{:else}
					<ul class="step-list">
						{#each mainCards as [card, maxQty] (card)}
							{@const cur = editOut[card] || 0}
							<li class:selected={cur > 0}>
								<span class="card-name">
									{card} <span class="max mono">({maxQty})</span>
								</span>
								<div class="stepper">
									<button
										type="button"
										class="step-btn"
										disabled={readOnly || cur <= 0}
										aria-label="Remove {card} from cut"
										on:click={() => adjustCard('out', card, -1, maxQty)}
									>
										−
									</button>
									<span class="step-val mono">{cur}</span>
									<button
										type="button"
										class="step-btn"
										disabled={readOnly || cur >= maxQty}
										aria-label="Add {card} to cut"
										on:click={() => adjustCard('out', card, 1, maxQty)}
									>
										+
									</button>
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>

		<label class="field">
			<span class="field-label">Matchup Plan Notes (play vs draw adjustments)</span>
			<textarea
				class="textarea"
				rows="2"
				bind:value={editNotes}
				disabled={readOnly}
				placeholder="e.g., On the draw trim 1 Standstill instead of 1 Swords to Plowshares."
			></textarea>
		</label>

		{#if !readOnly}
			<div class="sb-actions">
				{#if decklist.sideboard_plans?.[selectedOpponent]}
					<ConfirmActionButton
						size="btn-sm"
						label="Clear Plan"
						confirmLabel="Clear?"
						resetKey={selectedOpponent}
						onConfirm={() => handleDeletePlan(selectedOpponent)}
					/>
				{/if}
				<button type="button" class="btn-pri btn-sm" disabled={saving} on:click={handleSave}>
					<Icon name="floppy-disk" />
					<span>{saving ? 'Saving…' : 'Save Sideboard Plan'}</span>
				</button>
			</div>
		{/if}
	{/if}
</div>

<style>
	.sb-editor {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}
	.sb-top-bar {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.opp-picker {
		min-width: 220px;
		flex: 1;
	}
	.balance-pill {
		padding: 0.35rem 0.65rem;
		border-radius: var(--radius-sm);
		font-size: 0.78rem;
		font-weight: 600;
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.balance-pill.balanced {
		border-color: var(--color-primary-border);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
	}
	.balance-pill.warn {
		border-color: var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
	}
	.saved-strip {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.saved-lbl {
		font-size: 0.76rem;
		color: var(--color-text-muted);
		font-weight: 600;
	}
	.saved-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}
	.plan-chip {
		padding: 0.2rem 0.55rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
	}
	.plan-chip.active {
		border-color: var(--color-primary);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
	}
	.sb-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}
	.sb-pane {
		padding: 0.7rem 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}
	.pane-hdr {
		margin: 0;
		font-size: 0.76rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.pane-hdr.in {
		color: var(--color-success);
	}
	.pane-hdr.out {
		color: var(--color-error);
	}
	.step-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		max-height: 320px;
		overflow-y: auto;
	}
	.step-list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.24rem 0.35rem;
		border-radius: var(--radius-xs);
		font-size: 0.8rem;
	}
	.step-list li.selected {
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border-light);
	}
	.card-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.max {
		color: var(--color-text-muted);
		font-size: 0.72rem;
	}
	.stepper {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		flex-shrink: 0;
	}
	.step-btn {
		width: 24px;
		height: 24px;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-primary);
		font-weight: 700;
		cursor: pointer;
	}
	.step-btn:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}
	.step-val {
		min-width: 1.2rem;
		text-align: center;
		font-size: 0.78rem;
		font-weight: 600;
	}
	.sb-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.muted {
		margin: 0;
		font-size: 0.82rem;
		color: var(--color-text-muted);
	}
	@media (max-width: 760px) {
		.sb-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
