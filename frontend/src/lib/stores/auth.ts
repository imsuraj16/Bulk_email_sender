import { writable } from 'svelte/store';
import { apiClient } from '$lib/api/client';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  initialized: boolean;
}

function createAuthStore() {
  const { subscribe, set, update } = writable<AuthState>({
    user: null,
    isAuthenticated: false,
    loading: true,
    initialized: false
  });

  return {
    subscribe,
    
    // Set user data directly
    setUser: (user: User | null) =>
      update((state) => ({ 
        ...state, 
        user, 
        isAuthenticated: !!user, 
        loading: false,
        initialized: true
      })),
      
    // Set loading state
    setLoading: (loading: boolean) => update((state) => ({ ...state, loading })),
    
    // Logout locally
    reset: () => set({ 
      user: null, 
      isAuthenticated: false, 
      loading: false, 
      initialized: true 
    }),
    
    // Check authentication status with backend
    checkAuth: async () => {
      // Don't set loading to true here to avoid flickering on initial load if we want
      // but usually good to know we are checking
      // update(s => ({ ...s, loading: true }));
      
      try {
        const result = await apiClient.get<{ success: boolean; user: User }>('/user/info');
        if (result.success && result.user) {
          update(s => ({
            ...s,
            user: result.user,
            isAuthenticated: true,
            loading: false,
            initialized: true
          }));
        } else {
          update(s => ({
            ...s,
            user: null,
            isAuthenticated: false,
            loading: false,
            initialized: true
          }));
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        update(s => ({
          ...s,
          user: null,
          isAuthenticated: false,
          loading: false,
          initialized: true
        }));
      }
    },
    
    // Login action
    login: async (email: string, password: string) => {
      update(s => ({ ...s, loading: true }));
      try {
        const result = await apiClient.post<{ success: boolean; user: User }>('/auth/login', { email, password });
        if (result.success && result.user) {
          update(s => ({
            ...s,
            user: result.user,
            isAuthenticated: true,
            loading: false,
            initialized: true
          }));
          return { success: true };
        }
        throw new Error('Login failed');
      } catch (error) {
        update(s => ({ ...s, loading: false }));
        throw error;
      }
    },
    
    // Register action
    register: async (name: string, email: string, password: string) => {
      update(s => ({ ...s, loading: true }));
      try {
        const result = await apiClient.post<{ success: boolean; data: { userId: string } }>('/auth/register', { name, email, password });
        update(s => ({ ...s, loading: false }));
        return result;
      } catch (error) {
        update(s => ({ ...s, loading: false }));
        throw error;
      }
    },
    
    // Logout action
    logout: async () => {
      update(s => ({ ...s, loading: true }));
      try {
        await apiClient.post('/auth/logout');
      } catch (e) {
        console.error('Logout error:', e);
      } finally {
        set({ 
          user: null, 
          isAuthenticated: false, 
          loading: false, 
          initialized: true 
        });
      }
    }
  };
}

export const auth = createAuthStore();
