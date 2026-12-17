export type FormatId = 'premodern' | 'legacy' | 'pauper' | 'modern' | 'vintage';
export type ActiveFormatId = 'premodern' | 'legacy';
export type MacroArchetype = 'aggro' | 'control' | 'combo';
export type ViewMode = 'personal' | 'community' | 'delta';
export type ConfidenceTier = 'low' | 'medium' | 'high';
export type DeltaStatus = 'leak' | 'edge' | 'neutral' | 'insufficient_data';

export interface UserProfile {
	user_id: string;
	username?: string;
	display_name: string;
	avatar_url: string;
	default_format: FormatId;
	active_decklists: Record<string, string>;
	role: 'user' | 'admin';
	is_admin: boolean;
}

export interface CardInclusion {
	card: string;
	inclusion_pct: number;
	avg_copies: number;
	main_avg: number;
	side_avg: number;
	sample_size: number;
}

export interface MetagameEntry {
	archetype_slug: string;
	canonical_name: string;
	macro_archetype: MacroArchetype;
	meta_share_pct: number;
	deck_count: number;
	card_inclusions: CardInclusion[];
}

export interface MetagameSnapshot {
	format: FormatId;
	timeframe: 'last_2_weeks' | 'last_2_months' | 'major_events';
	source: string;
	total_decks_sampled: number;
	scraped_utc: string | null;
	macro_breakdown: Record<MacroArchetype, number>;
	entries: MetagameEntry[];
}

export interface MatrixColumn {
	archetype_slug: string;
	canonical_name: string;
	macro_archetype: MacroArchetype;
	meta_share_pct: number;
}

export interface MatrixCell {
	wins: number;
	losses: number;
	draws: number;
	total: number;
	raw_wr: number | null;
	smoothed_wr: number | null;
	display_wr: number | null;
	confidence_tier: ConfidenceTier;
	community_wins: number;
	community_losses: number;
	community_total: number;
	community_wr: number | null;
	delta_pilot: number | null;
	delta_status: DeltaStatus;
}

export interface FieldPerformanceSummary {
	p_field: number | null;
	raw_win_rate: number | null;
	field_coverage_pct: number;
	uncovered_field_pct: number;
	execution_spread: number | null;
	total_matches: number;
	record: { wins: number; losses: number; draws: number };
}

export interface MatrixRow {
	pilot_archetype_slug: string;
	canonical_name: string;
	macro_archetype: MacroArchetype;
	active_decklist_id: string | null;
	active_version_label: string | null;
	summary: FieldPerformanceSummary;
	cells: Record<string, MatrixCell>;
}

export interface RoomMetaEntry {
	archetype_slug: string;
	canonical_name: string;
	macro_archetype: MacroArchetype;
	count: number;
	share_pct: number;
}

export interface RoomMetaSummary {
	major_event_id: string;
	name: string;
	event_date?: string | null;
	location?: string | null;
	total_matches: number;
	unique_pilots: number;
	opponent_breakdown: RoomMetaEntry[];
}

export interface MatrixResponse {
	format: FormatId;
	scope: ViewMode;
	smoothed: boolean;
	major_event_id?: string | null;
	room_meta?: RoomMetaSummary | null;
	meta_scraped_utc: string | null;
	kpis: FieldPerformanceSummary;
	columns: MatrixColumn[];
	rows: MatrixRow[];
}

export interface ObservedCardTag {
	name: string;
	game_seen: 'g1' | 'postboard' | 'both';
}

export interface MatchRecord {
	row_key?: string;
	match_id: string;
	client_id: string;
	format_id: FormatId;
	pilot_archetype_slug: string;
	pilot_decklist_id: string | null;
	opponent_archetype_slug: string;
	games_won: number;
	games_lost: number;
	draws: number;
	on_play_g1: boolean | null;
	won_g1?: boolean | null;
	event_type: 'league' | 'challenge' | 'paper_local' | 'paper_major' | 'testing';
	event_name: string;
	tournament_id?: string | null;
	major_event_id?: string | null;
	round_number?: number | null;
	observed_opponent_cards: ObservedCardTag[];
	pilot_notable_cards: ObservedCardTag[];
	notes: string;
	played_utc: string;
}

export interface MatchEditPatch {
	games_won: number;
	games_lost: number;
	draws: number;
	on_play_g1: boolean | null;
	won_g1?: boolean | null;
	event_type: MatchRecord['event_type'];
	event_name: string;
	round_number: number | null;
	observed_opponent_cards: ObservedCardTag[];
	pilot_notable_cards: ObservedCardTag[];
	notes: string;
}

export interface QueuedMatch {
	client_id: string;
	format_id: FormatId;
	pilot_archetype_slug: string;
	pilot_decklist_id?: string | null;
	opponent_archetype_slug: string;
	games_won: number;
	games_lost: number;
	draws: number;
	on_play_g1: boolean | null;
	won_g1?: boolean | null;
	event_type: 'league' | 'challenge' | 'paper_local' | 'paper_major' | 'testing';
	event_name: string;
	tournament_id?: string | null;
	major_event_id?: string | null;
	round_number?: number | null;
	observed_opponent_cards: ObservedCardTag[];
	pilot_notable_cards?: ObservedCardTag[];
	notes: string;
	played_utc: string;
	queued_at: string;
}

export interface InclusionDeltaItem {
	type: 'single' | 'package';
	cards: string[];
	label: string;
	confounded: boolean;
	with_cohort: { wins: number; total: number; win_rate: number };
	without_cohort: { wins: number; total: number; win_rate: number };
	delta_inclusion: number;
}

export interface NemesisDeltaItem {
	card_name: string;
	seen_cohort: { wins: number; total: number; win_rate: number };
	unseen_cohort: { wins: number; total: number; win_rate: number };
	delta_nemesis: number;
}

export interface SideboardPlanEntry {
	in?: Record<string, number>;
	out?: Record<string, number>;
	notes?: string;
}

export interface ActiveSideboardPlan {
	decklist_id: string;
	version_label: string;
	in: Record<string, number>;
	out: Record<string, number>;
	notes?: string;
}

export interface CardImpactResponse {
	format: FormatId;
	pilot_archetype_slug: string | null;
	opponent_archetype_slug: string | null;
	card_name_filter: string | null;
	min_sample: number;
	matches_evaluated: number;
	inclusion_deltas: InclusionDeltaItem[];
	nemesis_deltas: NemesisDeltaItem[];
}

export interface MatchupDiagnosis {
	format: FormatId;
	pilot_archetype: { slug: string; canonical_name: string; macro_archetype: MacroArchetype };
	opponent_archetype: { slug: string; canonical_name: string; macro_archetype: MacroArchetype };
	summary: {
		wins: number;
		losses: number;
		draws: number;
		total: number;
		raw_win_rate: number | null;
		smoothed_win_rate: number | null;
		confidence_tier: ConfidenceTier;
		community_win_rate: number | null;
		community_total: number;
		delta_pilot: number | null;
		delta_status: DeltaStatus;
	};
	play_draw_and_conversion: {
		match_win_rate: number | null;
		game_win_rate: number | null;
		conversion_ratio: number | null;
		two_zero_wins: number;
		two_one_wins: number;
		on_play: { wins: number; total: number; win_rate: number | null };
		on_draw: { wins: number; total: number; win_rate: number | null };
		delta_play_draw: number | null;
		game1?: { wins: number; total: number; win_rate: number | null };
		postboard?: { wins: number; total: number; win_rate: number | null };
	};
	inclusion_deltas: InclusionDeltaItem[];
	nemesis_deltas: NemesisDeltaItem[];
	sideboard_plan?: ActiveSideboardPlan | null;
	match_history: MatchRecord[];
}

export interface PackageDiff {
	added: { main: Record<string, number>; side: Record<string, number> };
	removed: { main: Record<string, number>; side: Record<string, number> };
	changed_cards: string[];
	is_package: boolean;
	package_id: string;
	summary: string;
	computed_utc: string;
}

export interface PilotDecklist {
	decklist_id: string;
	user_id: string;
	format_id: FormatId;
	archetype_slug: string;
	version_label: string;
	parent_decklist_id: string | null;
	maindeck: Record<string, number>;
	sideboard: Record<string, number>;
	package_diff: PackageDiff | null;
	sideboard_plans: Record<string, SideboardPlanEntry>;
	moxfield_url?: string | null;
	is_active: boolean;
	created_utc: string;
	unresolved_cards?: string[];
}

export interface MoxfieldImportResponse {
	moxfield_id: string;
	moxfield_url: string;
	deck_name: string;
	moxfield_format: string;
	maindeck: Record<string, number>;
	sideboard: Record<string, number>;
	plaintext: string;
	unresolved_cards: string[];
}

export type TournamentStatus = 'active' | 'completed';

export interface TournamentStats {
	wins: number;
	losses: number;
	draws: number;
	total_matches: number;
	win_rate: number | null;
}

export interface MajorEventRecord {
	major_event_id: string;
	format_id: FormatId;
	name: string;
	event_date?: string | null;
	location?: string | null;
	notes?: string | null;
	created_utc?: string | null;
	created_by?: string | null;
}

export interface TournamentRecord {
	tournament_id: string;
	user_id: string;
	format_id: FormatId;
	name: string;
	event_type: MatchRecord['event_type'];
	status: TournamentStatus;
	pilot_archetype_slug?: string | null;
	pilot_decklist_id?: string | null;
	major_event_id?: string | null;
	event_date: string;
	location: string;
	notes: string;
	started_utc: string;
	ended_utc: string | null;
	stats: TournamentStats;
}

export interface ApiTokenItem {
	token_id: string;
	label: string;
	token_prefix: string;
	created_utc: string;
	last_used_utc: string;
}

export interface CompactCard {
	o: string;
	n: string;
	norm: string;
	m: string;
	t: string;
	f: string[];
}

export interface CanonicalArchetype {
	format_id: FormatId;
	slug: string;
	canonical_name: string;
	macro_archetype: MacroArchetype;
	mtgtop8_ids: number[];
	aliases: string[];
	is_active: boolean;
}

export interface UnmappedArchetype {
	format_id: FormatId;
	row_key: string;
	raw_name: string;
	mtgtop8_id: number;
	macro_archetype: MacroArchetype;
	meta_share_pct: number;
	timeframe: string;
	last_seen_utc: string;
	status: string;
}

export type BannerType = 'info' | 'warning' | 'error';

export interface BannerData {
	message: string;
	type: BannerType;
	enabled: boolean;
	updated_utc: string | null;
}

export interface AdminOverviewStats {
	total_users: number;
	total_matches: number;
	matches_by_format: Record<string, number>;
	total_decklists: number;
	active_tokens: number;
	scraped_decklists: number;
	unmapped_pending: number;
	queue_depth: number;
	poison_depth: number;
	last_meta_sync_utc: string | null;
}

export interface AdminUserSummary {
	user_id: string;
	display_name: string;
	avatar_url: string;
	role: 'admin' | 'user' | string;
	is_admin: boolean;
	default_format: FormatId | string;
	match_count: number;
	decklist_count: number;
	active_token_count: number;
	created_utc: string | null;
	last_login_utc: string | null;
}

export interface AdminOverviewResponse {
	stats: AdminOverviewStats;
	users: AdminUserSummary[];
}
