<script lang="ts">
	import { logMatchBatch } from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { removeQueuedMatch } from '$lib/offline/outbox';
	import {
		outboxStore,
		refreshOutbox,
		syncingOutboxStore,
		triggerOutboxFlush
	} from '$lib/stores/app';

	export let onClose: () => void;

	async function handleRetry() {
		await triggerOutboxFlush(logMatchBatch);
	}

	async function handleDiscard(clientId: string) {
		await removeQueuedMatch(clientId);
		await refreshOutbox();
	}
</script>

<div class="popover surface-card" role="dialog" aria-label="Offline match outbox">
	<div class="pop-header">
		<span class="pop-title">Offline Outbox ({$outboxStore.length})</span>
		<button type="button" class="close-btn" on:click={onClose} aria-label="Close outbox">
			<Icon name="xmark" />
		</button>
	</div>

	{#if $outboxStore.length === 0}
		<p class="empty">All logged matches are synced.</p>
	{:else}
		<ul class="queue-list">
			{#each $outboxStore as item (item.client_id)}
				<li class="queue-item">
					<div class="q-meta">
						<span class="mono q-score"
							>{item.games_won}-{item.games_lost}{item.draws ? `-${item.draws}` : ''}</span
						>
						<span class="q-decks"
							>{item.pilot_archetype_slug} vs {item.opponent_archetype_slug}</span
						>
					</div>
					<button
						type="button"
						class="discard-btn"
						on:click={() => handleDiscard(item.client_id)}
						title="Discard queued match"
						aria-label="Discard queued match"
					>
						<Icon name="trash" />
					</button>
				</li>
			{/each}
		</ul>
		<div class="pop-actions">
			<button type="button" class="retry-btn" disabled={$syncingOutboxStore} on:click={handleRetry}>
				<Icon name="cloud-arrow-up" />
				<span>{$syncingOutboxStore ? 'Syncing…' : 'Retry Sync'}</span>
			</button>
		</div>
	{/if}
</div>

<style>
	.popover {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		width: 300px;
		padding: 0.75rem;
		z-index: 1050;
		box-shadow: var(--shadow-lg);
	}
	.pop-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.5rem;
	}
	.pop-title {
		font-size: 0.85rem;
		font-weight: 600;
	}
	.close-btn {
		height: 30px;
		width: 30px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}
	.close-btn:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
		color: var(--color-text-primary);
	}
	.empty {
		margin: 0.25rem 0;
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}
	.queue-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		max-height: 210px;
		overflow-y: auto;
	}
	.queue-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.4rem 0.5rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
		border-radius: var(--radius-xs);
		font-size: 0.8rem;
	}
	.q-meta {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.q-score {
		font-weight: 600;
		color: var(--color-primary);
	}
	.q-decks {
		color: var(--color-text-primary);
	}
	.discard-btn {
		background: transparent;
		border: none;
		color: var(--color-text-muted);
		cursor: pointer;
	}
	.discard-btn:hover {
		color: var(--color-error);
	}
	.pop-actions {
		margin-top: 0.65rem;
		display: flex;
		justify-content: flex-end;
	}
	.retry-btn {
		height: 32px;
		padding: 0 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary-border);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-size: 0.8rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}
	.retry-btn:hover:not(:disabled) {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.retry-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	@media (max-width: 640px) {
		.popover {
			position: fixed;
			top: calc(var(--nav-height) + 6px);
			left: 0.75rem;
			right: 0.75rem;
			width: auto;
			max-width: none;
		}
		.close-btn,
		.discard-btn {
			min-width: 36px;
			min-height: 36px;
			display: inline-flex;
			align-items: center;
			justify-content: center;
		}
		.retry-btn {
			min-height: 36px;
			width: 100%;
			justify-content: center;
		}
	}
</style>
