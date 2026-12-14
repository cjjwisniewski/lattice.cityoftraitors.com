import type {
	MajorEventRecord,
	MatchRecord,
	MetagameEntry,
	PilotDecklist,
	TournamentRecord
} from '$lib/types/lattice';
import { matchOutcome } from '$lib/utils/metrics';

export interface CreateTournamentPayload {
	formMode: 'active' | 'completed';
	name: string;
	eventType: MatchRecord['event_type'];
	majorEventId: string;
	pilotArchetypeSlug: string;
	pilotDecklistId: string;
	location: string;
	eventDate: string;
	notes: string;
}

export const EVENT_TYPE_OPTIONS: Array<{ value: MatchRecord['event_type']; label: string }> = [
	{ value: 'paper_local', label: 'Paper Local' },
	{ value: 'paper_major', label: 'Paper Major' },
	{ value: 'league', label: 'MTGO League' },
	{ value: 'challenge', label: 'MTGO Challenge' },
	{ value: 'testing', label: 'Testing' }
];

export function eventTypeLabel(t: MatchRecord['event_type']): string {
	return EVENT_TYPE_OPTIONS.find((opt) => opt.value === t)?.label ?? 'Testing';
}

export function resolveDecklistForArchetype(
	archetypeSlug: string,
	currentDecklistId: string,
	decklists: PilotDecklist[]
): string {
	if (!archetypeSlug) return '';
	if (
		currentDecklistId &&
		decklists.some((d) => d.decklist_id === currentDecklistId && d.archetype_slug === archetypeSlug)
	) {
		return currentDecklistId;
	}
	const match =
		decklists.find((d) => d.archetype_slug === archetypeSlug && d.is_active) ??
		decklists.find((d) => d.archetype_slug === archetypeSlug) ??
		null;
	return match?.decklist_id ?? '';
}

export function resolveMajorEventName(
	meId: string | null | undefined,
	majorEvents: MajorEventRecord[]
): string | null {
	if (!meId) return null;
	return majorEvents.find((m) => m.major_event_id === meId)?.name ?? meId;
}

export function resolveTournamentDeckDisplay(
	trn: TournamentRecord,
	attached: MatchRecord[],
	allDecklists: PilotDecklist[],
	allMeta: MetagameEntry[]
): { label: string; isVersioned: boolean; inferred: boolean } | null {
	const explicitDl = trn.pilot_decklist_id
		? (allDecklists.find((d) => d.decklist_id === trn.pilot_decklist_id) ?? null)
		: null;
	let slug = trn.pilot_archetype_slug || explicitDl?.archetype_slug || '';
	let inferred = false;
	if (!slug && attached.length > 0) {
		const distinct = Array.from(
			new Set(attached.map((m) => m.pilot_archetype_slug).filter(Boolean))
		);
		if (distinct.length === 1) {
			slug = distinct[0];
			inferred = true;
		}
	}
	if (!slug && !explicitDl) return null;
	const archName =
		allMeta.find((m) => m.archetype_slug === slug)?.canonical_name || slug || 'Custom Deck';
	if (explicitDl) {
		return {
			label: `${archName} (${explicitDl.version_label})`,
			isVersioned: true,
			inferred: false
		};
	}
	return { label: archName, isVersioned: false, inferred };
}

export function recomputeDemoStats(
	list: TournamentRecord[],
	allMatches: MatchRecord[]
): TournamentRecord[] {
	return list.map((trn) => {
		const attached = allMatches.filter((m) => m.tournament_id === trn.tournament_id);
		let wins = 0;
		let losses = 0;
		let draws = 0;
		for (const m of attached) {
			const out = matchOutcome(m.games_won, m.games_lost, m.draws);
			if (out === 'win') wins += 1;
			else if (out === 'loss') losses += 1;
			else draws += 1;
		}
		const total = wins + losses + draws;
		return {
			...trn,
			stats: {
				wins,
				losses,
				draws,
				total_matches: total,
				win_rate: total > 0 ? Number((wins / total).toFixed(4)) : null
			}
		};
	});
}
