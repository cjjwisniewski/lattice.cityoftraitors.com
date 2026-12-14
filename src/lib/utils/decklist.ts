import type { CompactCard, PackageDiff } from '$lib/types/lattice';

const DECK_LINE_RE = /^(?:(sb|sideboard)\s*[:\-]?\s*)?(\d+)\s*x?\s+(.+?)\s*$/i;
const SET_SUFFIX_RE = /\s+\([A-Z0-9]{2,6}\)\s*[A-Za-z0-9-]*(?:\s+\*[FE]\*)?\s*$/i;

export function countDeckCards(cards: Record<string, number> | null | undefined): number {
	if (!cards) return 0;
	return Object.values(cards).reduce((a, b) => a + b, 0);
}

export function normalizeCardName(raw: string): string {
	return raw
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '');
}

export interface ParsedDecklistResult {
	maindeck: Record<string, number>;
	sideboard: Record<string, number>;
	maindeckCount: number;
	sideboardCount: number;
	unresolvedCards: string[];
}

export function parsePlaintextDecklist(
	rawText: string,
	cards: CompactCard[] = []
): ParsedDecklistResult {
	const index = new Map<string, CompactCard>();
	for (const card of cards) {
		const norm = card.norm || normalizeCardName(card.n);
		if (norm) index.set(norm, card);
		if (card.n.includes(' // ')) {
			const front = normalizeCardName(card.n.split(' // ', 1)[0]);
			if (front && !index.has(front)) index.set(front, card);
		}
	}

	const maindeck: Record<string, number> = {};
	const sideboard: Record<string, number> = {};
	const unresolvedCards: string[] = [];
	let inSideboard = false;
	let sawMain = false;

	for (const rawLine of (rawText || '').split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line) {
			if (sawMain) inSideboard = true;
			continue;
		}
		const lower = line.toLowerCase();
		if (lower === 'deck' || lower === 'main' || lower === 'maindeck' || lower === 'main deck') {
			inSideboard = false;
			continue;
		}
		if (/^sideboard\s*[:\-]?\s*$/i.test(line)) {
			inSideboard = true;
			continue;
		}

		const match = line.match(DECK_LINE_RE);
		if (!match) continue;
		const qty = Number.parseInt(match[2], 10);
		if (!Number.isFinite(qty) || qty <= 0) continue;

		const cleaned = match[3].replace(SET_SUFFIX_RE, '').trim();
		let canonical = cleaned;
		if (index.size > 0) {
			const norm = normalizeCardName(cleaned);
			const hit =
				index.get(norm) ??
				(cleaned.includes('//')
					? index.get(normalizeCardName(cleaned.split('//', 1)[0]))
					: undefined);
			if (hit) {
				canonical = hit.n;
			} else if (!unresolvedCards.includes(cleaned)) {
				unresolvedCards.push(cleaned);
			}
		}

		if (match[1] || inSideboard) {
			sideboard[canonical] = (sideboard[canonical] || 0) + qty;
		} else {
			maindeck[canonical] = (maindeck[canonical] || 0) + qty;
			sawMain = true;
		}
	}

	return {
		maindeck,
		sideboard,
		maindeckCount: countDeckCards(maindeck),
		sideboardCount: countDeckCards(sideboard),
		unresolvedCards
	};
}

export function computeLocalDiff(
	parentMain: Record<string, number>,
	parentSide: Record<string, number>,
	nextMain: Record<string, number>,
	nextSide: Record<string, number>
): PackageDiff {
	const addedMain: Record<string, number> = {};
	const removedMain: Record<string, number> = {};
	const addedSide: Record<string, number> = {};
	const removedSide: Record<string, number> = {};

	const mainKeys = new Set([...Object.keys(parentMain), ...Object.keys(nextMain)]);
	for (const card of [...mainKeys].sort()) {
		const delta = (nextMain[card] || 0) - (parentMain[card] || 0);
		if (delta > 0) addedMain[card] = delta;
		else if (delta < 0) removedMain[card] = Math.abs(delta);
	}

	const sideKeys = new Set([...Object.keys(parentSide), ...Object.keys(nextSide)]);
	for (const card of [...sideKeys].sort()) {
		const delta = (nextSide[card] || 0) - (parentSide[card] || 0);
		if (delta > 0) addedSide[card] = delta;
		else if (delta < 0) removedSide[card] = Math.abs(delta);
	}

	const changedCards = [
		...new Set([
			...Object.keys(addedMain),
			...Object.keys(removedMain),
			...Object.keys(addedSide),
			...Object.keys(removedSide)
		])
	].sort();

	const parts: string[] = [];
	for (const [c, q] of Object.entries(addedMain)) parts.push(`+${q} ${c}`);
	for (const [c, q] of Object.entries(removedMain)) parts.push(`-${q} ${c}`);
	for (const [c, q] of Object.entries(addedSide)) parts.push(`+${q} ${c} (SB)`);
	for (const [c, q] of Object.entries(removedSide)) parts.push(`-${q} ${c} (SB)`);

	return {
		added: { main: addedMain, side: addedSide },
		removed: { main: removedMain, side: removedSide },
		changed_cards: changedCards,
		is_package: changedCards.length >= 2,
		package_id: 'preview',
		summary: parts.length ? parts.join(', ') : 'No card changes',
		computed_utc: new Date().toISOString()
	};
}

export function formatMtgoPlaintext(
	maindeck: Record<string, number>,
	sideboard: Record<string, number>
): string {
	const mainLines = Object.entries(maindeck)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([name, qty]) => `${qty} ${name}`);
	const sideLines = Object.entries(sideboard)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([name, qty]) => `${qty} ${name}`);
	if (sideLines.length === 0) return mainLines.join('\n');
	return [...mainLines, '', 'Sideboard', ...sideLines].join('\n');
}
