import { derived, get, writable, type Readable } from 'svelte/store';
import type { UserProfile } from '$lib/types/lattice';
import { setOutboxUserScope } from '$lib/offline/outbox';
import { clearUserReadCache, setReadCacheUserScope } from '$lib/offline/readCache';
import { demoModeStore, exitDemoMode, resetSessionAppState } from '$lib/stores/app';
import { sanitizeInternalPath } from '$lib/utils/metrics';

// TODO(security): Static Azure Storage $web + cross-origin APIM (lattice.azure-api.net) requires client-held Bearer JWTs;
// migrating to HttpOnly SameSite cookies requires a same-origin BFF/custom-domain proxy in front of APIM.
export const TOKEN_STORAGE_KEY = 'lattice_auth_token';
export const CACHED_USER_STORAGE_KEY = 'lattice_cached_user';

let inMemoryToken: string | null = null;

export const userStore = writable<UserProfile | null>(null);
export const authCheckedStore = writable<boolean>(false);
export const isAuthenticatedStore = writable<boolean>(false);

let _isDemoSession: Readable<boolean> | null = null;
export const isDemoSessionStore: Readable<boolean> = {
	subscribe(run, invalidate) {
		if (!_isDemoSession) {
			_isDemoSession = derived(
				[demoModeStore, isAuthenticatedStore],
				([$demo, $auth]) => $demo && !$auth
			);
		}
		return _isDemoSession.subscribe(run, invalidate);
	}
};

function decodeBase64Url(segment: string): string {
	const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
	const padding = (4 - (normalized.length % 4)) % 4;
	return atob(`${normalized}${'='.repeat(padding)}`);
}

export function parseJwtExp(token: string): number | null {
	try {
		const parts = token.split('.');
		if (parts.length !== 3) return null;
		const payload = JSON.parse(decodeBase64Url(parts[1])) as { exp?: unknown };
		return typeof payload.exp === 'number' && Number.isFinite(payload.exp) ? payload.exp : null;
	} catch {
		return null;
	}
}

export function isTokenExpired(token: string, nowMs = Date.now()): boolean {
	const exp = parseJwtExp(token);
	return exp !== null && nowMs >= exp * 1000;
}

function getStorage(): Storage | null {
	if (typeof window === 'undefined') return null;
	try {
		return window.localStorage ?? null;
	} catch {
		return null;
	}
}

function writeStorageItem(key: string, value: string | null): void {
	const storage = getStorage();
	if (!storage) return;
	try {
		if (value === null) {
			storage.removeItem(key);
		} else {
			storage.setItem(key, value);
		}
	} catch {
		// Ignore storage quota or private-browsing errors
	}
}

function readStoredToken(): string | null {
	const storage = getStorage();
	if (!storage) return null;
	try {
		const stored = storage.getItem(TOKEN_STORAGE_KEY);
		if (!stored) return null;
		if (isTokenExpired(stored)) {
			storage.removeItem(TOKEN_STORAGE_KEY);
			storage.removeItem(CACHED_USER_STORAGE_KEY);
			return null;
		}
		return stored;
	} catch {
		return null;
	}
}

export function readCachedUser(): UserProfile | null {
	const storage = getStorage();
	if (!storage) return null;
	try {
		const raw = storage.getItem(CACHED_USER_STORAGE_KEY);
		if (!raw) return null;
		return JSON.parse(raw) as UserProfile;
	} catch {
		return null;
	}
}

export function setCachedUser(profile: UserProfile | null): void {
	userStore.set(profile);
	setOutboxUserScope(profile?.user_id ?? null);
	setReadCacheUserScope(profile?.user_id ?? null);
	writeStorageItem(CACHED_USER_STORAGE_KEY, profile ? JSON.stringify(profile) : null);
}

export function getSessionToken(): string | null {
	if (!inMemoryToken) {
		inMemoryToken = readStoredToken();
	}
	if (inMemoryToken && isTokenExpired(inMemoryToken)) {
		clearAuthSession();
		return null;
	}
	return inMemoryToken;
}

export function setSessionToken(token: string | null): void {
	inMemoryToken = token;
	writeStorageItem(TOKEN_STORAGE_KEY, token);
	isAuthenticatedStore.set(Boolean(token));
	if (token) {
		exitDemoMode();
	}
}

export function restoreAuthSession(): string | null {
	const token = getSessionToken();
	if (!token) {
		isAuthenticatedStore.set(false);
		return null;
	}
	isAuthenticatedStore.set(true);
	exitDemoMode();
	const cached = readCachedUser();
	if (cached) {
		userStore.set(cached);
		setOutboxUserScope(cached.user_id);
		setReadCacheUserScope(cached.user_id);
	}
	return token;
}

export function captureHashToken(): { token: string; redirectTo: string } | null {
	if (typeof window === 'undefined') return null;
	const hash = window.location.hash;
	if (!hash || !hash.includes('token=')) return null;

	const params = new URLSearchParams(hash.slice(1));
	const token = params.get('token')?.trim() ?? '';
	const state = params.get('state');
	window.history.replaceState({}, '', window.location.pathname + window.location.search);
	if (token && token.split('.').length === 3 && !isTokenExpired(token)) {
		setSessionToken(token);
		const safeTarget = sanitizeInternalPath(state, window.location.pathname);
		return { token, redirectTo: safeTarget };
	}
	return null;
}

export function clearAuthSession(): void {
	const previousUserId = get(userStore)?.user_id ?? readCachedUser()?.user_id ?? null;
	inMemoryToken = null;
	writeStorageItem(TOKEN_STORAGE_KEY, null);
	writeStorageItem(CACHED_USER_STORAGE_KEY, null);
	isAuthenticatedStore.set(false);
	userStore.set(null);
	void clearUserReadCache(previousUserId).catch(() => {});
	setOutboxUserScope(null);
	setReadCacheUserScope(null);
	resetSessionAppState();
	if (typeof caches !== 'undefined') {
		void caches.delete('lattice-api-telemetry').catch(() => {});
	}
}
