<script lang="ts">
	import { focusTrap } from '$lib/actions/focusTrap';
	import Icon from '$lib/components/brand/Icon.svelte';
	import QuickLogForm from '$lib/components/logging/QuickLogForm.svelte';
	import {
		closeQuickLogModal,
		formatLabel,
		formatStore,
		quickLogModalStore
	} from '$lib/stores/app';

	function handleKeydown(e: KeyboardEvent) {
		if ($quickLogModalStore.open && e.key === 'Escape') {
			closeQuickLogModal();
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if $quickLogModalStore.open}
	<div class="modal-backdrop" on:click={closeQuickLogModal} aria-hidden="true"></div>
	<div
		class="modal surface-card"
		role="dialog"
		aria-modal="true"
		aria-label="Quick log match"
		use:focusTrap
	>
		<div class="modal-head">
			<div class="head-left">
				<h2 class="modal-title">Log Match</h2>
				<span class="fmt-tag mono">{formatLabel($formatStore)}</span>
			</div>
			<button
				type="button"
				class="close-btn"
				on:click={closeQuickLogModal}
				aria-label="Close modal"
			>
				<Icon name="xmark" />
			</button>
		</div>

		<div class="modal-body">
			<QuickLogForm
				initialPilotSlug={$quickLogModalStore.pilotSlug || ''}
				initialOppSlug={$quickLogModalStore.opponentSlug || ''}
				initialTournamentId={$quickLogModalStore.tournamentId ?? null}
				isDemo={Boolean($quickLogModalStore.isDemo)}
				onSaved={(match, savedOffline, keepOpen) => {
					window.dispatchEvent(
						new CustomEvent('lattice:match-saved', {
							detail: { match, savedOffline, isDemo: Boolean($quickLogModalStore.isDemo) }
						})
					);
					if (!keepOpen) {
						closeQuickLogModal();
					}
				}}
			/>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: var(--color-backdrop);
		z-index: 1095;
	}
	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(640px, calc(100vw - 2rem));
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
	.head-left {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.modal-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 700;
	}
	.fmt-tag {
		font-size: 0.68rem;
		font-weight: 600;
		padding: 0.1rem 0.4rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-primary);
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
	.modal-body {
		padding: 1rem;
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
	}
</style>
