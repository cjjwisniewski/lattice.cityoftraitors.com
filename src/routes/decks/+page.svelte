<script lang="ts">
	import { deleteDecklist, fetchDecklists, getLoginUrl, updateDecklist } from '$lib/api';
	import DeckImportModal from '$lib/components/decks/DeckImportModal.svelte';
	import DeckVersionRail from '$lib/components/decks/DeckVersionRail.svelte';
	import PackageDiffPlate from '$lib/components/decks/PackageDiffPlate.svelte';
	import { DEMO_DECKLISTS } from '$lib/data/demoData';
	import { demoModeStore, formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore } from '$lib/stores/auth';
	import type { PilotDecklist } from '$lib/types/lattice';
	import { formatMtgoPlaintext } from '$lib/utils/decklist';
	import { sanitizeMoxfieldUrl } from '$lib/utils/metrics';

	let decklists: PilotDecklist[] = [];
	let selectedId: string | null = null;
	let importOpen = false;
	let resyncMoxfieldUrl = '';
	let resyncArchetypeSlug = '';
	let loading = false;
	let loadSeq = 0;
	let confirmDeleteId: string | null = null;

	function openFreshImport() {
		resyncMoxfieldUrl = '';
		resyncArchetypeSlug = selected?.archetype_slug ?? '';
		importOpen = true;
	}

	function openMoxfieldResync(dl: PilotDecklist) {
		resyncMoxfieldUrl = dl.moxfield_url || '';
		resyncArchetypeSlug = dl.archetype_slug;
		importOpen = true;
	}

	$: inDemo = $demoModeStore && !$isAuthenticatedStore;

	async function loadDecks() {
		const seq = ++loadSeq;
		if (inDemo) {
			const matching = DEMO_DECKLISTS.filter((d) => d.format_id === $formatStore);
			decklists = matching;
			if (decklists.length > 0 && !decklists.some((d) => d.decklist_id === selectedId)) {
				const active = decklists.find((d) => d.is_active) ?? decklists[0];
				selectedId = active.decklist_id;
			} else if (decklists.length === 0) {
				selectedId = null;
			}
			return;
		}
		if (!$isAuthenticatedStore) return;
		loading = true;
		try {
			const res = await fetchDecklists($formatStore);
			if (seq !== loadSeq) return;
			decklists = res.decklists || [];
			if (decklists.length > 0 && !decklists.some((d) => d.decklist_id === selectedId)) {
				const active = decklists.find((d) => d.is_active) ?? decklists[0];
				selectedId = active.decklist_id;
			} else if (decklists.length === 0) {
				selectedId = null;
			}
		} catch (err) {
			if (seq !== loadSeq) return;
			pushToast(err instanceof Error ? err.message : 'Failed to load decklists', 'error');
		} finally {
			if (seq === loadSeq) {
				loading = false;
			}
		}
	}

	$: if (($isAuthenticatedStore || inDemo) && $formatStore) {
		confirmDeleteId = null;
		loadDecks();
	}

	$: selected = decklists.find((d) => d.decklist_id === selectedId) ?? null;
	$: safeMoxfieldHref = selected ? sanitizeMoxfieldUrl(selected.moxfield_url) : null;

	async function handleSetActive(dl: PilotDecklist) {
		try {
			await updateDecklist({ decklist_id: dl.decklist_id, is_active: true });
			pushToast(`${dl.version_label} set as active`, 'success');
			await loadDecks();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to update decklist', 'error');
		}
	}

	async function handleDelete(dl: PilotDecklist) {
		try {
			await deleteDecklist(dl.decklist_id);
			confirmDeleteId = null;
			pushToast(`Deleted ${dl.version_label}`, 'success');
			await loadDecks();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Delete failed', 'error');
		}
	}

	async function handleCopyMtgo(dl: PilotDecklist) {
		const text = formatMtgoPlaintext(dl.maindeck, dl.sideboard);
		try {
			await navigator.clipboard.writeText(text);
			pushToast('Copied MTGO decklist', 'success');
		} catch {
			pushToast('Clipboard unavailable', 'warning');
		}
	}
</script>

<svelte:head>
	<title>Decks | Lattice</title>
</svelte:head>

<div class="page-wide">
	<header class="page-header">
		<h1>Decklists ({formatLabel($formatStore)})</h1>
		<p class="page-sub">Versioned 75-card builds with automatic parent-revision Package Diffs</p>
	</header>

	{#if !$authCheckedStore}
		<div class="surface-card auth-card"><p class="muted">Loading decklists…</p></div>
	{:else if !$isAuthenticatedStore && !inDemo}
		<div class="surface-card auth-card">
			<p>Sign in with Discord to manage versioned decklists.</p>
			<div class="auth-actions">
				<a href={getLoginUrl('/decks')} class="btn-pri">Continue with Discord</a>
			</div>
		</div>
	{:else}
		<div class="decks-layout">
			<DeckVersionRail
				{decklists}
				{selectedId}
				readOnly={inDemo}
				onSelect={(id) => (selectedId = id)}
				onOpenImport={openFreshImport}
			/>

			<section class="workspace surface-card">
				{#if loading && !selected}
					<p class="muted">Loading decklists…</p>
				{:else if selected}
					<div class="ws-head">
						<div>
							<div class="ws-title-row">
								<h2>{selected.version_label}</h2>
								{#if selected.is_active}
									<span class="active-stamp mono">ACTIVE</span>
								{/if}
								{#if safeMoxfieldHref}
									<a
										href={safeMoxfieldHref}
										target="_blank"
										rel="noopener noreferrer"
										class="mox-stamp mono"
									>
										Moxfield ↗
									</a>
								{/if}
							</div>
							<div class="ws-sub mono">
								{selected.archetype_slug} · {selected.created_utc.slice(0, 10)}
							</div>
						</div>

						<div class="ws-actions">
							{#if !inDemo && !selected.is_active}
								<button
									type="button"
									class="btn-sec"
									on:click={() => selected && handleSetActive(selected)}
								>
									Set Active
								</button>
							{/if}
							{#if !inDemo && selected.moxfield_url}
								<button
									type="button"
									class="btn-sec"
									on:click={() => selected && openMoxfieldResync(selected)}
								>
									<i class="fa-solid fa-rotate" aria-hidden="true"></i>
									<span>Re-sync Moxfield</span>
								</button>
							{/if}
							<button
								type="button"
								class="btn-sec"
								on:click={() => selected && handleCopyMtgo(selected)}
							>
								<i class="fa-solid fa-copy" aria-hidden="true"></i>
								<span>Copy MTGO</span>
							</button>
							{#if !inDemo}
								{#if confirmDeleteId === selected.decklist_id}
									<button
										type="button"
										class="btn-danger"
										on:click={() => selected && handleDelete(selected)}
									>
										Confirm Delete
									</button>
									<button type="button" class="btn-sec" on:click={() => (confirmDeleteId = null)}>
										Cancel
									</button>
								{:else}
									<button
										type="button"
										class="btn-danger"
										on:click={() => (confirmDeleteId = selected?.decklist_id ?? null)}
										aria-label="Delete decklist"
									>
										<i class="fa-solid fa-trash" aria-hidden="true"></i>
									</button>
								{/if}
							{/if}
						</div>
					</div>

					{#if selected.package_diff}
						<PackageDiffPlate diff={selected.package_diff} />
					{/if}

					<div class="cards-grid">
						<div>
							<h3 class="col-hdr">
								Mainboard ({Object.values(selected.maindeck).reduce((a, b) => a + b, 0)})
							</h3>
							<ul class="card-list mono">
								{#each Object.entries(selected.maindeck).sort( ([a], [b]) => a.localeCompare(b) ) as [card, qty]}
									<li>
										<span class="qty">{qty}</span>
										<span>{card}</span>
									</li>
								{/each}
							</ul>
						</div>

						<div>
							<h3 class="col-hdr">
								Sideboard ({Object.values(selected.sideboard).reduce((a, b) => a + b, 0)})
							</h3>
							<ul class="card-list mono">
								{#each Object.entries(selected.sideboard).sort( ([a], [b]) => a.localeCompare(b) ) as [card, qty]}
									<li>
										<span class="qty">{qty}</span>
										<span>{card}</span>
									</li>
								{/each}
							</ul>
						</div>
					</div>
				{:else}
					<div class="empty-ws">
						<p class="muted">No decklists saved yet.</p>
						{#if !inDemo}
							<button type="button" class="btn-pri" on:click={() => (importOpen = true)}>
								Import Your First 75
							</button>
						{/if}
					</div>
				{/if}
			</section>
		</div>
	{/if}
</div>

{#if !inDemo}
	<DeckImportModal
		open={importOpen}
		existingLists={decklists}
		initialMoxfieldUrl={resyncMoxfieldUrl}
		initialArchetypeSlug={resyncArchetypeSlug}
		onClose={() => (importOpen = false)}
		onCreated={(dl) => {
			selectedId = dl.decklist_id;
			loadDecks();
		}}
	/>
{/if}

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
	.decks-layout {
		display: grid;
		grid-template-columns: 320px minmax(0, 1fr);
		gap: 0.9rem;
		align-items: start;
	}
	.workspace {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.ws-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.ws-title-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.ws-title-row h2 {
		margin: 0;
		font-size: 1.1rem;
	}
	.ws-sub {
		font-size: 0.76rem;
		color: var(--color-text-muted);
		margin-top: 0.15rem;
	}
	.active-stamp {
		font-size: 0.66rem;
		padding: 0.1rem 0.4rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
	}
	.mox-stamp {
		font-size: 0.68rem;
		padding: 0.1rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-primary-alpha);
		border: 1px solid var(--color-primary);
		color: var(--color-primary);
		text-decoration: none;
		font-weight: 600;
	}
	.mox-stamp:hover {
		text-decoration: underline;
	}
	.ws-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}
	.cards-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}
	.col-hdr {
		margin: 0 0 0.45rem;
		font-size: 0.8rem;
		text-transform: uppercase;
		color: var(--color-text-secondary);
		letter-spacing: 0.04em;
	}
	.card-list {
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.82rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.card-list li {
		display: flex;
		gap: 0.5rem;
	}
	.qty {
		color: var(--color-primary);
		font-weight: 600;
		min-width: 1.2rem;
	}
	.auth-card,
	.empty-ws {
		padding: 1.5rem;
		text-align: center;
	}
	.auth-actions {
		display: flex;
		justify-content: center;
		gap: 0.6rem;
		margin-top: 0.8rem;
	}
	.btn-pri,
	.btn-sec,
	.btn-danger {
		height: 34px;
		padding: 0 0.75rem;
		border-radius: var(--radius-sm);
		font-size: 0.82rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		cursor: pointer;
		text-decoration: none;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.btn-danger {
		border: 1px solid var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
	}
	.muted {
		color: var(--color-text-muted);
		font-size: 0.85rem;
	}
	@media (max-width: 900px) {
		.decks-layout,
		.cards-grid {
			grid-template-columns: 1fr;
		}
		.decks-layout > :global(:first-child) {
			max-height: 220px;
			overflow-y: auto;
		}
	}
</style>
