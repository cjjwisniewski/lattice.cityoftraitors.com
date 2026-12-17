import { del, get, set } from 'idb-keyval';

const CACHE_KEY_PREFIX = 'lattice_read_cache_v1';

let activeCacheScope = 'anon';
const memoryCacheByScope = new Map<string, Map<string, unknown>>();

function hasIndexedDb(): boolean {
	return typeof indexedDB !== 'undefined';
}

function fullKey(scope: string, key: string): string {
	return `${CACHE_KEY_PREFIX}:${scope}:${key}`;
}

function indexKey(scope: string): string {
	return `${CACHE_KEY_PREFIX}:${scope}:__keys__`;
}

export function getReadCacheUserScope(): string {
	return activeCacheScope;
}

export function setReadCacheUserScope(userId: string | null | undefined): void {
	const cleaned = typeof userId === 'string' && userId.trim() ? userId.trim() : 'anon';
	activeCacheScope = cleaned;
}

export async function writeUserCache<T>(
	key: string,
	value: T,
	expectedScope?: string
): Promise<void> {
	const scope = activeCacheScope;
	if (!scope || scope === 'anon') return;
	if (expectedScope && expectedScope !== scope) return;
	let scopeMap = memoryCacheByScope.get(scope);
	if (!scopeMap) {
		scopeMap = new Map();
		memoryCacheByScope.set(scope, scopeMap);
	}
	scopeMap.set(key, value);

	if (!hasIndexedDb()) return;
	try {
		if (activeCacheScope !== scope) return;
		await set(fullKey(scope, key), value);
		const existingKeys = (await get<string[]>(indexKey(scope))) ?? [];
		if (!existingKeys.includes(key)) {
			await set(indexKey(scope), [...existingKeys, key]);
		}
	} catch {
		// Fallback remains in memoryCacheByScope
	}
}

export async function readUserCache<T>(key: string): Promise<T | null> {
	const scope = activeCacheScope;
	if (!scope || scope === 'anon') return null;
	const mem = memoryCacheByScope.get(scope)?.get(key);
	if (hasIndexedDb()) {
		try {
			const val = await get<T>(fullKey(scope, key));
			if (val !== undefined) return val;
		} catch {
			// Fall back to memory
		}
	}
	return mem !== undefined ? (mem as T) : null;
}

export async function clearUserReadCache(userId?: string | null): Promise<void> {
	const scope = typeof userId === 'string' && userId.trim() ? userId.trim() : activeCacheScope;
	if (!scope || scope === 'anon') return;
	memoryCacheByScope.delete(scope);
	if (!hasIndexedDb()) return;
	try {
		const keys = (await get<string[]>(indexKey(scope))) ?? [];
		await Promise.all(keys.map((k) => del(fullKey(scope, k))));
		await del(indexKey(scope));
	} catch {
		// Ignore IndexedDB cleanup errors
	}
}
