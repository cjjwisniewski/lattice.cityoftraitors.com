<script lang="ts">
	import { formatLabel } from '$lib/stores/app';
	import type { FormatId, MajorEventRecord } from '$lib/types/lattice';

	export let currentFormat: FormatId;
	export let majorEvents: MajorEventRecord[];
	export let meName = '';
	export let meDate = new Date().toISOString().slice(0, 10);
	export let meLocation = '';
	export let meNotes = '';
	export let savingMajorEvent = false;
	export let deletingMajorId: string | null = null;
	export let onCreate: () => void | Promise<void>;
	export let onDelete: (me: MajorEventRecord) => void | Promise<void>;
</script>

<div class="tab-panel">
	<section class="surface-card panel-box">
		<div class="panel-header">
			<div>
				<h2>Canonical Major Events ({formatLabel(currentFormat)})</h2>
				<p class="muted">
					Define shared tournament tags so crew members can link personal runs into one Combined
					Room Lattice.
				</p>
			</div>
		</div>

		<form class="me-form" on:submit|preventDefault={onCreate}>
			<div class="me-row">
				<label class="field-group">
					<span class="ctrl-label">Event Name</span>
					<input
						type="text"
						class="me-inp"
						bind:value={meName}
						placeholder="e.g. LobsterCon 2027"
						required
					/>
				</label>
				<label class="field-group">
					<span class="ctrl-label">Date</span>
					<input type="date" class="me-inp mono" bind:value={meDate} />
				</label>
				<label class="field-group">
					<span class="ctrl-label">Location</span>
					<input type="text" class="me-inp" bind:value={meLocation} placeholder="e.g. Boston, MA" />
				</label>
			</div>
			<label class="field-group">
				<span class="ctrl-label">Notes (optional)</span>
				<input
					type="text"
					class="me-inp"
					bind:value={meNotes}
					placeholder="Format notes, venue, or round cap"
				/>
			</label>
			<div>
				<button type="submit" class="btn-pri" disabled={savingMajorEvent || !meName.trim()}>
					<i class="fa-solid fa-plus" aria-hidden="true"></i>
					{savingMajorEvent ? 'Saving…' : `Create ${formatLabel(currentFormat)} Major Event`}
				</button>
			</div>
		</form>
	</section>

	<section class="surface-card panel-box">
		<h2>Active {formatLabel(currentFormat)} Major Events ({majorEvents.length})</h2>
		{#if majorEvents.length === 0}
			<p class="muted">No Major Events defined for {formatLabel(currentFormat)} yet.</p>
		{:else}
			<div class="table-wrap">
				<table>
					<thead>
						<tr>
							<th>Name</th>
							<th>Tag ID</th>
							<th>Date</th>
							<th>Location</th>
							<th>Notes</th>
							<th>Action</th>
						</tr>
					</thead>
					<tbody>
						{#each majorEvents as me (me.major_event_id)}
							<tr>
								<td class="row-name">{me.name}</td>
								<td class="mono muted-cell">{me.major_event_id}</td>
								<td class="mono muted-cell">{me.event_date || '—'}</td>
								<td class="muted-cell">{me.location || '—'}</td>
								<td class="muted-cell">{me.notes || '—'}</td>
								<td>
									<button
										type="button"
										class="btn-sec sm"
										disabled={deletingMajorId === me.major_event_id}
										on:click={() => onDelete(me)}
										title="Delete tag (keeps pilot events and matches intact)"
									>
										{deletingMajorId === me.major_event_id ? 'Removing…' : 'Delete'}
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}
	.panel-box {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.9rem;
		flex-wrap: wrap;
	}
	.panel-box h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.me-form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.me-row {
		display: grid;
		grid-template-columns: minmax(220px, 1.4fr) 160px minmax(160px, 1fr);
		gap: 0.65rem;
	}
	.field-group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.ctrl-label {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.me-inp {
		height: 36px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.85rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
	}
	th {
		text-align: left;
		padding: 0.55rem 0.6rem;
		color: var(--color-text-muted);
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid var(--color-border);
	}
	td {
		padding: 0.6rem;
		border-bottom: 1px solid var(--color-border-light);
		vertical-align: middle;
	}
	.row-name {
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.muted-cell {
		color: var(--color-text-secondary);
		font-size: 0.78rem;
	}
	.btn-pri,
	.btn-sec {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-sec.sm {
		height: 30px;
		padding: 0 0.65rem;
		font-size: 0.78rem;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-pri:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	@media (max-width: 768px) {
		.me-row {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 640px) {
		.me-inp {
			font-size: 16px;
		}
	}
</style>
