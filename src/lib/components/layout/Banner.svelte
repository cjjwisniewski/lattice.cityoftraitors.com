<script lang="ts">
	import { browser } from '$app/environment';
	import type { BannerData } from '$lib/types/lattice';

	export let bannerData: BannerData | null = null;

	const DISMISS_KEY = 'lattice_banner_dismissed';
	let dismissedMessage: string | null = null;

	if (browser) {
		try {
			dismissedMessage = window.localStorage.getItem(DISMISS_KEY);
		} catch {
			dismissedMessage = null;
		}
	}

	function dismiss(): void {
		if (!bannerData) return;
		dismissedMessage = bannerData.message;
		if (browser) {
			try {
				window.localStorage.setItem(DISMISS_KEY, bannerData.message);
			} catch {
				// ignore storage errors
			}
		}
	}

	$: show = Boolean(
		bannerData &&
		bannerData.enabled &&
		bannerData.message &&
		bannerData.message.trim().length > 0 &&
		dismissedMessage !== bannerData.message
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
	<div class="banner banner-{bannerType}" role="region" aria-label="Site Announcement">
		<div class="banner-content">
			<div class="banner-message">
				<i class={`fa-solid ${iconClass}`} aria-hidden="true"></i>
				<span>{bannerData.message}</span>
			</div>
			<button
				type="button"
				class="banner-dismiss"
				on:click={dismiss}
				aria-label="Dismiss announcement"
				title="Dismiss"
			>
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
			</button>
		</div>
	</div>
{/if}

<style>
	.banner {
		width: 100%;
		padding: 0.7rem 1rem;
		border-bottom: 1px solid;
		font-size: 0.86rem;
		animation: bannerSlideDown 0.25s ease;
	}

	@keyframes bannerSlideDown {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.banner-info {
		background: var(--color-etherium-bg);
		border-color: var(--color-etherium-border);
		color: var(--color-etherium);
	}

	.banner-warning {
		background: var(--color-warning-bg);
		border-color: var(--color-warning);
		color: var(--color-warning);
	}

	.banner-error {
		background: var(--color-error-bg);
		border-color: var(--color-error);
		color: var(--color-error);
	}

	.banner-content {
		max-width: 1540px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.banner-message {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		flex: 1;
		font-weight: 500;
		color: var(--color-text-primary);
	}

	.banner-message i {
		font-size: 1rem;
		flex-shrink: 0;
	}

	.banner-info .banner-message i {
		color: var(--color-etherium);
	}

	.banner-warning .banner-message i {
		color: var(--color-warning);
	}

	.banner-error .banner-message i {
		color: var(--color-error);
	}

	.banner-dismiss {
		background: none;
		border: none;
		color: var(--color-text-secondary);
		cursor: pointer;
		padding: 0.25rem;
		border-radius: var(--radius-xs);
		display: flex;
		align-items: center;
		justify-content: center;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
		flex-shrink: 0;
	}

	.banner-dismiss:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
	}
</style>
