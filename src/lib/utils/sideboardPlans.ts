import type { SideboardPlanEntry } from '$lib/types/lattice';

export function sumCardMap(map?: Record<string, number> | null): number {
	if (!map) return 0;
	return Object.values(map).reduce(
		(acc, qty) => acc + (Number.isFinite(qty) && qty > 0 ? qty : 0),
		0
	);
}

export function normalizePlanEntry(entry?: SideboardPlanEntry | null): {
	in: Record<string, number>;
	out: Record<string, number>;
	notes: string;
} {
	const inMap: Record<string, number> = {};
	const outMap: Record<string, number> = {};
	for (const [card, qty] of Object.entries(entry?.in || {})) {
		const trimmed = card.trim();
		const q = Math.floor(Number(qty));
		if (trimmed && Number.isFinite(q) && q > 0) {
			inMap[trimmed] = Math.min(15, q);
		}
	}
	for (const [card, qty] of Object.entries(entry?.out || {})) {
		const trimmed = card.trim();
		const q = Math.floor(Number(qty));
		if (trimmed && Number.isFinite(q) && q > 0) {
			outMap[trimmed] = Math.min(15, q);
		}
	}
	return {
		in: inMap,
		out: outMap,
		notes: String(entry?.notes || '').trim()
	};
}

export function isPlanEmpty(entry?: SideboardPlanEntry | null): boolean {
	const norm = normalizePlanEntry(entry);
	return (
		Object.keys(norm.in).length === 0 &&
		Object.keys(norm.out).length === 0 &&
		norm.notes.length === 0
	);
}

export function planBalanceDelta(entry?: SideboardPlanEntry | null): {
	inTotal: number;
	outTotal: number;
	balanced: boolean;
} {
	const inTotal = sumCardMap(entry?.in);
	const outTotal = sumCardMap(entry?.out);
	return { inTotal, outTotal, balanced: inTotal === outTotal };
}

export function upsertSideboardPlan(
	plans: Record<string, SideboardPlanEntry>,
	opponentSlug: string,
	entry: SideboardPlanEntry
): Record<string, SideboardPlanEntry> {
	const slug = opponentSlug.trim().toLowerCase();
	const next: Record<string, SideboardPlanEntry> = { ...plans };
	if (!slug) return next;
	const norm = normalizePlanEntry(entry);
	if (isPlanEmpty(norm)) {
		delete next[slug];
	} else {
		next[slug] = norm.notes ? norm : { in: norm.in, out: norm.out };
	}
	return next;
}
