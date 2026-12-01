<script lang="ts">
	import { onMount } from 'svelte';
	import { API_BASE_URL, createApiToken, fetchApiTokens, revokeApiToken } from '$lib/api';
	import { pushToast } from '$lib/stores/app';
	import type { ApiTokenItem } from '$lib/types/lattice';

	let tokens: ApiTokenItem[] = [];
	let label = '';
	let createdPlaintext = '';
	let copied = false;
	let loading = false;

	async function loadTokens() {
		loading = true;
		try {
			const res = await fetchApiTokens();
			tokens = res.tokens || [];
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to load API tokens', 'error');
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		loadTokens();
	});

	async function handleCreate() {
		if (!label.trim()) return;
		try {
			const res = await createApiToken(label.trim());
			createdPlaintext = res.token;
			copied = false;
			label = '';
			await loadTokens();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Could not create token', 'error');
		}
	}

	async function handleRevoke(tokenId: string) {
		try {
			await revokeApiToken(tokenId);
			pushToast('Token revoked', 'success');
			await loadTokens();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Revoke failed', 'error');
		}
	}

	async function copySecret() {
		await navigator.clipboard.writeText(createdPlaintext);
		copied = true;
	}

	$: mcpSnippet = JSON.stringify(
		{
			mcpServers: {
				lattice: {
					type: 'http',
					url: `${API_BASE_URL}/mcp`,
					headers: {
						Authorization: 'Bearer lat_live_YOUR_TOKEN'
					}
				}
			}
		},
		null,
		2
	);
</script>

<section class="surface-card card">
	<div class="head">
		<div>
			<h2>Remote MCP API Tokens (<span class="mono">lat_live_...</span>)</h2>
			<p class="sub">
				Use personal Bearer tokens to connect Claude Desktop, Cursor, or mobile AI clients to
				<span class="mono">{API_BASE_URL}/mcp</span>.
			</p>
		</div>
	</div>

	<form class="create-row" on:submit|preventDefault={handleCreate}>
		<input
			type="text"
			class="inp"
			bind:value={label}
			placeholder="Token label (e.g. Claude Desktop)"
			maxlength="64"
			required
		/>
		<button type="submit" class="btn-pri">Generate Token</button>
	</form>

	{#if createdPlaintext}
		<div class="secret-box">
			<div class="secret-title">Copy this token now — it will not be shown again:</div>
			<div class="secret-row">
				<code class="mono secret-val">{createdPlaintext}</code>
				<button type="button" class="btn-sec" on:click={copySecret}>
					{copied ? 'Copied' : 'Copy'}
				</button>
				<button
					type="button"
					class="btn-sec"
					on:click={() => (createdPlaintext = '')}
				>
					Dismiss
				</button>
			</div>
		</div>
	{/if}

	{#if loading && tokens.length === 0}
		<p class="muted">Loading tokens…</p>
	{:else if tokens.length === 0}
		<p class="muted">No active MCP API tokens.</p>
	{:else}
		<table class="tok-table">
			<thead>
				<tr>
					<th>Label</th>
					<th>Prefix</th>
					<th>Last Used</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each tokens as tok (tok.token_id)}
					<tr>
						<td>{tok.label}</td>
						<td class="mono">{tok.token_prefix}…</td>
						<td class="mono">{tok.last_used_utc ? tok.last_used_utc.slice(0, 10) : 'Never'}</td>
						<td class="act-col">
							<button
								type="button"
								class="btn-danger"
								on:click={() => handleRevoke(tok.token_id)}
							>
								Revoke
							</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}

	<details class="snippet-details">
		<summary>MCP Client Config Snippet (5 Tools Exposed)</summary>
		<pre class="snippet mono">{mcpSnippet}</pre>
	</details>
</section>

<style>
	.card {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}
	h2 {
		margin: 0;
		font-size: 1rem;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}
	.create-row {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.inp {
		flex: 1;
		min-width: 220px;
		height: 36px;
		padding: 0 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.secret-box {
		padding: 0.75rem;
		border-radius: var(--radius-sm);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
	}
	.secret-title {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-etherium);
		margin-bottom: 0.4rem;
	}
	.secret-row {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-wrap: wrap;
	}
	.secret-val {
		flex: 1;
		font-size: 0.78rem;
		word-break: break-all;
	}
	.tok-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.84rem;
	}
	th,
	td {
		text-align: left;
		padding: 0.45rem 0.5rem;
		border-bottom: 1px solid var(--color-border-light);
	}
	th {
		font-size: 0.72rem;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}
	.act-col {
		text-align: right;
	}
	.btn-pri,
	.btn-sec,
	.btn-danger {
		height: 34px;
		padding: 0 0.8rem;
		border-radius: var(--radius-sm);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.btn-danger {
		height: 28px;
		padding: 0 0.55rem;
		border: 1px solid var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
		font-size: 0.76rem;
	}
	.snippet-details summary {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		cursor: pointer;
	}
	.snippet {
		margin: 0.5rem 0 0;
		padding: 0.7rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
		font-size: 0.75rem;
		overflow-x: auto;
	}
	.muted {
		margin: 0;
		font-size: 0.82rem;
		color: var(--color-text-muted);
	}
</style>
