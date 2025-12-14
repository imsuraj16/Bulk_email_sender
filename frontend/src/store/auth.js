// @ts-nocheck
import { writable } from 'svelte/store';

function createAuthStore() {
	const { subscribe, set, update } = writable({
		user: null,
		isAuthenticated: false,
		loading: true
	});

	return {
		subscribe,
		setUser: (user) =>
			update((state) => ({ ...state, user, isAuthenticated: !!user, loading: false })),
		setLoading: (loading) => update((state) => ({ ...state, loading })),
		logout: () => set({ user: null, isAuthenticated: false, loading: false }),
		checkAuth: async () => {
			try {
				const response = await fetch('/user/info');
				const result = await response.json();
				if (result.success) {
					auth.setUser(result.user);
				} else {
					auth.logout();
				}
			} catch (error) {
				console.error('Auth check failed:', error);
				auth.logout();
			}
		}
	};
}

export const auth = createAuthStore();
