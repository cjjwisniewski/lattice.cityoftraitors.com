<script lang="ts">
	import { onMount } from 'svelte';
	import { API_BASE_URL, createApiToken, fetchApiTokens, revokeApiToken } from '$lib/api';
	import McpSetupGuide from '$lib/components/account/McpSetupGuide.svelte';
	import Icon from '$lib/components/brand/Icon.svelte';
	import ConfirmActionButton from '$lib/components/ui/ConfirmActionButton.svelte';
	import { pushToast } from '$lib/stores/app';
	import type { ApiTokenItem } from '$lib/types/lattice';
	import { copyTextWithToast } from '$lib/utils/clipboard';

	export let tokenCount = 0;

	const mcpEndpointUrl = `${API_BASE_URL}/mcp`;

	let tokens: ApiTokenItem[] = [];
	let label = 'Gemini CLI';
	let loading = false;
	let creating = false;
	let newlyMintedToken: string | null = null;
	let newlyMintedTokenId: string | null = null;
	let copiedUrl = false;
	let copiedConfig = false;

	$: tokenCount = tokens.length;
	$: activeTokenPlaceholder = newlyMintedToken || '<YOUR_LATTICE_TOKEN>';

	async function loadTokens(): Promise<void> {
		loading = true;
		try {
			const res = await fetchApiTokens();
			tokens = res.tokens || [];
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to load MCP tokens', 'error');
		} finally {
			loading = false;
		}
	}

	async function handleCreate(): Promise<void> {
		if (!label.trim()) return;
		creating = true;
		try {
			const res = await createApiToken(label.trim());
			newlyMintedToken = res.token;
			newlyMintedTokenId = res.token_id;
			pushToast('MCP token created. Copy it now before leaving this page.', 'success');
			await loadTokens();
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Token creation failed', 'error');
		} finally {
			creating = false;
		}
	}

	async function handleRevoke(tokenId: string): Promise<void> {
		try {
			await revokeApiToken(tokenId);
			if (tokenId === newlyMintedTokenId) {
				newlyMintedToken = null;
				newlyMintedTokenId = null;
			}
			pushToast('MCP token revoked', 'info');
			await loadTokens();
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Revocation failed', 'error');
		}
	}

	async function handleCopyEndpoint(): Promise<void> {
		if (await copyTextWithToast(mcpEndpointUrl, 'MCP endpoint URL copied to clipboard')) {
			copiedUrl = true;
			setTimeout(() => (copiedUrl = false), 2000);
		}
	}

	async function handleCopyConfig(snippet: string): Promise<void> {
		if (await copyTextWithToast(snippet, 'MCP config JSON copied to clipboard')) {
			copiedConfig = true;
			setTimeout(() => (copiedConfig = false), 2000);
		}
	}

	onMount(loadTokens);
</script>

<section class="surface-card panel-card">
	<div class="section-title-row">
		<div class="head">
			<h2><Icon name="key" className="title-icon" /> MCP API Integration</h2>
			<p class="sub">
				Connect Gemini CLI, Antigravity, Claude Desktop, Cursor, or OpenCode to your Lattice match
				log via Model Context Protocol.
			</p>
		</div>
	</div>

	<div class="endpoint-box">
		<div class="endpoint-meta">
			<span class="endpoint-lbl mono">MCP Server Endpoint</span>
			<span class="badge badge-primary">Streamable HTTP · Bearer Auth</span>
		</div>
		<div class="endpoint-row">
			<code class="endpoint-url mono">{mcpEndpointUrl}</code>
			<button type="button" class="btn-sec sm copy-url-btn" on:click={handleCopyEndpoint}>
				<Icon name={copiedUrl ? 'check' : 'copy'} />
				{copiedUrl ? 'Copied' : 'Copy URL'}
			</button>
		</div>
	</div>

	<div class="create-row">
		<input
			type="text"
			class="input"
			bind:value={label}
			placeholder="Token label (e.g. Gemini CLI)"
			aria-label="MCP token label"
		/>
		<button type="button" class="btn-pri" disabled={creating} on:click={handleCreate}>
			{creating ? 'Generating…' : 'Generate Token'}
		</button>
	</div>

	{#if newlyMintedToken}
		<div class="minted-box" role="alert">
			<div class="minted-top">
				<strong>New Token (shown once):</strong>
				<button
					type="button"
					class="btn-sec sm"
					on:click={() =>
						copyTextWithToast(newlyMintedToken || '', 'MCP token copied to clipboard')}
				>
					<Icon name="copy" />
					Copy Token
				</button>
			</div>
			<code class="mono">{newlyMintedToken}</code>
		</div>
	{/if}

	{#if loading}
		<p class="muted">Loading tokens…</p>
	{:else if tokens.length === 0}
		<p class="muted">No active MCP tokens issued yet.</p>
	{:else}
		<div class="table-wrap">
			<table class="data-table">
				<thead>
					<tr>
						<th>Label</th>
						<th>Prefix</th>
						<th>Created</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each tokens as tok (tok.token_id)}
						<tr>
							<td>{tok.label}</td>
							<td class="mono">{tok.token_prefix}…</td>
							<td class="mono">{new Date(tok.created_utc).toLocaleDateString()}</td>
							<td class="act-col">
								<ConfirmActionButton
									size="sm"
									label="Revoke"
									icon={null}
									confirmLabel="Confirm?"
									resetKey={tok.token_id}
									onConfirm={() => handleRevoke(tok.token_id)}
								/>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	<McpSetupGuide
		{mcpEndpointUrl}
		{activeTokenPlaceholder}
		{copiedConfig}
		onCopyConfig={handleCopyConfig}
	/>
</section>

<style>
	.head {
		min-width: 0;
	}

	.head h2 :global(.title-icon) {
		color: var(--color-primary);
		font-size: 0.95rem;
	}

	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}

	.endpoint-box {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.75rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}

	.endpoint-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.endpoint-lbl {
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}

	.endpoint-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem;
	}

	.endpoint-url {
		font-size: 0.82rem;
		color: var(--color-text-primary);
		word-break: break-all;
		min-width: 0;
	}

	.copy-url-btn {
		flex-shrink: 0;
	}

	.create-row {
		display: flex;
		gap: 0.55rem;
	}

	.create-row .input {
		flex: 1;
	}

	.minted-box {
		padding: 0.75rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.minted-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 0.84rem;
	}

	.minted-box code {
		word-break: break-all;
		font-size: 0.78rem;
	}

	.muted {
		margin: 0;
		font-size: 0.84rem;
		color: var(--color-text-muted);
	}

	.act-col {
		text-align: right;
	}

	@media (max-width: 640px) {
		.endpoint-row {
			flex-direction: column;
			align-items: stretch;
		}
		.copy-url-btn {
			min-height: 36px;
			width: 100%;
		}
		.create-row {
			flex-direction: column;
		}
		.create-row :global(.btn-pri) {
			width: 100%;
		}
		.act-col :global(button) {
			min-height: 36px;
		}
	}
</style>
