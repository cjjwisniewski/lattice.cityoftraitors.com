<script lang="ts">
	import { setTheme, themeStore, type ThemeMode } from '$lib/stores/app';

	const themes: { value: ThemeMode; label: string; icon: string }[] = [
		{ value: 'light', label: 'Light', icon: 'fa-sun' },
		{ value: 'dark', label: 'Dark', icon: 'fa-moon' },
		{ value: 'system', label: 'System', icon: 'fa-desktop' }
	];
</script>

<div class="theme-toggle" role="radiogroup" aria-label="Color theme">
	{#each themes as t (t.value)}
		<button
			type="button"
			class="theme-option"
			class:active={$themeStore === t.value}
			on:click={() => setTheme(t.value)}
			title={`${t.label} theme`}
			role="radio"
			aria-checked={$themeStore === t.value}
			aria-label={`${t.label} theme`}
		>
			<i class={`fa-solid ${t.icon}`} aria-hidden="true"></i>
			<span class="theme-label">{t.label}</span>
		</button>
	{/each}
</div>

<style>
	.theme-toggle {
		display: inline-flex;
		align-items: center;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		padding: 0.125rem;
		gap: 0.125rem;
	}

	.theme-option {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0.25rem 0.45rem;
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		border-radius: calc(var(--radius-sm) - 2px);
		cursor: pointer;
		font-size: 0.72rem;
		font-weight: 500;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
		line-height: 1;
	}

	.theme-option:hover {
		color: var(--color-text-primary);
		background: var(--color-bg-hover);
	}

	.theme-option.active {
		background: var(--color-bg-elevated);
		color: var(--color-primary);
		box-shadow: var(--shadow-sm);
	}

	.theme-option i {
		font-size: 0.78rem;
	}

	.theme-label {
		display: none;
	}

	@media (min-width: 640px) {
		.theme-label {
			display: inline;
		}
	}
</style>
