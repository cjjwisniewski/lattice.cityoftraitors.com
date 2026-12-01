<script lang="ts">
	import { fetchAdminArchetypes, mapAdminAlias, triggerAdminMetaSync } from '$lib/api';
	import { formatStore, pushToast } from '$lib/stores/app';
	import { isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type { CanonicalArchetype, UnmappedArchetype } from '$lib/types/lattice';

	let archetypes: CanonicalArchetype[] = [];
	let unmapped: UnmappedArchetype[] = [];
	let selectedTargets: Record<string, string> = {};
	let syncing = false;

	async function loadAdmin() {
		if (!$isAuthenticatedStore || !$userStore?.is_admin) return;
		try {
			const res = await fetchAdminArchetypes($formatStore);
			archetypes = res.archetypes || [];
			unmapped = res.unmapped || [];
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Admin load failed', 'error');
		}
	}

	$: if ($isAuthenticatedStore && $userStore?.is_admin && $formatStore) {
		loadAdmin();
	}

	async function handleMap(item: UnmappedArchetype) {
		const target = selectedTargets[item.row_key];
		if (!target) return;
		try {
			await mapAdminAlias({
				action: 'map_alias',
				format_id: item.format_id,
				target_slug: target,
				alias: item.raw_name,
				mtgtop8_id: item.mtgtop8_id >= 0 ? item.mtgtop8_id : undefined,
				unmapped_row_key: item.row_key
			});
			pushToast(`Mapped ${item.raw_name} -> ${target}`, 'success');
			await loadAdmin();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Mapping failed', 'error');
		}
	}

	async function handleSyncNow() {
		syncing = true;
		try {
			await triggerAdminMetaSync([$formatStore]);
			pushToast(`MTGTop8 sync complete for ${$formatStore.toUpperCase()}`, 'success');
			await loadAdmin();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Sync failed', 'error');
		} finally {
			syncing = false;
		}
	}
</script>

<div class="page-focused">
	<header class="page-header">
		<div>
			<h1>Admin ({$formatStore.toUpperCase()})</h1>
			<p class="page-sub">Unmapped MTGTop8 archetypes (&ge;1.5% meta share) &amp; ingestion triggers</p>
		</div>
		{#if $userStore?.is_admin}
			<button type="button" class="btn-pri" disabled={syncing} on:click={handleSyncNow}>
				{syncing ? 'Syncing MTGTop8…' : 'Run Meta Sync'}
			</button>
		{/if}
	</header>

	{#if !$userStore?.is_admin}
		<div class="surface-card card">Admin access required.</div>
	{:else}
		<section class="surface-card card">
			<h2>Unmapped Archetypes ({unmapped.length})</h2>
			{#if unmapped.length === 0}
				<p class="muted">All archetypes above 1.5% meta share are canonically mapped.</p>
			{:else}
				<table class="adm-table">
					<thead>
						<tr>
							<th>Scraped Name</th>
							<th>Canonical Mapping</th>
							<th>Action</th>
						</tr>
					</thead>
					<tbody>
						{#each unmapped as item (item.row_key)}
							<tr>
								<td>
									<div class="raw-name">{item.raw_name}</div>
									<div class="mono meta-sub">{item.meta_share_pct.toFixed(1)}% · {item.macro_archetype}</div>
								</td>
								<td>
									<select class="sel" bind:value={selectedTargets[item.row_key]}>
										<option value="">Select archetype…</option>
										{#each archetypes as a (a.slug)}
											<option value={a.slug}>{a.canonical_name}</option>
										{/each}
									</select>
								</td>
								<td>
									<button
										type="button"
										class="btn-sec"
										disabled={!selectedTargets[item.row_key]}
										on:click={() => handleMap(item)}
									>
										Save
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</section>
	{/if}
</div>

<style>
	.page-focused {
		max-width: 920px;
		margin: 0 auto;
		padding: 1.25rem 1rem 0;
	}
	.page-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin-bottom: 0.85rem;
	}
	h1 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
	}
	.page-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.card {
		padding: 1rem;
	}
	.card h2 {
		margin: 0 0 0.75rem;
		font-size: 1rem;
	}
	.adm-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
	}
	th,
	td {
		padding: 0.55rem;
		border-bottom: 1px solid var(--color-border-light);
		text-align: left;
	}
	th {
		font-size: 0.72rem;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}
	.raw-name {
		font-weight: 600;
	}
	.meta-sub {
		font-size: 0.74rem;
		color: var(--color-text-muted);
	}
	.sel {
		height: 34px;
		width: 100%;
		padding: 0 0.55rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.btn-pri,
	.btn-sec {
		height: 34px;
		padding: 0 0.8rem;
		border-radius: var(--radius-sm);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.muted {
		margin: 0;
		font-size: 0.84rem;
		color: var(--color-text-muted);
	}
</style>
