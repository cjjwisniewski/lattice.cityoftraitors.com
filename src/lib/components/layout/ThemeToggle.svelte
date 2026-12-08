<script lang="ts">
	import Icon, { type IconName } from '$lib/components/brand/Icon.svelte';
	import { setTheme, themeStore, type ThemeMode } from '$lib/stores/app';

	export let compactMobile = false;

	const themes: { value: ThemeMode; label: string; icon: IconName }[] = [
		{ value: 'light', label: 'Light', icon: 'sun' },
		{ value: 'dark', label: 'Dark', icon: 'moon' },
		{ value: 'system', label: 'System', icon: 'desktop' }
	];

	function cycleTheme(): void {
		const order: ThemeMode[] = ['light', 'dark', 'system'];
		const nextIndex = (order.indexOf($themeStore) + 1) % order.length;
		setTheme(order[nextIndex]);
	}

	$: activeIcon =
		$themeStore === 'light' ? 'sun' : $themeStore === 'dark' ? 'moon' : ('desktop' as IconName);
</script>

<div
	class="theme-toggle"
	class:compact-mobile={compactMobile}
	role="radiogroup"
	aria-label="Color theme selector"
>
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
			<Icon name={icon} />
		</button>
	{/each}
</div>

{#if compactMobile}
	<button
		type="button"
		class="theme-cycle"
		on:click={cycleTheme}
		aria-label={`Color theme: ${$themeStore}. Switch theme`}
		title={`Theme: ${$themeStore} (click to switch)`}
	>
		<Icon name={activeIcon} />
	</button>
{/if}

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

	.theme-cycle {
		display: none;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		padding: 0;
		background-color: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		color: var(--color-text-muted);
		font-size: 0.85rem;
		cursor: pointer;
		flex-shrink: 0;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.theme-cycle:hover {
		background-color: var(--color-bg-hover);
		color: var(--color-text-primary);
		border-color: var(--color-border-hover);
	}

	@media (max-width: 640px) {
		.theme-toggle.compact-mobile {
			display: none;
		}

		.theme-cycle {
			display: inline-flex;
		}
	}
</style>
