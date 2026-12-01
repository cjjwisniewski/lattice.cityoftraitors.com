<script lang="ts">
	import { page } from '$app/stores';
	import { getLoginUrl } from '$lib/api';
	import Logo from '$lib/components/brand/Logo.svelte';

	const DISCORD_INVITE_URL = 'https://discord.gg/a5Kyrfekxd';

	const ERROR_MESSAGES: Record<string, string> = {
		server_required:
			'Membership in the City of Traitors Discord server is required to sign in to Lattice.',
		access_denied:
			'Access denied. You do not hold the required Discord role to sign in.',
		invalid_state:
			'Your sign-in session expired or was invalid. Please try again.',
		no_code:
			'Authorization code was missing from the Discord callback. Please try again.',
		discord_api_error:
			'Communication error with Discord. Please try again in a moment.',
		callback_failed:
			'An unexpected error occurred during Discord authentication. Please try again.',
		invalid_user:
			'Could not verify a valid Discord account ID. Please try again.'
	};

	$: errorCode = $page.url.searchParams.get('error');
	$: errorMessage = errorCode
		? (ERROR_MESSAGES[errorCode] ?? 'Authentication failed. Please try signing in again.')
		: null;
</script>

<div class="login-wrap">
	<section class="surface-card login-card">
		<div class="logo-box">
			<Logo size="56px" />
		</div>
		<h1>Lattice</h1>
		<p class="sub">Competitive matchup telemetry for Premodern and Legacy</p>

		{#if errorMessage}
			<div class="err-box" role="alert">
				<div>{errorMessage}</div>
				{#if errorCode === 'server_required'}
					<a
						href={DISCORD_INVITE_URL}
						target="_blank"
						rel="noopener noreferrer"
						class="join-btn"
					>
						<i class="fa-brands fa-discord" aria-hidden="true"></i>
						<span>Join City of Traitors Discord</span>
					</a>
				{/if}
			</div>
		{/if}

		<a href={getLoginUrl('/')} class="discord-btn">
			<i class="fa-brands fa-discord" aria-hidden="true"></i>
			<span>Continue with Discord</span>
		</a>

		<p class="gate-hint">
			Sign-in is open to members of the City of Traitors Discord. The interactive demo is open to
			everyone.
		</p>

		<a href="/demo" class="demo-link">Explore Interactive Demo</a>
	</section>
</div>

<style>
	.login-wrap {
		padding: 3rem 1rem;
		display: flex;
		justify-content: center;
	}
	.login-card {
		width: 100%;
		max-width: 420px;
		padding: 2rem 1.5rem;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}
	.logo-box {
		color: var(--color-primary);
	}
	h1 {
		margin: 0;
		font-size: 1.45rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.sub {
		margin: 0;
		font-size: 0.88rem;
		color: var(--color-text-secondary);
	}
	.err-box {
		width: 100%;
		padding: 0.7rem 0.75rem;
		border-radius: var(--radius-xs);
		background: var(--color-error-bg);
		border: 1px solid var(--color-error-border);
		color: var(--color-error);
		font-size: 0.82rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
	}
	.join-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.45rem 0.85rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-error-border);
		color: var(--color-text-primary);
		font-size: 0.8rem;
		font-weight: 600;
		text-decoration: none;
	}
	.join-btn:hover {
		background: var(--color-bg-hover);
		text-decoration: none;
	}
	.discord-btn {
		width: 100%;
		height: 40px;
		margin-top: 0.4rem;
		border-radius: var(--radius-sm);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.9rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		text-decoration: none;
	}
	.discord-btn:hover {
		background: var(--color-primary-dark);
		text-decoration: none;
	}
	.gate-hint {
		margin: 0;
		font-size: 0.76rem;
		line-height: 1.4;
		color: var(--color-text-muted);
	}
	.demo-link {
		font-size: 0.84rem;
		color: var(--color-text-secondary);
		margin-top: 0.2rem;
	}
</style>
