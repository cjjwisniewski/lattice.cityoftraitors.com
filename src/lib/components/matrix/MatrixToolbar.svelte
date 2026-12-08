<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import type {
		MacroArchetype,
		MajorEventRecord,
		TournamentRecord,
		ViewMode
	} from '$lib/types/lattice';

	export let viewMode: ViewMode = 'personal';
	export let macroFilter: 'all' | MacroArchetype = 'all';
	export let windowFilter: 'all_time' | 'last_30' | 'last_2_months' = 'all_time';
	export let tournamentFilter = '';
	export let majorEventFilter = '';
	export let tournaments: TournamentRecord[] = [];
	export let majorEvents: MajorEventRecord[] = [];
	export let smoothed = false;
	export let onExportMarkdown: () => void;
	export let exported = false;

	const modes: Array<{ id: ViewMode; label: string }> = [
		{ id: 'personal', label: 'My Data' },
		{ id: 'community', label: 'Community' },
		{ id: 'delta', label: 'Delta Δ' }
	];

	const macros: Array<{ id: 'all' | MacroArchetype; label: string }> = [
		{ id: 'all', label: 'All' },
		{ id: 'aggro', label: 'Aggro' },
		{ id: 'control', label: 'Control' },
		{ id: 'combo', label: 'Combo' }
	];

	$: eventFilterValue = majorEventFilter
		? `major:${majorEventFilter}`
		: tournamentFilter
			? `trn:${tournamentFilter}`
			: '';

	function handleEventSelectChange(e: Event) {
		const raw = (e.currentTarget as HTMLSelectElement).value;
		if (raw.startsWith('major:')) {
			majorEventFilter = raw.slice(6);
			tournamentFilter = '';
			if (viewMode === 'personal') {
				viewMode = 'community';
			}
		} else if (raw.startsWith('trn:')) {
			tournamentFilter = raw.slice(4);
			majorEventFilter = '';
		} else {
			tournamentFilter = '';
			majorEventFilter = '';
		}
	}
</script>

<div class="workspace-toolbar" role="toolbar" aria-label="Matrix controls">
	<div class="segmented" role="group" aria-label="View mode">
		{#each modes as m}
			<button
				type="button"
				class="seg-btn"
				class:active={viewMode === m.id}
				aria-pressed={viewMode === m.id}
				on:click={() => (viewMode = m.id)}
			>
				{m.label}
			</button>
		{/each}
	</div>

	<div class="segmented" role="group" aria-label="Opponent macro filter">
		{#each macros as mc}
			<button
				type="button"
				class="seg-btn"
				class:active={macroFilter === mc.id}
				aria-pressed={macroFilter === mc.id}
				on:click={() => (macroFilter = mc.id)}
			>
				{mc.label}
			</button>
		{/each}
	</div>

	<div class="toolbar-right">
		{#if tournaments.length > 0 || majorEvents.length > 0}
			<select
				class="tb-select tb-event"
				value={eventFilterValue}
				on:change={handleEventSelectChange}
				aria-label="Event or Major Event filter"
			>
				<option value="">All Events</option>
				{#if majorEvents.length > 0}
					<optgroup label="Major Events (Crew)">
						{#each majorEvents as me (me.major_event_id)}
							<option value={`major:${me.major_event_id}`}>Crew · {me.name}</option>
						{/each}
					</optgroup>
				{/if}
				{#if tournaments.length > 0}
					<optgroup label="My Events">
						{#each tournaments as trn (trn.tournament_id)}
							<option value={`trn:${trn.tournament_id}`}>
								{trn.status === 'active' ? '[Live] ' : ''}{trn.name}
							</option>
						{/each}
					</optgroup>
				{/if}
			</select>
		{/if}

		<select class="tb-select tb-window" bind:value={windowFilter} aria-label="Sample window filter">
			<option value="all_time">All Time</option>
			<option value="last_30">Last 30 Matches</option>
			<option value="last_2_months">Last 2 Months</option>
		</select>

		<button
			type="button"
			class="tb-btn mono"
			class:active={smoothed}
			aria-pressed={smoothed}
			on:click={() => (smoothed = !smoothed)}
		>
			Smooth (k=4)
		</button>

		<button type="button" class="tb-btn" on:click={onExportMarkdown}>
			<Icon name={exported ? 'check' : 'copy'} />
			<span>{exported ? 'Copied' : 'Export MD'}</span>
		</button>
	</div>
</div>

<style>
	.workspace-toolbar {
		position: relative;
		z-index: 120;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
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
	.toolbar-right {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.tb-select,
	.tb-btn {
		height: 34px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-secondary);
		font-size: 0.8rem;
		font-weight: 500;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		cursor: pointer;
	}
	.tb-btn:hover,
	.tb-select:hover {
		border-color: var(--color-border-hover);
		color: var(--color-text-primary);
	}
	.tb-btn.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary-border);
		color: var(--color-primary);
		font-weight: 600;
	}
	.tb-event {
		max-width: 195px;
		text-overflow: ellipsis;
	}
	@media (max-width: 768px) {
		.workspace-toolbar {
			gap: 0.5rem;
		}
		.segmented {
			width: 100%;
			height: 38px;
		}
		.seg-btn {
			flex: 1;
			padding: 0 0.4rem;
		}
		.toolbar-right {
			display: grid;
			grid-template-columns: 1fr 1fr;
			width: 100%;
			gap: 0.45rem;
		}
		.tb-event,
		.tb-window {
			grid-column: 1 / -1;
			max-width: none;
			width: 100%;
		}
		.tb-select,
		.tb-btn {
			height: 38px;
			width: 100%;
			justify-content: center;
		}
		.tb-select {
			font-size: 16px;
		}
	}
</style>
