export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface ApiOptions extends RequestInit {
  headers?: Record<string, string>;
}

export const apiClient = {
  async fetch<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      credentials: 'include', // Include cookies for session
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });
    
    if (!response.ok) {
      // Try to parse error message from JSON response
      let errorMessage = response.statusText;
      try {
        const errorData = await response.json();
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        // Ignore JSON parse error and use statusText
      }
      
      throw new Error(errorMessage || `API Error: ${response.status}`);
    }
    
    // Check if response is empty (e.g. 204 No Content)
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  },

  async get<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.fetch<T>(endpoint, { ...options, method: 'GET' });
  },

  async post<T>(endpoint: string, body?: any, options?: ApiOptions): Promise<T> {
    return this.fetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async put<T>(endpoint: string, body?: any, options?: ApiOptions): Promise<T> {
    return this.fetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  async delete<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.fetch<T>(endpoint, { ...options, method: 'DELETE' });
  },
  
  // Helper for file uploads (FormData)
  async upload<T>(endpoint: string, formData: FormData, options?: ApiOptions): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      method: 'POST',
      credentials: 'include',
      body: formData,
      // Don't set Content-Type header when sending FormData, 
      // browser sets it automatically with boundary
      headers: {
        ...options?.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = response.statusText;
      try {
        const errorData = await response.json();
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        // Ignore
      }
      throw new Error(errorMessage || `API Upload Error: ${response.status}`);
    }

    return response.json();
  }
};
