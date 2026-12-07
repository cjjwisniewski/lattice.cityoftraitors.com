<script lang="ts">
	import type { BannerType } from '$lib/types/lattice';

	export let bannerMessage = '';
	export let bannerType: BannerType = 'info';
	export let bannerEnabled = false;
	export let savingBanner = false;
	export let onSave: () => void | Promise<void>;
	export let onClear: () => void | Promise<void>;
</script>

<div class="tab-panel">
	<section class="surface-card panel-box">
		<div class="panel-header">
			<div>
				<h2>Site Announcement Banner</h2>
				<p class="muted">
					Display a dismissible site-wide notice above Lattice content for scheduled maintenance,
					metagame updates, or release notes.
				</p>
			</div>
		</div>

		<div class="oauth-note" role="note">
			<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
			<span>
				Lattice shares the OAuth-only <strong>City of Traitors</strong> Discord application (without a
				Discord bot token), so announcements appear as web banners rather than Discord DM broadcasts.
			</span>
		</div>

		<div class="field-group">
			<label for="banner-message">Announcement Message (max 500 characters)</label>
			<textarea
				id="banner-message"
				rows="3"
				maxlength="500"
				bind:value={bannerMessage}
				placeholder="e.g., Premodern & Legacy metagame snapshots refreshed from latest MTGTop8 events."
			></textarea>
			<div class="char-count mono">{bannerMessage.length} / 500</div>
		</div>

		<div class="editor-controls">
			<div class="type-picker" role="group" aria-label="Banner severity">
				<span class="ctrl-label">Banner Style</span>
				<div class="type-pills">
					<button
						type="button"
						class="type-pill info"
						class:active={bannerType === 'info'}
						aria-pressed={bannerType === 'info'}
						on:click={() => (bannerType = 'info')}
					>
						<i class="fa-solid fa-circle-info" aria-hidden="true"></i> Info
					</button>
					<button
						type="button"
						class="type-pill warning"
						class:active={bannerType === 'warning'}
						aria-pressed={bannerType === 'warning'}
						on:click={() => (bannerType = 'warning')}
					>
						<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Warning
					</button>
					<button
						type="button"
						class="type-pill error"
						class:active={bannerType === 'error'}
						aria-pressed={bannerType === 'error'}
						on:click={() => (bannerType = 'error')}
					>
						<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> Alert
					</button>
				</div>
			</div>

			<label class="enable-toggle">
				<input type="checkbox" bind:checked={bannerEnabled} />
				<span>Banner Enabled ({bannerEnabled ? 'Visible on site' : 'Hidden'})</span>
			</label>
		</div>

		{#if bannerMessage.trim()}
			<div class="preview-block">
				<span class="ctrl-label">Live Preview</span>
				<div class="preview-banner preview-{bannerType}">
					<i
						class={`fa-solid ${
							bannerType === 'error'
								? 'fa-circle-exclamation'
								: bannerType === 'warning'
									? 'fa-triangle-exclamation'
									: 'fa-circle-info'
						}`}
						aria-hidden="true"
					></i>
					<span>{bannerMessage}</span>
				</div>
			</div>
		{/if}

		<div class="editor-actions">
			<button type="button" class="btn-pri" disabled={savingBanner} on:click={onSave}>
				<i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
				{savingBanner ? 'Saving...' : 'Save Banner'}
			</button>
			<button type="button" class="btn-sec" disabled={savingBanner} on:click={onClear}>
				Disable &amp; Clear
			</button>
		</div>
	</section>
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}
	.panel-box {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.9rem;
		flex-wrap: wrap;
	}
	.panel-box h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.oauth-note {
		display: flex;
		align-items: flex-start;
		gap: 0.65rem;
		padding: 0.75rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		font-size: 0.84rem;
		color: var(--color-text-primary);
	}
	.oauth-note i {
		color: var(--color-etherium);
		margin-top: 0.15rem;
	}
	.field-group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.field-group label,
	.ctrl-label {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.field-group textarea {
		width: 100%;
		padding: 0.65rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font: inherit;
		resize: vertical;
	}
	.char-count {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		text-align: right;
	}
	.editor-controls {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.type-picker {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.type-pills {
		display: flex;
		gap: 0.4rem;
	}
	.type-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.4rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}
	.type-pill.info.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
	}
	.type-pill.warning.active {
		background: var(--color-warning-bg);
		border-color: var(--color-warning);
		color: var(--color-warning);
	}
	.type-pill.error.active {
		background: var(--color-error-bg);
		border-color: var(--color-error);
		color: var(--color-error);
	}
	.enable-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.86rem;
		font-weight: 600;
		cursor: pointer;
	}
	.preview-block {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.preview-banner {
		padding: 0.7rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid;
		display: flex;
		align-items: center;
		gap: 0.65rem;
		font-size: 0.86rem;
		font-weight: 500;
	}
	.preview-info {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.preview-warning {
		background: var(--color-warning);
		border-color: var(--color-warning);
		color: var(--color-text-on-warning);
	}
	.preview-error {
		background: var(--color-error);
		border-color: var(--color-error);
		color: var(--color-text-on-error);
	}
	.editor-actions {
		display: flex;
		gap: 0.6rem;
		flex-wrap: wrap;
	}
	.btn-pri,
	.btn-sec {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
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
		color: var(--color-text-primary);
	}
	.btn-pri:disabled,
	.btn-sec:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
</style>
