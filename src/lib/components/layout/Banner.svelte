<script lang="ts">
	import { browser } from '$app/environment';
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
	$: iconClass =
		bannerType === 'error'
			? 'fa-circle-exclamation'
			: bannerType === 'warning'
				? 'fa-triangle-exclamation'
				: 'fa-circle-info';
</script>

{#if show && bannerData}
	<div class="banner banner-{bannerType}" role="alert">
		<div class="banner-content">
			<div class="banner-message">
				<i class={`fa-solid ${iconClass}`} aria-hidden="true"></i>
				<span>{bannerData.message}</span>
			</div>
			<button type="button" class="dismiss-btn" on:click={dismiss} aria-label="Dismiss banner">
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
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
		transition: all var(--transition-normal);
		box-shadow: var(--shadow-sm);
		border-bottom: 1px solid rgba(0, 0, 0, 0.1);
	}

	.banner-content {
		width: 100%;
		max-width: 1540px;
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

	.banner-message i {
		font-size: 1.1rem;
		flex-shrink: 0;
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
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}

	.banner-warning {
		background: var(--color-warning);
		color: var(--color-text-on-warning);
	}

	.banner-error {
		background: var(--color-error);
		color: var(--color-text-on-error);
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
