<script lang="ts">
	import {
		deleteDecklist,
		fetchDecklists,
		fetchMetagameWithFallback,
		updateDecklist
	} from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import CardImpactPanel from '$lib/components/decks/CardImpactPanel.svelte';
	import DeckImportModal from '$lib/components/decks/DeckImportModal.svelte';
	import DeckVersionRail from '$lib/components/decks/DeckVersionRail.svelte';
	import PackageDiffPlate from '$lib/components/decks/PackageDiffPlate.svelte';
	import SideboardPlansEditor from '$lib/components/decks/SideboardPlansEditor.svelte';
	import AuthGateCard from '$lib/components/ui/AuthGateCard.svelte';
	import ConfirmActionButton from '$lib/components/ui/ConfirmActionButton.svelte';
	import { DEMO_DECKLISTS, getDemoMetagame } from '$lib/data/demoData';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, isDemoSessionStore } from '$lib/stores/auth';
	import type { MetagameEntry, PilotDecklist, SideboardPlanEntry } from '$lib/types/lattice';
	import { copyTextWithToast } from '$lib/utils/clipboard';
	import { countDeckCards, formatMtgoPlaintext } from '$lib/utils/decklist';
	import { sanitizeMoxfieldUrl } from '$lib/utils/metrics';

	type DeckWorkspaceTab = 'list' | 'sideboard' | 'impact';

	let decklists: PilotDecklist[] = [];
	let metagameEntries: MetagameEntry[] = [];
	let selectedId: string | null = null;
	let activeTab: DeckWorkspaceTab = 'list';
	let importOpen = false;
	let resyncMoxfieldUrl = '';
	let resyncArchetypeSlug = '';
	let loading = false;
	let loadSeq = 0;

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

	$: inDemo = $isDemoSessionStore;

	async function loadDecks() {
		const seq = ++loadSeq;
		if (inDemo) {
			const matching = DEMO_DECKLISTS.filter((d) => d.format_id === $formatStore);
			decklists = matching;
			metagameEntries = getDemoMetagame($formatStore).entries;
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
			const [res, metaResp] = await Promise.all([
				fetchDecklists($formatStore),
				fetchMetagameWithFallback($formatStore)
			]);
			if (seq !== loadSeq) return;
			decklists = res.decklists || [];
			metagameEntries = metaResp.entries || [];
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
			pushToast(`Deleted ${dl.version_label}`, 'success');
			await loadDecks();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Delete failed', 'error');
		}
	}

	async function handleCopyMtgo(dl: PilotDecklist) {
		const text = formatMtgoPlaintext(dl.maindeck, dl.sideboard);
		await copyTextWithToast(text, 'Copied MTGO decklist');
	}

	async function handleSaveSideboardPlans(plans: Record<string, SideboardPlanEntry>) {
		if (!selected) return;
		try {
			const res = await updateDecklist({
				decklist_id: selected.decklist_id,
				sideboard_plans: plans
			});
			decklists = decklists.map((d) =>
				d.decklist_id === res.decklist.decklist_id ? res.decklist : d
			);
			pushToast('Sideboard plan saved', 'success');
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to save sideboard plan', 'error');
		}
	}

	$: sideboardPlanCount = selected ? Object.keys(selected.sideboard_plans || {}).length : 0;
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
		<AuthGateCard loading={true} loadingText="Loading decklists…" />
	{:else if !$isAuthenticatedStore && !inDemo}
		<AuthGateCard
			message="Sign in with Discord to manage versioned decklists."
			loginRedirect="/decks"
		/>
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
									<span class="badge badge-etherium">ACTIVE</span>
								{/if}
								{#if safeMoxfieldHref}
									<a
										href={safeMoxfieldHref}
										target="_blank"
										rel="noopener noreferrer"
										class="badge badge-primary mox-link"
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
									class="btn-sec btn-sm"
									on:click={() => selected && handleSetActive(selected)}
								>
									Set Active
								</button>
							{/if}
							{#if !inDemo && selected.moxfield_url}
								<button
									type="button"
									class="btn-sec btn-sm"
									on:click={() => selected && openMoxfieldResync(selected)}
								>
									<Icon name="rotate" />
									<span>Re-sync Moxfield</span>
								</button>
							{/if}
							<button
								type="button"
								class="btn-sec btn-sm"
								on:click={() => selected && handleCopyMtgo(selected)}
							>
								<Icon name="copy" />
								<span>Copy MTGO</span>
							</button>
							{#if !inDemo}
								<ConfirmActionButton
									size="btn-sm"
									ariaLabel="Delete decklist"
									resetKey={selected.decklist_id}
									onConfirm={() => selected && handleDelete(selected)}
								/>
							{/if}
						</div>
					</div>

					<div class="tab-bar" role="tablist" aria-label="Deck workspace views">
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'list'}
							class="tab-btn"
							class:active={activeTab === 'list'}
							on:click={() => (activeTab = 'list')}
						>
							<Icon name="layer-group" />
							75-Card List
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'sideboard'}
							class="tab-btn"
							class:active={activeTab === 'sideboard'}
							on:click={() => (activeTab = 'sideboard')}
						>
							<Icon name="sliders" />
							Sideboard Plans
							{#if sideboardPlanCount > 0}
								<span class="tab-badge mono">{sideboardPlanCount}</span>
							{/if}
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'impact'}
							class="tab-btn"
							class:active={activeTab === 'impact'}
							on:click={() => (activeTab = 'impact')}
						>
							<Icon name="chart-bar" />
							Card Impact
						</button>
					</div>

					{#if activeTab === 'list'}
						{#if selected.package_diff}
							<PackageDiffPlate diff={selected.package_diff} />
						{/if}

						<div class="cards-grid">
							<div>
								<h3 class="col-hdr">
									Mainboard ({countDeckCards(selected.maindeck)})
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
									Sideboard ({countDeckCards(selected.sideboard)})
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
					{:else if activeTab === 'sideboard'}
						<SideboardPlansEditor
							decklist={selected}
							{metagameEntries}
							readOnly={inDemo}
							onSavePlans={handleSaveSideboardPlans}
						/>
					{:else if activeTab === 'impact'}
						<CardImpactPanel
							format={$formatStore}
							{metagameEntries}
							{decklists}
							defaultPilotSlug={selected.archetype_slug}
							isDemo={inDemo}
						/>
					{/if}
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
	.mox-link {
		text-decoration: none;
	}
	.mox-link:hover {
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
	.empty-ws {
		padding: 1.5rem;
		text-align: center;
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
