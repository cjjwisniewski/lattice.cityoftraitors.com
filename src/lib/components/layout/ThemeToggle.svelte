<script lang="ts">
	import { setTheme, themeStore, type ThemeMode } from '$lib/stores/app';

	const themes: { value: ThemeMode; label: string; icon: string }[] = [
		{ value: 'light', label: 'Light', icon: 'fa-solid fa-sun' },
		{ value: 'dark', label: 'Dark', icon: 'fa-solid fa-moon' },
		{ value: 'system', label: 'System', icon: 'fa-solid fa-desktop' }
	];
</script>

<div class="theme-toggle" role="radiogroup" aria-label="Color theme selector">
	{#each themes as { value, label, icon } (value)}
		<button
			type="button"
			class="theme-option"
			class:active={$themeStore === value}
			on:click={() => setTheme(value)}
			title={`Set theme to ${label}`}
			role="radio"
			aria-checked={$themeStore === value}
			aria-label={`Set theme to ${label}`}
		>
			<i class={icon} aria-hidden="true"></i>
		</button>
	{/each}
</div>

<style>
	.theme-toggle {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 0.25rem;
		background-color: var(--color-bg-secondary);
		border-radius: var(--radius-sm);
		padding: 0.2rem;
		border: 1px solid var(--color-border);
	}

	.theme-option {
		flex: 1;
		padding: 0.35rem 0.5rem;
		border: 1px solid transparent;
		background: none;
		cursor: pointer;
		border-radius: var(--radius-xs);
		color: var(--color-text-muted);
		font-size: 0.8rem;
		text-align: center;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.theme-option i {
		width: 1em;
		text-align: center;
	}

	.theme-option:hover:not(.active) {
		background-color: var(--color-bg-hover);
		color: var(--color-text-primary);
	}

	.theme-option.active {
		background-color: var(--color-bg-elevated);
		color: var(--color-text-primary);
		border-color: var(--color-border-hover);
		box-shadow: var(--shadow-sm);
	}
</style>
