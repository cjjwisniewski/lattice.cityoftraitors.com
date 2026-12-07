<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLoginUrl } from '$lib/api';
	import Logo from '$lib/components/brand/Logo.svelte';
	import { enterDemoMode } from '$lib/stores/app';

	const DISCORD_INVITE_URL = 'https://discord.gg/a5Kyrfekxd';

	const ERROR_MESSAGES: Record<string, string> = {
		server_required:
			'Membership in the City of Traitors Discord server is required to sign in to Lattice.',
		access_denied: 'Access denied. You do not hold the required Discord role to sign in.',
		invalid_state: 'Your sign-in session expired or was invalid. Please try again.',
		no_code: 'Authorization code was missing from the Discord callback. Please try again.',
		discord_api_error: 'Communication error with Discord. Please try again in a moment.',
		callback_failed:
			'An unexpected error occurred during Discord authentication. Please try again.',
		invalid_user: 'Could not verify a valid Discord account ID. Please try again.'
	};

	$: errorCode = $page.url.searchParams.get('error');
	$: errorMessage = errorCode
		? (ERROR_MESSAGES[errorCode] ?? 'Authentication failed. Please try signing in again.')
		: null;

	function startDemo(): void {
		enterDemoMode();
		goto('/demo');
	}
</script>

<svelte:head>
	<title>Login | Lattice</title>
</svelte:head>

<div class="login-container">
	<div class="login-box">
		<div class="login-logo">
			<Logo size="4rem" />
		</div>
		<h1>Welcome to Lattice</h1>
		<p class="subtitle">Competitive matchup telemetry for Premodern &amp; Legacy.</p>

		{#if errorMessage}
			<div class="error" role="alert">
				<div>{errorMessage}</div>
				{#if errorCode === 'server_required'}
					<a href={DISCORD_INVITE_URL} target="_blank" rel="noopener noreferrer" class="join-btn">
						<i class="fa-brands fa-discord" aria-hidden="true"></i>
						<span>Join City of Traitors Discord</span>
					</a>
				{/if}
			</div>
		{/if}

		<a href={getLoginUrl('/')} class="login-button">
			<i class="fa-brands fa-discord" aria-hidden="true"></i>
			Login with Discord
		</a>

		<div class="demo-divider"><span>or explore without signing in</span></div>

		<button type="button" class="demo-button" on:click={startDemo}>
			<i class="fa-solid fa-flask" aria-hidden="true"></i>
			Try Interactive Demo (No Login Required)
		</button>
		<p class="demo-hint">
			Explore a seeded Premodern &amp; Legacy lattice, inspect versioned 75-card decklists, and test
			quick match logging locally.
		</p>
		<a href="/" class="back-link">← Back to Lattice</a>
	</div>
</div>

<style>
	.login-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: calc(100vh - 4rem);
		padding: 2rem;
		background: transparent;
		animation: fadeIn 0.35s ease-out;
	}

	.login-box {
		background-color: var(--color-bg-elevated);
		padding: 2rem;
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
		text-align: center;
		max-width: 410px;
		width: 100%;
		margin-bottom: 2rem;
		border: 1px solid var(--color-border);
		border-top: 2px solid var(--color-primary);
	}

	.login-logo {
		margin-bottom: 1.25rem;
		color: var(--color-primary);
		display: flex;
		justify-content: center;
	}

	.login-box h1 {
		margin: 0;
		font-size: 1.65rem;
		font-weight: 700;
		letter-spacing: -0.025em;
		color: var(--color-text-primary);
	}

	.subtitle {
		color: var(--color-text-secondary);
		font-size: 0.92rem;
		margin: 0.4rem 0 1.5rem;
	}

	.login-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.65rem;
		height: 42px;
		padding: 0 1.4rem;
		background-color: var(--color-discord);
		color: var(--color-text-on-discord);
		text-decoration: none;
		border-radius: var(--radius-sm);
		font-weight: 600;
		font-size: 0.92rem;
		transition: background-color var(--transition-fast);
		width: 100%;
		border: 1px solid var(--color-discord-hover);
		cursor: pointer;
	}

	.login-button:hover {
		background-color: var(--color-discord-hover);
		text-decoration: none;
	}

	.login-button i {
		font-size: 1.1rem;
	}

	.error {
		background-color: var(--color-error-bg);
		border: 1px solid var(--color-error-border);
		color: var(--color-error);
		padding: 0.85rem 1rem;
		border-radius: var(--radius-sm);
		margin: 1rem 0;
		font-size: 0.86rem;
		line-height: 1.45;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.65rem;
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

	.demo-divider {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 1.25rem 0 1rem;
		color: var(--color-text-muted);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.demo-divider::before,
	.demo-divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--color-border);
	}

	.demo-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		height: 42px;
		padding: 0 1.2rem;
		background: var(--color-etherium-bg);
		color: var(--color-etherium);
		border: 1px solid var(--color-etherium-border);
		border-radius: var(--radius-sm);
		font-weight: 600;
		font-size: 0.88rem;
		width: 100%;
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}

	.demo-button:hover {
		background: var(--color-etherium);
		border-color: var(--color-etherium);
		color: var(--color-text-on-etherium);
	}

	.demo-hint {
		margin: 0.65rem 0 0;
		font-size: 0.78rem;
		color: var(--color-text-muted);
		line-height: 1.45;
	}

	.back-link {
		display: inline-block;
		margin-top: 1rem;
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--color-text-secondary);
		text-decoration: none;
	}

	.back-link:hover {
		color: var(--color-primary);
		text-decoration: underline;
	}

	@media (max-width: 480px) {
		.login-container {
			padding: 1rem;
		}

		.login-box {
			padding: 1.5rem 1.15rem;
		}

		.login-box h1 {
			font-size: 1.35rem;
		}
	}
</style>
