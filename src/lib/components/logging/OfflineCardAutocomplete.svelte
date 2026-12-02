<script lang="ts">
	import { onMount } from 'svelte';
	import { fetchCardDictionary } from '$lib/api';
	import { DEMO_CARDS } from '$lib/data/demoData';
	import {
		getCachedCardDictionary,
		saveCachedCardDictionary,
		searchCardIndex
	} from '$lib/offline/cardIndex';
	import type { CompactCard, FormatId } from '$lib/types/lattice';

	export let format: FormatId = 'premodern';
	export let onAddCard: (cardName: string) => void;
	export let placeholder = 'Add any Scryfall card (offline autocomplete)...';

	let query = '';
	let cards: CompactCard[] = [];
	let results: CompactCard[] = [];
	let activeIndex = -1;
	let openMenu = false;
	let wrapEl: HTMLDivElement | null = null;

	onMount(() => {
		void (async () => {
			const cached = await getCachedCardDictionary();
			if (cached.length > 0) {
				cards = cached;
			} else {
				cards = DEMO_CARDS;
				try {
					const remote = await fetchCardDictionary();
					if (remote.cards && remote.cards.length > 0) {
						cards = remote.cards;
						await saveCachedCardDictionary(remote.cards, remote.updated_utc);
					}
				} catch {
					// Offline or uncached: keep fallback
				}
			}
		})();

		const handleDocClick = (event: MouseEvent) => {
			if (wrapEl && !wrapEl.contains(event.target as Node)) {
				openMenu = false;
			}
		};
		document.addEventListener('click', handleDocClick);
		return () => document.removeEventListener('click', handleDocClick);
	});

	$: results = query.trim().length >= 2 ? searchCardIndex(cards, query, format, 8) : [];
	$: if (results.length === 0) {
		activeIndex = -1;
	}

	function selectCard(cardName: string) {
		onAddCard(cardName);
		query = '';
		results = [];
		activeIndex = -1;
		openMenu = false;
	}

	function handleInputKeydown(e: KeyboardEvent) {
		if (!openMenu || results.length === 0) {
			if (e.key === 'Escape') {
				openMenu = false;
			}
			return;
		}
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			activeIndex = (activeIndex + 1) % results.length;
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			activeIndex = activeIndex <= 0 ? results.length - 1 : activeIndex - 1;
		} else if (e.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
			e.preventDefault();
			selectCard(results[activeIndex].n);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			openMenu = false;
		}
	}
</script>

<div class="ac-wrap" bind:this={wrapEl}>
	<input
		type="text"
		class="ac-input"
		role="combobox"
		bind:value={query}
		on:focus={() => (openMenu = true)}
		on:input={() => (openMenu = true)}
		on:keydown={handleInputKeydown}
		{placeholder}
		aria-label="Search card name"
		aria-autocomplete="list"
		aria-controls="ac-listbox"
		aria-expanded={openMenu && results.length > 0}
	/>
	{#if openMenu && results.length > 0}
		<ul id="ac-listbox" class="ac-menu surface-card" role="listbox">
			{#each results as card, idx (card.o)}
				<li role="option" aria-selected={idx === activeIndex}>
					<button
						type="button"
						class="ac-opt"
						class:active={idx === activeIndex}
						on:click={() => selectCard(card.n)}
					>
						<span>{card.n}</span>
						<span class="mono ac-mana">{card.m || card.t}</span>
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.ac-wrap {
		position: relative;
		z-index: 40;
	}
	.ac-input {
		width: 100%;
		height: 36px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.85rem;
	}
	.ac-menu {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
		right: 0;
		list-style: none;
		margin: 0;
		padding: 0.25rem;
		max-height: 220px;
		overflow-y: auto;
		z-index: 150;
		box-shadow: var(--shadow-md);
	}
	.ac-opt {
		width: 100%;
		border: none;
		background: transparent;
		padding: 0.45rem 0.6rem;
		border-radius: var(--radius-xs);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		font-size: 0.83rem;
		cursor: pointer;
		text-align: left;
	}
	.ac-opt:hover,
	.ac-opt.active {
		background: var(--color-bg-hover);
	}
	@media (max-width: 768px) {
		.ac-input {
			font-size: 16px;
		}
	}
	.ac-mana {
		font-size: 0.72rem;
		color: var(--color-text-muted);
	}
</style>
