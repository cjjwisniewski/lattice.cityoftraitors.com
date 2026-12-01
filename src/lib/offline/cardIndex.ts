import { get, set } from 'idb-keyval';
import type { CompactCard, FormatId } from '$lib/types/lattice';
import { normalizeCardName } from '$lib/utils/decklist';

const CARD_INDEX_KEY = 'lattice_card_dictionary_v1';

interface CachedDictionary {
	updated_utc: string | null;
	cards: CompactCard[];
}

let memoryCards: CompactCard[] = [];

export async function getCachedCardDictionary(): Promise<CompactCard[]> {
	if (memoryCards.length > 0) return memoryCards;
	if (typeof indexedDB === 'undefined') return memoryCards;
	try {
		const cached = await get<CachedDictionary>(CARD_INDEX_KEY);
		if (cached && Array.isArray(cached.cards)) {
			memoryCards = cached.cards;
			return memoryCards;
		}
	} catch {
		// ignore IDB read failure
	}
	return memoryCards;
}

export async function saveCachedCardDictionary(
	cards: CompactCard[],
	updatedUtc: string | null
): Promise<void> {
	memoryCards = cards;
	if (typeof indexedDB === 'undefined') return;
	try {
		await set(CARD_INDEX_KEY, { updated_utc: updatedUtc, cards });
	} catch {
		// ignore IDB quota issues
	}
}

export function searchCardIndex(
	cards: CompactCard[],
	query: string,
	format?: FormatId,
	limit = 8
): CompactCard[] {
	const norm = normalizeCardName(query);
	if (!norm) return [];

	const prefixMatches: CompactCard[] = [];
	const containsMatches: CompactCard[] = [];

	for (const card of cards) {
		if (format && Array.isArray(card.f) && card.f.length > 0 && !card.f.includes(format)) {
			continue;
		}
		const cardNorm = card.norm || normalizeCardName(card.n);
		if (cardNorm.startsWith(norm)) {
			prefixMatches.push(card);
		} else if (cardNorm.includes(norm)) {
			containsMatches.push(card);
		}
		if (prefixMatches.length >= limit) break;
	}

	return [...prefixMatches, ...containsMatches].slice(0, limit);
}
