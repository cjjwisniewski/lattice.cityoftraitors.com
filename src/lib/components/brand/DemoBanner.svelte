<script lang="ts">
	import { getLoginUrl } from '$lib/api';
</script>

<div class="demo-banner" role="region" aria-label="Demo mode notice">
	<div class="demo-inner">
		<div class="demo-left">
			<span class="demo-tag mono">DEMO</span>
			<span class="demo-text">
				Viewing sample Premodern testing data · Changes stay local in your browser
			</span>
		</div>
		<a class="demo-login" href={getLoginUrl('/')}>
			<i class="fa-brands fa-discord" aria-hidden="true"></i>
			<span>Sign in with Discord</span>
		</a>
	</div>
</div>

<style>
	.demo-banner {
		background: var(--color-etherium-bg);
		border-bottom: 1px solid var(--color-etherium-border);
		min-height: 38px;
		display: flex;
		align-items: center;
	}
	.demo-inner {
		max-width: 1540px;
		width: 100%;
		margin: 0 auto;
		padding: 0.35rem 1rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.demo-left {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-size: 0.82rem;
	}
	.demo-tag {
		font-size: 0.68rem;
		font-weight: 600;
		padding: 0.1rem 0.4rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
		letter-spacing: 0.05em;
	}
	.demo-text {
		color: var(--color-text-secondary);
	}
	.demo-login {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-primary);
	}
</style>
