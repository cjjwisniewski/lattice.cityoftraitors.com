<script lang="ts">
	import QuickLogForm from '$lib/components/logging/QuickLogForm.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import {
		closeQuickLogModal,
		formatLabel,
		formatStore,
		quickLogModalStore
	} from '$lib/stores/app';
</script>

<Modal
	open={$quickLogModalStore.open}
	title="Log Match"
	ariaLabel="Quick log match"
	maxWidth="640px"
	onClose={closeQuickLogModal}
>
	<span slot="title-extra" class="badge badge-neutral fmt-tag">{formatLabel($formatStore)}</span>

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
</Modal>

<style>
	.fmt-tag {
		color: var(--color-primary);
	}
</style>
