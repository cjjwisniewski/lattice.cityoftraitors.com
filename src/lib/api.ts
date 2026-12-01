import { clearAuthSession, getSessionToken } from '$lib/stores/auth';
import type {
	ApiTokenItem,
	CanonicalArchetype,
	CompactCard,
	FormatId,
	MatchRecord,
	MatchupDiagnosis,
	MatrixResponse,
	MetagameSnapshot,
	PilotDecklist,
	QueuedMatch,
	UnmappedArchetype,
	UserProfile,
	ViewMode
} from '$lib/types/lattice';
import type { FlushBatchResult } from '$lib/offline/outbox';

export const API_BASE_URL = (
	import.meta.env.VITE_API_BASE_URL || 'https://lattice.azure-api.net'
).replace(/\/+$/, '');

export class ApiError extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export async function apiFetch<T>(
	path: string,
	options: RequestInit = {},
	requireAuth = true
): Promise<T> {
	const headers = new Headers(options.headers || {});
	if (!headers.has('Content-Type') && options.body) {
		headers.set('Content-Type', 'application/json');
	}
	const token = getSessionToken();
	if (token) {
		headers.set('Authorization', `Bearer ${token}`);
	} else if (requireAuth) {
		throw new ApiError(401, 'Authentication required.');
	}

	const response = await fetch(`${API_BASE_URL}${path}`, {
		...options,
		headers
	});

	if (response.status === 401 && requireAuth) {
		clearAuthSession();
		throw new ApiError(401, 'Session expired. Please sign in again.');
	}

	if (!response.ok) {
		const errBody = await response.json().catch(() => ({}));
		throw new ApiError(
			response.status,
			errBody.message || errBody.error || `API request failed (${response.status})`
		);
	}

	return response.json() as Promise<T>;
}

export function getLoginUrl(redirectPath = '/'): string {
	const safe = redirectPath.startsWith('/') ? redirectPath : '/';
	return `${API_BASE_URL}/auth/login?state=${encodeURIComponent(safe)}`;
}

export async function logoutSession(): Promise<void> {
	try {
		await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
	} finally {
		clearAuthSession();
	}
}

export async function fetchUserInfo(): Promise<UserProfile> {
	return apiFetch<UserProfile>('/api/userinfo');
}

export async function updateUserPreferences(patch: {
	default_format?: FormatId;
	active_decklists?: Record<string, string>;
}): Promise<UserProfile> {
	return apiFetch<UserProfile>('/api/userinfo', {
		method: 'PATCH',
		body: JSON.stringify(patch)
	});
}

export async function fetchMetagame(
	format: FormatId,
	timeframe: 'last_2_weeks' | 'last_2_months' | 'major_events' = 'last_2_months'
): Promise<MetagameSnapshot> {
	return apiFetch<MetagameSnapshot>(
		`/api/meta?format=${encodeURIComponent(format)}&timeframe=${encodeURIComponent(timeframe)}`,
		{},
		false
	);
}

export async function fetchCardDictionary(
	format?: FormatId
): Promise<{ updated_utc: string | null; cards: CompactCard[] }> {
	const q = format ? `?format=${encodeURIComponent(format)}` : '';
	return apiFetch<{ updated_utc: string | null; cards: CompactCard[] }>(
		`/api/cards${q}`,
		{},
		false
	);
}

export async function fetchMatrix(params: {
	format: FormatId;
	scope: ViewMode;
	smoothed: boolean;
	last_n_matches?: number | null;
	timeframe?: string | null;
	event_name?: string | null;
	macro?: string | null;
}): Promise<MatrixResponse> {
	const qs = new URLSearchParams({
		format: params.format,
		scope: params.scope,
		smoothed: String(params.smoothed)
	});
	if (params.last_n_matches) qs.set('last_n_matches', String(params.last_n_matches));
	if (params.timeframe) qs.set('timeframe', params.timeframe);
	if (params.event_name) qs.set('event_name', params.event_name);
	if (params.macro && params.macro !== 'all') qs.set('macro', params.macro);
	return apiFetch<MatrixResponse>(`/api/matrix?${qs.toString()}`);
}

export async function fetchMatchupDiagnosis(params: {
	format: FormatId;
	pilot_deck: string;
	opponent_deck: string;
	min_sample?: number;
}): Promise<MatchupDiagnosis> {
	const qs = new URLSearchParams({
		format: params.format,
		pilot_deck: params.pilot_deck,
		opponent_deck: params.opponent_deck,
		min_sample: String(params.min_sample ?? 10)
	});
	return apiFetch<MatchupDiagnosis>(`/api/matchup?${qs.toString()}`);
}

export async function logSingleMatch(
	payload: Omit<QueuedMatch, 'queued_at'>
): Promise<{ deduplicated: boolean; match: MatchRecord }> {
	return apiFetch<{ deduplicated: boolean; match: MatchRecord }>('/api/matches', {
		method: 'POST',
		body: JSON.stringify(payload)
	});
}

export async function logMatchBatch(matches: QueuedMatch[]): Promise<FlushBatchResult> {
	return apiFetch<FlushBatchResult>('/api/matches', {
		method: 'POST',
		body: JSON.stringify({ matches })
	});
}

export async function updateMatch(
	matchId: string,
	patch: Partial<{
		games_won: number;
		games_lost: number;
		draws: number;
		on_play_g1: boolean | null;
		notes: string;
	}>
): Promise<{ match: MatchRecord }> {
	return apiFetch<{ match: MatchRecord }>('/api/matches', {
		method: 'PATCH',
		body: JSON.stringify({ match_id: matchId, ...patch })
	});
}

export async function deleteMatch(matchId: string): Promise<{ deleted: boolean }> {
	return apiFetch<{ deleted: boolean }>(`/api/matches?match_id=${encodeURIComponent(matchId)}`, {
		method: 'DELETE'
	});
}

export async function fetchDecklists(format?: FormatId): Promise<{ decklists: PilotDecklist[] }> {
	const q = format ? `?format=${encodeURIComponent(format)}` : '';
	return apiFetch<{ decklists: PilotDecklist[] }>(`/api/decklists${q}`);
}

export async function createDecklist(payload: {
	format_id: FormatId;
	archetype_slug: string;
	version_label: string;
	raw_decklist?: string;
	maindeck?: Record<string, number>;
	sideboard?: Record<string, number>;
	parent_decklist_id?: string | null;
	is_active?: boolean;
}): Promise<{ decklist: PilotDecklist }> {
	return apiFetch<{ decklist: PilotDecklist }>('/api/decklists', {
		method: 'POST',
		body: JSON.stringify(payload)
	});
}

export async function updateDecklist(payload: {
	decklist_id: string;
	version_label?: string;
	is_active?: boolean;
	sideboard_plans?: Record<string, { in?: Record<string, number>; out?: Record<string, number> }>;
}): Promise<{ decklist: PilotDecklist }> {
	return apiFetch<{ decklist: PilotDecklist }>('/api/decklists', {
		method: 'PATCH',
		body: JSON.stringify(payload)
	});
}

export async function deleteDecklist(decklistId: string): Promise<{ deleted: boolean }> {
	return apiFetch<{ deleted: boolean }>(
		`/api/decklists?decklist_id=${encodeURIComponent(decklistId)}`,
		{ method: 'DELETE' }
	);
}

export async function fetchApiTokens(): Promise<{ tokens: ApiTokenItem[] }> {
	return apiFetch<{ tokens: ApiTokenItem[] }>('/api/tokens');
}

export async function createApiToken(label: string): Promise<{
	token_id: string;
	label: string;
	token_prefix: string;
	token: string;
	created_utc: string;
	notice: string;
}> {
	return apiFetch('/api/tokens', {
		method: 'POST',
		body: JSON.stringify({ label })
	});
}

export async function revokeApiToken(tokenId: string): Promise<{ revoked: boolean }> {
	return apiFetch<{ revoked: boolean }>(`/api/tokens?token_id=${encodeURIComponent(tokenId)}`, {
		method: 'DELETE'
	});
}

export async function fetchAdminArchetypes(format?: FormatId): Promise<{
	archetypes: CanonicalArchetype[];
	unmapped: UnmappedArchetype[];
}> {
	const q = format ? `?format=${encodeURIComponent(format)}` : '';
	return apiFetch(`/api/admin/archetypes${q}`);
}

export async function mapAdminAlias(payload: {
	action: 'map_alias' | 'create_archetype';
	format_id: FormatId;
	target_slug?: string;
	alias?: string;
	mtgtop8_id?: number;
	unmapped_row_key?: string;
	slug?: string;
	canonical_name?: string;
	macro_archetype?: string;
}): Promise<Record<string, unknown>> {
	return apiFetch('/api/admin/archetypes', {
		method: 'POST',
		body: JSON.stringify(payload)
	});
}

export async function triggerAdminMetaSync(formats: FormatId[]): Promise<Record<string, unknown>> {
	return apiFetch('/api/admin/sync-meta', {
		method: 'POST',
		body: JSON.stringify({ formats, timeframes: ['last_2_months'] })
	});
}

export async function fetchBanner(): Promise<import('./types/lattice').BannerData> {
	return apiFetch('/api/banner');
}

export async function updateAdminBanner(payload: {
	message: string;
	type: import('./types/lattice').BannerType;
	enabled: boolean;
}): Promise<import('./types/lattice').BannerData> {
	return apiFetch('/api/admin/banner', {
		method: 'POST',
		body: JSON.stringify(payload)
	});
}

export async function fetchAdminOverview(): Promise<
	import('./types/lattice').AdminOverviewResponse
> {
	return apiFetch('/api/admin/overview');
}
