<script lang="ts">
	import { browser } from '$app/environment';
	import Icon, { type IconName } from '$lib/components/brand/Icon.svelte';
	import type { BannerData } from '$lib/types/lattice';

	export let bannerData: BannerData | null = null;

	const DISMISS_KEY = 'lattice_banner_dismissed';
	let dismissed = false;

	$: dismissKey = bannerData
		? `${bannerData.type || 'info'}:${bannerData.updated_utc || ''}:${bannerData.message || ''}`
		: '';

	$: if (bannerData?.message && browser) {
		let savedDismissed: string | null = null;
		try {
			savedDismissed = window.localStorage.getItem(DISMISS_KEY);
		} catch {
			savedDismissed = null;
		}
		dismissed = savedDismissed === dismissKey;
	}

	function dismiss(): void {
		dismissed = true;
		if (browser && dismissKey) {
			try {
				window.localStorage.setItem(DISMISS_KEY, dismissKey);
			} catch {
				// ignore storage errors
			}
		}
	}

	$: show = Boolean(
		bannerData &&
		bannerData.enabled &&
		bannerData.message &&
		bannerData.message.trim() &&
		!dismissed
	);

	$: bannerType = bannerData?.type || 'info';
	let iconName: IconName = 'circle-info';
	$: iconName =
		bannerType === 'error'
			? 'circle-exclamation'
			: bannerType === 'warning'
				? 'triangle-exclamation'
				: 'circle-info';
</script>

{#if show && bannerData}
	<div class="banner banner-{bannerType}" role="alert">
		<div class="banner-content">
			<div class="banner-message">
				<Icon name={iconName} size="1.1rem" />
				<span>{bannerData.message}</span>
			</div>
			<button type="button" class="dismiss-btn" on:click={dismiss} aria-label="Dismiss banner">
				<Icon name="xmark" />
			</button>
		</div>
	</div>
{/if}

<style>
	.banner {
		position: relative;
		width: 100%;
		padding: 0.75rem 1rem;
		z-index: 1001;
		display: flex;
		justify-content: center;
		align-items: center;
		transition:
			background-color var(--transition-normal),
			border-color var(--transition-normal),
			color var(--transition-normal);
		box-shadow: var(--shadow-sm);
		border-bottom: 1px solid var(--color-border);
	}

	.banner-content {
		width: 100%;
		max-width: var(--container-max);
		display: flex;
		justify-content: center;
		align-items: center;
		position: relative;
		padding: 0 2rem;
	}

	.banner-message {
		font-weight: 600;
		font-size: 0.9rem;
		text-align: center;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		line-height: 1.4;
	}

	.dismiss-btn {
		position: absolute;
		right: 0;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		color: currentColor;
		opacity: 0.7;
		transition: opacity var(--transition-fast);
	}

	.dismiss-btn:hover {
		opacity: 1;
	}

	.banner-info {
		background:
			linear-gradient(0deg, var(--color-primary-alpha), var(--color-primary-alpha)),
			var(--color-bg-elevated);
		border-bottom-color: var(--color-primary-border);
		color: var(--color-primary);
	}

	.banner-warning {
		background:
			linear-gradient(0deg, var(--color-warning-bg), var(--color-warning-bg)),
			var(--color-bg-elevated);
		border-bottom-color: var(--color-warning-border);
		color: var(--color-warning);
	}

	.banner-error {
		background:
			linear-gradient(0deg, var(--color-error-bg), var(--color-error-bg)), var(--color-bg-elevated);
		border-bottom-color: var(--color-error-border);
		color: var(--color-error);
	}

	@media (max-width: 768px) {
		.banner-content {
			padding: 0 1.5rem;
		}
		.banner-message {
			font-size: 0.85rem;
		}
	}
</style>
