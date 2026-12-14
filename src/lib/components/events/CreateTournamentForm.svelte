<script lang="ts">
	import type { MajorEventRecord, MatchRecord, PilotDecklist } from '$lib/types/lattice';
	import {
		EVENT_TYPE_OPTIONS,
		resolveDecklistForArchetype,
		type CreateTournamentPayload
	} from '$lib/utils/tournaments';

	export let majorEvents: MajorEventRecord[];
	export let decklists: PilotDecklist[];
	export let archetypeOptions: Array<{ slug: string; label: string }>;
	export let pilotArchetypeSlug = '';
	export let pilotDecklistId = '';
	export let majorEventId = '';
	export let deckTouched = false;
	export let creating = false;
	export let mobileVisible = false;
	export let onSubmit: (payload: CreateTournamentPayload) => void | Promise<void>;

	let formMode: 'active' | 'completed' = 'active';
	let name = '';
	let eventType: MatchRecord['event_type'] = 'paper_local';
	let location = '';
	let eventDate = new Date().toISOString().slice(0, 10);
	let notes = '';

	$: createDecklistOptions = pilotArchetypeSlug
		? decklists.filter((d) => d.archetype_slug === pilotArchetypeSlug)
		: decklists;

	export function resetFields() {
		name = '';
		location = '';
		notes = '';
		majorEventId = '';
		deckTouched = false;
	}

	function handleCreateArchetypeChange() {
		deckTouched = true;
		pilotDecklistId = resolveDecklistForArchetype(pilotArchetypeSlug, pilotDecklistId, decklists);
	}

	function handleCreateDecklistChange() {
		deckTouched = true;
		if (!pilotDecklistId) return;
		const dl = decklists.find((d) => d.decklist_id === pilotDecklistId);
		if (dl) {
			pilotArchetypeSlug = dl.archetype_slug;
		}
	}

	function handleCreateMajorEventChange() {
		if (!majorEventId) return;
		const me = majorEvents.find((m) => m.major_event_id === majorEventId);
		if (!me) return;
		if (!name.trim()) name = me.name;
		if (me.event_date) eventDate = me.event_date;
		if (!location.trim() && me.location) location = me.location;
		eventType = 'paper_major';
	}

	function handleSubmit() {
		if (!name.trim() || creating) return;
		onSubmit({
			formMode,
			name: name.trim(),
			eventType,
			majorEventId,
			pilotArchetypeSlug,
			pilotDecklistId,
			location: location.trim(),
			eventDate,
			notes: notes.trim()
		});
	}
</script>

<section class="surface-card create-card" class:mobile-visible={mobileVisible}>
	<div class="mode-switch" role="group" aria-label="Event mode">
		<button
			type="button"
			class="mode-btn"
			class:active={formMode === 'active'}
			aria-pressed={formMode === 'active'}
			on:click={() => (formMode = 'active')}
		>
			Start Live Tournament
		</button>
		<button
			type="button"
			class="mode-btn"
			class:active={formMode === 'completed'}
			aria-pressed={formMode === 'completed'}
			on:click={() => (formMode = 'completed')}
		>
			Record Historical Event
		</button>
	</div>

	<form class="create-form" on:submit|preventDefault={handleSubmit}>
		{#if majorEvents.length > 0}
			<label class="field">
				<span class="field-label">Major Event (Crew Tag, optional)</span>
				<select class="select" bind:value={majorEventId} on:change={handleCreateMajorEventChange}>
					<option value="">Personal event only</option>
					{#each majorEvents as me (me.major_event_id)}
						<option value={me.major_event_id}>
							{me.name}{me.event_date ? ` (${me.event_date})` : ''}
						</option>
					{/each}
				</select>
			</label>
		{/if}

		<label class="field">
			<span class="field-label">Event Name</span>
			<input
				type="text"
				class="input"
				bind:value={name}
				placeholder="e.g. LobsterCon 2026 or FNM Premodern"
				required
			/>
		</label>

		<div class="row-2">
			<label class="field">
				<span class="field-label">Event Type</span>
				<select class="select" bind:value={eventType}>
					{#each EVENT_TYPE_OPTIONS as opt (opt.value)}
						<option value={opt.value}>{opt.label}</option>
					{/each}
				</select>
			</label>

			<label class="field">
				<span class="field-label">Date</span>
				<input type="date" class="input mono" bind:value={eventDate} required />
			</label>
		</div>

		<label class="field">
			<span class="field-label">Deck / Archetype</span>
			<select
				class="select"
				bind:value={pilotArchetypeSlug}
				on:change={handleCreateArchetypeChange}
			>
				<option value="">Unspecified</option>
				{#each archetypeOptions as arch (arch.slug)}
					<option value={arch.slug}>{arch.label}</option>
				{/each}
			</select>
		</label>

		<label class="field">
			<span class="field-label">75-Card Build (optional)</span>
			<select class="select" bind:value={pilotDecklistId} on:change={handleCreateDecklistChange}>
				<option value="">Any / Archetype Only</option>
				{#each createDecklistOptions as dl (dl.decklist_id)}
					<option value={dl.decklist_id}>
						{dl.version_label}{dl.is_active ? ' (Active)' : ''}
					</option>
				{/each}
			</select>
		</label>

		<label class="field">
			<span class="field-label">Location / Venue (optional)</span>
			<input
				type="text"
				class="input"
				bind:value={location}
				placeholder="e.g. Boston, MA or MTGO"
			/>
		</label>

		<label class="field">
			<span class="field-label">Notes (optional)</span>
			<textarea
				class="textarea"
				rows="2"
				bind:value={notes}
				placeholder="Decklist goals, finish, metagame read…"
			></textarea>
		</label>

		<button type="submit" class="btn-pri full" disabled={creating || !name.trim()}>
			{#if creating}
				Saving…
			{:else if formMode === 'active'}
				Start Live Tournament
			{:else}
				Save Historical Event
			{/if}
		</button>
	</form>
</section>

<style>
	.create-card {
		padding: 1rem;
		min-width: 0;
		width: 100%;
		box-sizing: border-box;
	}
	.mode-switch {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.25rem;
		padding: 3px;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		margin-bottom: 0.85rem;
	}
	.mode-btn {
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.78rem;
		font-weight: 600;
		padding: 0.4rem 0.5rem;
		border-radius: var(--radius-xs);
		cursor: pointer;
	}
	.mode-btn.active {
		background: var(--color-bg-elevated);
		color: var(--color-primary);
		box-shadow: var(--shadow-sm);
	}
	.create-form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.row-2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: end;
		gap: 0.6rem;
	}
	@media (max-width: 960px) {
		.create-card:not(.mobile-visible) {
			display: none;
		}
		.row-2 {
			grid-template-columns: 1fr;
		}
	}
</style>
