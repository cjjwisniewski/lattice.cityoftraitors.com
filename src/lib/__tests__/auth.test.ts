import { get } from 'svelte/store';
import { beforeEach, describe, expect, it } from 'vitest';
import {
	CACHED_USER_STORAGE_KEY,
	TOKEN_STORAGE_KEY,
	clearAuthSession,
	getSessionToken,
	isAuthenticatedStore,
	isTokenExpired,
	parseJwtExp,
	restoreAuthSession,
	setCachedUser,
	setSessionToken,
	userStore
} from '$lib/stores/auth';
import type { UserProfile } from '$lib/types/lattice';

function makeJwtWithExp(exp: number): string {
	const encode = (obj: object) =>
		btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
	return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: 'discord_1', exp })}.sig`;
}

function createMemoryStorage(): Storage {
	const store = new Map<string, string>();
	return {
		get length() {
			return store.size;
		},
		clear() {
			store.clear();
		},
		getItem(key: string) {
			return store.get(key) ?? null;
		},
		key(index: number) {
			return Array.from(store.keys())[index] ?? null;
		},
		removeItem(key: string) {
			store.delete(key);
		},
		setItem(key: string, value: string) {
			store.set(key, value);
		}
	};
}

describe('auth session persistence', () => {
	let mockStorage: Storage;

	beforeEach(() => {
		mockStorage = createMemoryStorage();
		Object.defineProperty(globalThis, 'window', {
			value: { localStorage: mockStorage },
			configurable: true,
			writable: true
		});
		clearAuthSession();
	});

	it('persists token and cached user to localStorage and restores them', () => {
		const futureExp = Math.floor(Date.now() / 1000) + 3600;
		const token = makeJwtWithExp(futureExp);
		const profile: UserProfile = {
			user_id: 'discord_42',
			display_name: 'Brainstormer',
			username: 'brainstormer',
			avatar_url: '',
			role: 'user',
			is_admin: false,
			default_format: 'premodern',
			active_decklists: {}
		};

		setSessionToken(token);
		setCachedUser(profile);

		expect(mockStorage.getItem(TOKEN_STORAGE_KEY)).toBe(token);
		expect(JSON.parse(mockStorage.getItem(CACHED_USER_STORAGE_KEY) || '{}').user_id).toBe(
			'discord_42'
		);
		expect(parseJwtExp(token)).toBe(futureExp);
		expect(isTokenExpired(token)).toBe(false);

		const restored = restoreAuthSession();
		expect(restored).toBe(token);
		expect(get(isAuthenticatedStore)).toBe(true);
		expect(get(userStore)?.username).toBe('brainstormer');
	});

	it('rejects and purges expired JWT tokens', () => {
		const expiredToken = makeJwtWithExp(Math.floor(Date.now() / 1000) - 60);
		mockStorage.setItem(TOKEN_STORAGE_KEY, expiredToken);
		mockStorage.setItem(CACHED_USER_STORAGE_KEY, JSON.stringify({ user_id: 'discord_42' }));

		expect(isTokenExpired(expiredToken)).toBe(true);
		expect(getSessionToken()).toBeNull();
		expect(mockStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
		expect(mockStorage.getItem(CACHED_USER_STORAGE_KEY)).toBeNull();
		expect(get(isAuthenticatedStore)).toBe(false);
	});

	it('clears storage and stores cleanly on logout', () => {
		const token = makeJwtWithExp(Math.floor(Date.now() / 1000) + 3600);
		setSessionToken(token);
		setCachedUser({
			user_id: 'discord_99',
			display_name: 'Pilot',
			avatar_url: '',
			role: 'user',
			is_admin: false,
			default_format: 'legacy',
			active_decklists: {}
		});

		clearAuthSession();
		expect(mockStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
		expect(mockStorage.getItem(CACHED_USER_STORAGE_KEY)).toBeNull();
		expect(get(isAuthenticatedStore)).toBe(false);
		expect(get(userStore)).toBeNull();
	});
});
