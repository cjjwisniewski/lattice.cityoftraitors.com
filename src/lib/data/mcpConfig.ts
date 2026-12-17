export type ClientTab = 'gemini' | 'claude' | 'cursor';

export interface McpToolDoc {
	name: string;
	params: string;
	description: string;
}

export const MCP_TOOLS: McpToolDoc[] = [
	{
		name: 'get_metagame_snapshot',
		params: 'format, timeframe?',
		description:
			'Retrieve scraped MTGTop8 metagame shares, macro-archetype breakdowns, and staple card inclusion rates.'
	},
	{
		name: 'get_performance_matrix',
		params:
			'format, scope?, smoothed?, last_n_matches?, event_name?, tournament_id?, major_event_id?',
		description:
			'Compute matchup win rates, Field-Weighted Performance (P_field), Field Coverage %, and Pilot Execution Deltas.'
	},
	{
		name: 'list_tournaments',
		params: 'format?, status?',
		description:
			'List your active and completed tournaments with computed W-L-D records and shared Major Events.'
	},
	{
		name: 'manage_tournament',
		params:
			'action, format?, tournament_id?, name?, event_type?, status?, pilot_deck?, pilot_decklist_id?, major_event_id?, event_date?, location?, notes?',
		description:
			'Start a live tournament session, update tournament metadata, or end an active event.'
	},
	{
		name: 'log_match_result',
		params:
			'format, pilot_deck, opponent_deck, games_won, games_lost, draws?, on_play_g1?, won_g1?, observed_opponent_cards?, pilot_notable_cards?, decklist_version?, event_type?, event_name?, tournament_id?, round_number?, notes?, client_id?',
		description:
			'Log a competitive MTG match result with canonical archetype/card resolution and idempotent dual-table indexing.'
	},
	{
		name: 'update_match_result',
		params:
			'match_id, games_won?, games_lost?, draws?, on_play_g1?, won_g1?, opponent_deck?, event_type?, event_name?, tournament_id?, round_number?, observed_opponent_cards?, pilot_notable_cards?, notes?',
		description: 'Update an existing logged match across personal and community tables.'
	},
	{
		name: 'delete_match_result',
		params: 'match_id',
		description: 'Delete a logged match from personal and community tables.'
	},
	{
		name: 'diagnose_matchup',
		params: 'format, pilot_deck, opponent_deck, min_sample?, tournament_id?, major_event_id?',
		description:
			'Retrieve chronological match history, play/draw and Game 1 vs. post-board splits, active sideboard plan, decklist inclusion deltas, and opponent tech vulnerability.'
	},
	{
		name: 'analyze_card_impact',
		params: 'format, pilot_deck?, opponent_deck?, card_name?, min_sample?',
		description:
			'Evaluate win-rate deltas across pilot decklist revisions (Package Delta guarded) and observed opponent tech cards.'
	},
	{
		name: 'get_decklists',
		params: 'format?, archetype?, active_only?',
		description: 'List your saved 75-card decklist revisions, package diffs, and sideboard plans.'
	},
	{
		name: 'get_sideboard_plan',
		params: 'format, pilot_deck, opponent_deck, decklist_id?',
		description:
			'Retrieve your active or specified decklist +In / -Out sideboard plan and notes for a matchup.'
	}
];

export function getMcpConfigHeader(client: ClientTab): string {
	if (client === 'gemini') return 'Gemini CLI / Antigravity (~/.gemini/settings.json)';
	if (client === 'claude') return 'Claude Desktop (claude_desktop_config.json)';
	return 'Cursor / OpenCode (.cursor/mcp.json)';
}

export function buildMcpConfigSnippet(
	client: ClientTab,
	endpointUrl: string,
	tokenPlaceholder: string
): string {
	if (client === 'gemini') {
		return JSON.stringify(
			{
				mcpServers: {
					lattice: {
						httpUrl: endpointUrl,
						headers: { Authorization: `Bearer ${tokenPlaceholder}` }
					}
				}
			},
			null,
			2
		);
	}
	if (client === 'claude') {
		return JSON.stringify(
			{
				mcpServers: {
					lattice: {
						command: 'npx',
						args: [
							'mcp-remote',
							endpointUrl,
							'--header',
							`Authorization: Bearer ${tokenPlaceholder}`
						]
					}
				}
			},
			null,
			2
		);
	}
	return JSON.stringify(
		{
			mcpServers: {
				lattice: {
					url: endpointUrl,
					headers: { Authorization: `Bearer ${tokenPlaceholder}` }
				}
			}
		},
		null,
		2
	);
}
