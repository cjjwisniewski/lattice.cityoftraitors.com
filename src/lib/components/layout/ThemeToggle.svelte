<script lang="ts">
	import { themeStore, toggleTheme } from '$lib/stores/app';
</script>

<button
	type="button"
	class="theme-btn"
	on:click={toggleTheme}
	title={$themeStore === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
	aria-label={$themeStore === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
>
	<i class={$themeStore === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'} aria-hidden="true"></i>
</button>

<style>
	.theme-btn {
		height: 34px;
		width: 34px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}
	.theme-btn:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
		color: var(--color-text-primary);
	}
</style>
