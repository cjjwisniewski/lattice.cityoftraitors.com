<script lang="ts">
	import type { MajorEventRecord, MatchRecord, PilotDecklist } from '$lib/types/lattice';

	export interface CreateTournamentPayload {
		formMode: 'active' | 'completed';
		name: string;
		eventType: MatchRecord['event_type'];
		majorEventId: string;
		pilotArchetypeSlug: string;
		pilotDecklistId: string;
		location: string;
		eventDate: string;
		notes: string;
	}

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
		if (!pilotArchetypeSlug) {
			pilotDecklistId = '';
			return;
		}
		const stillValid = decklists.some(
			(d) => d.decklist_id === pilotDecklistId && d.archetype_slug === pilotArchetypeSlug
		);
		if (!stillValid) {
			const matchDl =
				decklists.find((d) => d.archetype_slug === pilotArchetypeSlug && d.is_active) ??
				decklists.find((d) => d.archetype_slug === pilotArchetypeSlug) ??
				null;
			pilotDecklistId = matchDl?.decklist_id ?? '';
		}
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
				<span class="lbl">Major Event (Crew Tag, optional)</span>
				<select class="inp" bind:value={majorEventId} on:change={handleCreateMajorEventChange}>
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
			<span class="lbl">Event Name</span>
			<input
				type="text"
				class="inp"
				bind:value={name}
				placeholder="e.g. LobsterCon 2026 or FNM Premodern"
				required
			/>
		</label>

		<div class="row-2">
			<label class="field">
				<span class="lbl">Event Type</span>
				<select class="inp" bind:value={eventType}>
					<option value="paper_local">Paper Local</option>
					<option value="paper_major">Paper Major</option>
					<option value="league">MTGO League</option>
					<option value="challenge">MTGO Challenge</option>
					<option value="testing">Testing</option>
				</select>
			</label>

			<label class="field">
				<span class="lbl">Date</span>
				<input type="date" class="inp mono" bind:value={eventDate} required />
			</label>
		</div>

		<label class="field">
			<span class="lbl">Deck / Archetype</span>
			<select class="inp" bind:value={pilotArchetypeSlug} on:change={handleCreateArchetypeChange}>
				<option value="">Unspecified</option>
				{#each archetypeOptions as arch (arch.slug)}
					<option value={arch.slug}>{arch.label}</option>
				{/each}
			</select>
		</label>

		<label class="field">
			<span class="lbl">75-Card Build (optional)</span>
			<select class="inp" bind:value={pilotDecklistId} on:change={handleCreateDecklistChange}>
				<option value="">Any / Archetype Only</option>
				{#each createDecklistOptions as dl (dl.decklist_id)}
					<option value={dl.decklist_id}>
						{dl.version_label}{dl.is_active ? ' (Active)' : ''}
					</option>
				{/each}
			</select>
		</label>

		<label class="field">
			<span class="lbl">Location / Venue (optional)</span>
			<input type="text" class="inp" bind:value={location} placeholder="e.g. Boston, MA or MTGO" />
		</label>

		<label class="field">
			<span class="lbl">Notes (optional)</span>
			<textarea
				class="txt"
				rows="2"
				bind:value={notes}
				placeholder="Decklist goals, finish, metagame read..."
			></textarea>
		</label>

		<button type="submit" class="btn-pri full" disabled={creating || !name.trim()}>
			{#if creating}
				Saving…
			{:else if formMode === 'active'}
				Start Live Session (Auto-attaches Rounds)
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
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}
	.lbl {
		font-size: 0.74rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		min-width: 0;
		overflow-wrap: break-word;
	}
	.inp,
	.txt {
		width: 100%;
		min-width: 0;
		max-width: 100%;
		box-sizing: border-box;
		padding: 0.45rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.85rem;
	}
	.inp {
		height: 36px;
	}
	.btn-pri {
		border-radius: var(--radius-sm);
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		cursor: pointer;
		height: 36px;
		padding: 0 0.85rem;
		font-size: 0.84rem;
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-pri.full {
		width: 100%;
	}
	@media (max-width: 960px) {
		.create-card:not(.mobile-visible) {
			display: none;
		}
		.row-2 {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 640px) {
		.inp,
		.txt {
			font-size: 16px;
		}
	}
</style>
