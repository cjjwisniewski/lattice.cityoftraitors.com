<script lang="ts">
	import { onMount } from 'svelte';
	import { focusTrap } from '$lib/actions/focusTrap';
	import { createDecklist, fetchMetagame, fetchMoxfieldDeck } from '$lib/api';
	import PackageDiffPlate from '$lib/components/decks/PackageDiffPlate.svelte';
	import { DEMO_METAGAME } from '$lib/data/demoData';
	import { getCachedCardDictionary } from '$lib/offline/cardIndex';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import type { CompactCard, MetagameEntry, PilotDecklist } from '$lib/types/lattice';
	import { computeLocalDiff, parsePlaintextDecklist } from '$lib/utils/decklist';
	import { sanitizeMoxfieldUrl } from '$lib/utils/metrics';

	export let open = false;
	export let existingLists: PilotDecklist[] = [];
	export let initialMoxfieldUrl = '';
	export let initialArchetypeSlug = '';
	export let onClose: () => void;
	export let onCreated: (dl: PilotDecklist) => void;

	let metaEntries: MetagameEntry[] = [];
	let cards: CompactCard[] = [];
	let archetypeSlug = 'landstill';
	let versionLabel = '';
	let rawDecklist = '';
	let moxfieldInput = '';
	let fetchedMoxfieldUrl = '';
	let fetchingMoxfield = false;
	let moxfieldHint = '';
	let decklistTextarea: HTMLTextAreaElement | null = null;
	let saving = false;
	let wasOpen = false;
	let loadedFormat: string | null = null;
	let metaSeq = 0;

	async function loadMetagameForFormat(fmt: typeof $formatStore) {
		const seq = ++metaSeq;
		loadedFormat = fmt;
		try {
			const meta = await fetchMetagame(fmt);
			if (seq !== metaSeq) return;
			metaEntries = meta.entries?.length
				? meta.entries
				: fmt === 'premodern'
					? DEMO_METAGAME.entries
					: [];
		} catch {
			if (seq !== metaSeq) return;
			metaEntries = fmt === 'premodern' ? DEMO_METAGAME.entries : [];
		}
		if (metaEntries.length > 0 && !metaEntries.some((m) => m.archetype_slug === archetypeSlug)) {
			archetypeSlug = metaEntries[0].archetype_slug;
		} else if (metaEntries.length === 0) {
			archetypeSlug = '';
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			onClose();
		}
	}

	onMount(async () => {
		cards = await getCachedCardDictionary();
		await loadMetagameForFormat($formatStore);
	});

	$: if (loadedFormat !== null && $formatStore !== loadedFormat) {
		loadMetagameForFormat($formatStore);
	}

	$: if (open && !wasOpen) {
		wasOpen = true;
		moxfieldHint = '';
		if (initialArchetypeSlug) {
			archetypeSlug = initialArchetypeSlug;
		}
		if (initialMoxfieldUrl) {
			moxfieldInput = initialMoxfieldUrl;
			fetchedMoxfieldUrl = initialMoxfieldUrl;
		} else {
			moxfieldInput = '';
			fetchedMoxfieldUrl = '';
		}
	} else if (!open && wasOpen) {
		wasOpen = false;
	}

	$: normalizedMoxfieldHref = sanitizeMoxfieldUrl(moxfieldInput);

	$: parsed = parsePlaintextDecklist(rawDecklist, cards);
	$: parentList =
		existingLists.find((d) => d.archetype_slug === archetypeSlug && d.is_active) ??
		existingLists.find((d) => d.archetype_slug === archetypeSlug) ??
		null;
	$: previewDiff =
		parentList && (parsed.maindeckCount > 0 || parsed.sideboardCount > 0)
			? computeLocalDiff(
					parentList.maindeck,
					parentList.sideboard,
					parsed.maindeck,
					parsed.sideboard
				)
			: null;

	async function handleFetchMoxfield() {
		const target = moxfieldInput.trim();
		if (!target || fetchingMoxfield) return;
		fetchingMoxfield = true;
		moxfieldHint = '';
		try {
			const res = await fetchMoxfieldDeck(target);
			rawDecklist = res.plaintext;
			fetchedMoxfieldUrl = res.moxfield_url;
			if (!versionLabel.trim() && res.deck_name) {
				versionLabel = res.deck_name.slice(0, 64);
			}
			const mb = Object.values(res.maindeck).reduce((a, b) => a + b, 0);
			const sb = Object.values(res.sideboard).reduce((a, b) => a + b, 0);
			pushToast(`Imported "${res.deck_name}" (${mb} MB / ${sb} SB) from Moxfield`, 'success');
		} catch (err) {
			const msg = err instanceof Error ? err.message : 'Moxfield import failed';
			moxfieldHint = msg;
			pushToast(msg, 'error');
			decklistTextarea?.focus();
		} finally {
			fetchingMoxfield = false;
		}
	}

	async function handleSubmit() {
		if (!versionLabel.trim() || (!parsed.maindeckCount && !parsed.sideboardCount)) return;
		saving = true;
		try {
			const res = await createDecklist({
				format_id: $formatStore,
				archetype_slug: archetypeSlug,
				version_label: versionLabel.trim(),
				raw_decklist: rawDecklist,
				parent_decklist_id: parentList?.decklist_id ?? null,
				moxfield_url: fetchedMoxfieldUrl || normalizedMoxfieldHref || null,
				is_active: true
			});
			pushToast(`Saved ${res.decklist.version_label}`, 'success');
			versionLabel = '';
			rawDecklist = '';
			moxfieldInput = '';
			fetchedMoxfieldUrl = '';
			moxfieldHint = '';
			onCreated(res.decklist);
			onClose();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to save decklist', 'error');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if open}
	<div class="modal-backdrop" on:click={onClose} aria-hidden="true"></div>
	<div
		class="modal surface-card"
		role="dialog"
		aria-modal="true"
		aria-label="Import 75-card decklist"
		use:focusTrap
	>
		<div class="modal-head">
			<h2>Import 75-Card Decklist ({formatLabel($formatStore)})</h2>
			<button type="button" class="close-btn" on:click={onClose} aria-label="Close">
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
			</button>
		</div>

		<form class="modal-body" on:submit|preventDefault={handleSubmit}>
			<div class="mox-box">
				<label class="field" for="moxfield-url-input">
					<span class="lbl">Import from Moxfield (Public Deck URL or ID)</span>
					<div class="mox-row">
						<input
							id="moxfield-url-input"
							type="text"
							class="inp"
							bind:value={moxfieldInput}
							placeholder="https://www.moxfield.com/decks/..."
						/>
						<button
							type="button"
							class="btn-sec"
							disabled={!moxfieldInput.trim() || fetchingMoxfield}
							on:click={handleFetchMoxfield}
						>
							<i class="fa-solid fa-cloud-arrow-down" aria-hidden="true"></i>
							<span>{fetchingMoxfield ? 'Fetching…' : 'Fetch'}</span>
						</button>
					</div>
				</label>
				{#if moxfieldHint}
					<div class="mox-hint" role="status">
						<span>{moxfieldHint}</span>
						{#if normalizedMoxfieldHref}
							<a
								href={normalizedMoxfieldHref}
								target="_blank"
								rel="noopener noreferrer"
								class="mox-ext-link"
							>
								Open deck on Moxfield ↗
							</a>
						{/if}
					</div>
				{/if}
			</div>
			<div class="row-2">
				<label class="field">
					<span class="lbl">Archetype</span>
					<select class="inp" bind:value={archetypeSlug}>
						{#each metaEntries as m (m.archetype_slug)}
							<option value={m.archetype_slug}>{m.canonical_name}</option>
						{/each}
					</select>
				</label>
				<label class="field">
					<span class="lbl">Version Label</span>
					<input
						type="text"
						class="inp"
						bind:value={versionLabel}
						placeholder="e.g. Landstill v1.5 (+2 Humility)"
						required
					/>
				</label>
			</div>

			<label class="field">
				<span class="lbl">
					Plaintext Decklist (MTGO / MTGTop8) ·
					<span class="mono">{parsed.maindeckCount} MB / {parsed.sideboardCount} SB</span>
				</span>
				<textarea
					class="txt"
					rows="9"
					bind:this={decklistTextarea}
					bind:value={rawDecklist}
					placeholder={'4 Swords to Plowshares\n4 Standstill\n...\n\nSideboard\n3 Hydroblast'}
					required
				></textarea>
			</label>

			{#if parsed.unresolvedCards.length > 0}
				<div class="warn-box mono">
					Unrecognized cards: {parsed.unresolvedCards.join(', ')}
				</div>
			{/if}

			{#if previewDiff}
				<PackageDiffPlate diff={previewDiff} title="Live Diff vs {parentList?.version_label}" />
			{/if}

			<div class="modal-actions">
				<button type="button" class="btn-sec" on:click={onClose}>Cancel</button>
				<button type="submit" class="btn-pri" disabled={saving}>
					{saving ? 'Saving…' : 'Save Active Version'}
				</button>
			</div>
		</form>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(7, 10, 16, 0.58);
		z-index: 1095;
	}
	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(680px, calc(100vw - 2rem));
		max-height: calc(100vh - 2rem);
		overflow-y: auto;
		z-index: 1100;
		box-shadow: var(--shadow-lg);
	}
	.modal-head {
		padding: 0.85rem 1rem;
		border-bottom: 1px solid var(--color-border);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.modal-head h2 {
		margin: 0;
		font-size: 1rem;
	}
	.close-btn {
		height: 30px;
		width: 30px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		cursor: pointer;
	}
	.modal-body {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}
	.mox-box {
		padding: 0.65rem 0.75rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px dashed var(--color-border-hover);
	}
	.mox-row {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.mox-row .inp {
		flex: 1;
		background: var(--color-bg-elevated);
	}
	.mox-hint {
		margin-top: 0.5rem;
		padding: 0.5rem 0.65rem;
		border-radius: var(--radius-xs);
		background: var(--color-warning-bg);
		border: 1px solid var(--color-warning-border);
		color: var(--color-warning);
		font-size: 0.78rem;
		line-height: 1.4;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	.mox-ext-link {
		align-self: flex-start;
		font-weight: 600;
		color: var(--color-primary);
		text-decoration: underline;
	}
	.row-2 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.7rem;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	.lbl {
		font-size: 0.76rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.inp,
	.txt {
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
	.txt {
		font-family: var(--font-mono);
	}
	.warn-box {
		padding: 0.5rem 0.65rem;
		border-radius: var(--radius-xs);
		background: var(--color-warning-bg);
		border: 1px solid var(--color-warning-border);
		color: var(--color-warning);
		font-size: 0.76rem;
	}
	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
	}
	.btn-sec,
	.btn-pri {
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.84rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	@media (max-width: 640px) {
		.modal {
			top: auto;
			left: 0;
			right: 0;
			bottom: 0;
			transform: none;
			width: 100%;
			max-height: 92dvh;
			border-radius: var(--radius-lg) var(--radius-lg) 0 0;
			border-left: none;
			border-right: none;
			border-bottom: none;
		}
		.modal-head {
			position: sticky;
			top: 0;
			background: var(--color-bg-elevated);
			z-index: 2;
		}
		.close-btn {
			height: 36px;
			width: 36px;
		}
		.modal-body {
			padding: 0.9rem;
			padding-bottom: calc(1rem + env(safe-area-inset-bottom));
		}
		.mox-row {
			flex-direction: column;
			align-items: stretch;
		}
		.row-2 {
			grid-template-columns: 1fr;
		}
		.inp,
		.txt {
			font-size: 16px;
		}
		.modal-actions {
			flex-direction: column-reverse;
		}
		.modal-actions .btn-sec,
		.modal-actions .btn-pri {
			width: 100%;
			height: 40px;
		}
	}
</style>
