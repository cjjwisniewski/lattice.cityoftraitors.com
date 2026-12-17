import type {
	FormatId,
	MatchRecord,
	PilotDecklist,
	QueuedMatch,
	TournamentRecord,
	UserProfile
} from '$lib/types/lattice';

const VALID_FORMATS = new Set<string>(['premodern', 'legacy', 'pauper', 'modern', 'vintage']);
const VALID_EVENT_TYPES = new Set<string>([
	'league',
	'challenge',
	'paper_local',
	'paper_major',
	'testing'
]);

const FORMULA_PREFIX_RE = /^(?:[\t\r]|[\s]*[=+\-@])/;

function csvEscape(value: unknown): string {
	let raw = value === null || value === undefined ? '' : String(value);
	if (raw.length > 0 && FORMULA_PREFIX_RE.test(raw)) {
		raw = `'${raw}`;
	}
	if (/[",\r\n]/.test(raw)) {
		return `"${raw.replace(/"/g, '""')}"`;
	}
	return raw;
}

function csvUnescapeFormulaGuard(value: string): string {
	if (value.startsWith("'") && value.length > 1 && FORMULA_PREFIX_RE.test(value.slice(1))) {
		return value.slice(1);
	}
	return value;
}

export function exportMatchesToCsv(matches: MatchRecord[]): string {
	const headers = [
		'played_utc',
		'format_id',
		'pilot_archetype_slug',
		'opponent_archetype_slug',
		'games_won',
		'games_lost',
		'draws',
		'on_play_g1',
		'won_g1',
		'event_type',
		'event_name',
		'round_number',
		'observed_opponent_cards',
		'pilot_notable_cards',
		'notes'
	];
	const lines = [headers.join(',')];
	for (const m of matches) {
		lines.push(
			[
				m.played_utc,
				m.format_id,
				m.pilot_archetype_slug,
				m.opponent_archetype_slug,
				m.games_won,
				m.games_lost,
				m.draws,
				m.on_play_g1 === null || m.on_play_g1 === undefined ? '' : String(m.on_play_g1),
				m.won_g1 === null || m.won_g1 === undefined ? '' : String(m.won_g1),
				m.event_type,
				m.event_name,
				m.round_number ?? '',
				(m.observed_opponent_cards || []).map((c) => c.name).join('; '),
				(m.pilot_notable_cards || []).map((c) => c.name).join('; '),
				m.notes || ''
			]
				.map(csvEscape)
				.join(',')
		);
	}
	return lines.join('\n');
}

export function buildFullLedgerJson(payload: {
	user: UserProfile | null;
	matches: MatchRecord[];
	decklists: PilotDecklist[];
	tournaments: TournamentRecord[];
}): string {
	return JSON.stringify(
		{
			exported_utc: new Date().toISOString(),
			schema_version: 1,
			profile: payload.user
				? {
						user_id: payload.user.user_id,
						display_name: payload.user.display_name,
						default_format: payload.user.default_format
					}
				: null,
			tournaments: payload.tournaments,
			decklists: payload.decklists,
			matches: payload.matches
		},
		null,
		2
	);
}

function parseCsvRows(text: string): string[][] {
	const rows: string[][] = [];
	let currentRow: string[] = [];
	let currentField = '';
	let inQuotes = false;

	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		const next = text[i + 1];
		if (inQuotes) {
			if (ch === '"' && next === '"') {
				currentField += '"';
				i += 1;
			} else if (ch === '"') {
				inQuotes = false;
			} else {
				currentField += ch;
			}
		} else if (ch === '"') {
			inQuotes = true;
		} else if (ch === ',') {
			currentRow.push(currentField.trim());
			currentField = '';
		} else if (ch === '\n' || ch === '\r') {
			if (ch === '\r' && next === '\n') i += 1;
			currentRow.push(currentField.trim());
			if (currentRow.some((cell) => cell.length > 0)) {
				rows.push(currentRow);
			}
			currentRow = [];
			currentField = '';
		} else {
			currentField += ch;
		}
	}
	if (currentField.length > 0 || currentRow.length > 0) {
		currentRow.push(currentField.trim());
		if (currentRow.some((cell) => cell.length > 0)) {
			rows.push(currentRow);
		}
	}
	return rows;
}

function parseOptionalBool(raw: string): boolean | null {
	const v = raw.trim().toLowerCase();
	if (!v) return null;
	if (['true', '1', 'yes', 'y', 'play', 'won', 'w'].includes(v)) return true;
	if (['false', '0', 'no', 'n', 'draw', 'lost', 'l'].includes(v)) return false;
	return null;
}

function deterministicClientId(parts: string[]): string {
	const input = parts.join('|').toLowerCase();
	let h1 = 0x811c9dc5;
	let h2 = 0x01000193;
	for (let i = 0; i < input.length; i++) {
		const c = input.charCodeAt(i);
		h1 = Math.imul(h1 ^ c, 0x01000193);
		h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
	}
	const hex = `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
	return `csv_${hex}`;
}

export interface CsvImportPreview {
	matches: QueuedMatch[];
	errors: Array<{ row: number; reason: string }>;
}

export function parseCsvMatches(
	text: string,
	defaultFormat: FormatId = 'premodern'
): CsvImportPreview {
	const rows = parseCsvRows(text);
	if (rows.length < 2) {
		return {
			matches: [],
			errors: [{ row: 1, reason: 'CSV must contain a header row and at least one data row.' }]
		};
	}

	const headerMap = new Map<string, number>();
	rows[0].forEach((h, idx) => {
		headerMap.set(
			h
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '_')
				.replace(/^_|_$/g, ''),
			idx
		);
	});

	const getCol = (row: string[], ...aliases: string[]): string => {
		for (const key of aliases) {
			const idx = headerMap.get(key);
			if (idx !== undefined && idx < row.length) {
				return csvUnescapeFormulaGuard(row[idx] ?? '');
			}
		}
		return '';
	};

	const matches: QueuedMatch[] = [];
	const errors: Array<{ row: number; reason: string }> = [];
	const nowIso = new Date().toISOString();

	for (let i = 1; i < rows.length; i++) {
		const row = rows[i];
		const lineNum = i + 1;

		const rawFmt = getCol(row, 'format_id', 'format').toLowerCase() || defaultFormat;
		if (!VALID_FORMATS.has(rawFmt)) {
			errors.push({ row: lineNum, reason: `Unknown format '${rawFmt}'.` });
			continue;
		}
		const pilotDeck = getCol(row, 'pilot_archetype_slug', 'pilot_deck', 'pilot', 'my_deck');
		const oppDeck = getCol(row, 'opponent_archetype_slug', 'opponent_deck', 'opponent', 'opp_deck');
		if (!pilotDeck || !oppDeck) {
			errors.push({ row: lineNum, reason: 'Missing pilot_deck or opponent_deck.' });
			continue;
		}

		let gw = parseInt(getCol(row, 'games_won', 'won', 'wins'), 10);
		let gl = parseInt(getCol(row, 'games_lost', 'lost', 'losses'), 10);
		let dr = parseInt(getCol(row, 'draws', 'draw') || '0', 10);
		const scoreCell = getCol(row, 'score', 'record', 'result');
		if ((isNaN(gw) || isNaN(gl)) && scoreCell) {
			const m = scoreCell.match(/^(\d+)\s*-\s*(\d+)(?:\s*-\s*(\d+))?$/);
			if (m) {
				gw = parseInt(m[1], 10);
				gl = parseInt(m[2], 10);
				dr = m[3] ? parseInt(m[3], 10) : 0;
			}
		}
		if (
			isNaN(gw) ||
			isNaN(gl) ||
			isNaN(dr) ||
			gw < 0 ||
			gw > 2 ||
			gl < 0 ||
			gl > 2 ||
			dr < 0 ||
			dr > 1
		) {
			errors.push({ row: lineNum, reason: 'Invalid score (expected 0-2 wins/losses, 0-1 draws).' });
			continue;
		}

		const rawEventType = getCol(row, 'event_type').toLowerCase() || 'testing';
		const eventType = (
			VALID_EVENT_TYPES.has(rawEventType) ? rawEventType : 'testing'
		) as QueuedMatch['event_type'];
		const eventName = getCol(row, 'event_name', 'event', 'tournament').slice(0, 120);
		const rawDate = getCol(row, 'played_utc', 'date', 'played_at');
		let playedUtc = nowIso;
		if (rawDate) {
			const parsedDate = new Date(rawDate.length === 10 ? `${rawDate}T12:00:00Z` : rawDate);
			if (!isNaN(parsedDate.getTime())) {
				playedUtc = parsedDate.toISOString();
			}
		}

		const rawRound = parseInt(getCol(row, 'round_number', 'round', 'rd'), 10);
		const roundNumber = !isNaN(rawRound) && rawRound >= 1 && rawRound <= 20 ? rawRound : null;
		const onPlayG1 = parseOptionalBool(getCol(row, 'on_play_g1', 'on_play', 'seat'));
		const wonG1 = parseOptionalBool(getCol(row, 'won_g1', 'g1'));
		const notes = getCol(row, 'notes', 'note').slice(0, 2000);
		const oppCards = getCol(row, 'observed_opponent_cards', 'opp_cards')
			.split(';')
			.map((s) => s.trim())
			.filter(Boolean)
			.map((name) => ({ name, game_seen: 'both' as const }));
		const pilotCards = getCol(row, 'pilot_notable_cards', 'my_cards')
			.split(';')
			.map((s) => s.trim())
			.filter(Boolean)
			.map((name) => ({ name, game_seen: 'both' as const }));

		const clientId = deterministicClientId([
			String(lineNum),
			rawFmt,
			playedUtc,
			pilotDeck,
			oppDeck,
			`${gw}-${gl}-${dr}`,
			eventName,
			String(roundNumber ?? '')
		]);

		matches.push({
			client_id: clientId,
			format_id: rawFmt as FormatId,
			pilot_archetype_slug: pilotDeck,
			opponent_archetype_slug: oppDeck,
			games_won: gw,
			games_lost: gl,
			draws: dr,
			on_play_g1: onPlayG1,
			won_g1: wonG1,
			event_type: eventType,
			event_name: eventName,
			round_number: roundNumber,
			observed_opponent_cards: oppCards,
			pilot_notable_cards: pilotCards,
			notes,
			played_utc: playedUtc,
			queued_at: nowIso
		});
	}

	return { matches, errors };
}
