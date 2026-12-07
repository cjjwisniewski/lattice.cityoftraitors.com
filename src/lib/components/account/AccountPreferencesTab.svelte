<script lang="ts">
	import MarkdownReportExporter from '$lib/components/account/MarkdownReportExporter.svelte';
	import type { ActiveFormatId } from '$lib/types/lattice';

	export let defaultFormat: ActiveFormatId;
	export let saving = false;
	export let onSave: () => void | Promise<void>;
</script>

<div class="tab-panel">
	<section class="surface-card settings-card">
		<div class="section-title-row">
			<div class="section-title-icon">
				<i class="fa-solid fa-sliders" aria-hidden="true"></i>
			</div>
			<div class="card-head">
				<h2>Pilot Preferences</h2>
				<p class="card-sub">
					Defaults for your personal matchup lattice, decklists, and match logger.
				</p>
			</div>
		</div>

		<div class="settings-list">
			<div class="setting-item">
				<div class="setting-item-left">
					<div class="setting-icon-pill">
						<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
					</div>
					<div class="setting-info">
						<label class="setting-title" for="default-format-select">Default Format</label>
						<span class="setting-desc">
							Format loaded automatically across your matchups, events, and decklist tools.
						</span>
					</div>
				</div>
				<select id="default-format-select" class="pref-select" bind:value={defaultFormat}>
					<option value="premodern">Premodern</option>
					<option value="legacy">Legacy</option>
				</select>
			</div>
		</div>

		<div class="save-row">
			<button type="button" class="btn-pri" disabled={saving} on:click={onSave}>
				{saving ? 'Saving...' : 'Save Preferences'}
			</button>
		</div>
	</section>

	<MarkdownReportExporter />
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		min-width: 0;
		max-width: 100%;
	}
	.settings-card {
		padding: 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.section-title-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--color-border);
	}
	.section-title-icon {
		width: 32px;
		height: 32px;
		border-radius: var(--radius-sm);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.95rem;
		flex-shrink: 0;
	}
	.card-head h2 {
		margin: 0;
		font-size: 1.08rem;
	}
	.card-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.settings-list {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}
	.setting-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.25rem;
		padding: 1rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		transition:
			border-color var(--transition-fast),
			background-color var(--transition-fast);
	}
	.setting-item:hover {
		border-color: var(--color-border-hover);
	}
	.setting-item-left {
		display: flex;
		align-items: flex-start;
		gap: 0.9rem;
		flex: 1;
		min-width: 0;
	}
	.setting-icon-pill {
		width: 36px;
		height: 36px;
		border-radius: var(--radius-sm);
		background: var(--color-bg-hover);
		border: 1px solid var(--color-border);
		color: var(--color-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.92rem;
		flex-shrink: 0;
		margin-top: 2px;
	}
	.pref-select {
		height: 38px;
		min-width: 150px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-primary);
		font-size: 0.88rem;
		font-weight: 500;
	}
	.setting-info {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.setting-title {
		font-size: 0.94rem;
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.setting-desc {
		font-size: 0.83rem;
		color: var(--color-text-secondary);
		line-height: 1.45;
	}
	.save-row {
		display: flex;
		justify-content: flex-end;
	}
	.btn-pri {
		height: 36px;
		padding: 0 0.95rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.85rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		cursor: pointer;
	}
	.btn-pri:hover:not(:disabled) {
		background: var(--color-primary-dark);
	}
	@media (max-width: 640px) {
		.settings-card {
			padding: 1rem;
		}
		.setting-item {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.75rem;
			padding: 0.85rem;
		}
		.pref-select {
			width: 100%;
			font-size: 16px;
		}
		.save-row .btn-pri {
			width: 100%;
		}
	}
</style>
