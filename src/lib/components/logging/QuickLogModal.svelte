<script lang="ts">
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
	<div class="modal surface-card" role="dialog" aria-modal="true" aria-label="Quick log match">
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
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
			</button>
		</div>

		<div class="modal-body">
			<QuickLogForm
				initialPilotSlug={$quickLogModalStore.pilotSlug || ''}
				initialOppSlug={$quickLogModalStore.opponentSlug || ''}
				initialTournamentId={$quickLogModalStore.tournamentId ?? null}
				isDemo={Boolean($quickLogModalStore.isDemo)}
				onSaved={() => {
					closeQuickLogModal();
					window.dispatchEvent(new CustomEvent('lattice:match-saved'));
				}}
			/>
		</div>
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
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		cursor: pointer;
	}
	.modal-body {
		padding: 1rem;
	}
</style>
