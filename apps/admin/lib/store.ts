import { create } from 'zustand';
import axios from 'axios';

interface User {
  id: string;
  username: string;
  isAdmin: boolean;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  loading: boolean;
  setToken: (token: string) => void;
  fetchUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null,
  loading: true,

  setToken: (token: string) => {
    localStorage.setItem('admin_token', token);
    set({ token });
  },

  fetchUser: async () => {
    const { token } = get();
    if (!token) {
      set({ loading: false });
      return;
    }

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      if (!response.data.user.isAdmin) {
        throw new Error('Not an admin');
      }

      set({ user: response.data.user, loading: false });
    } catch (error) {
      console.error('Auth error:', error);
      localStorage.removeItem('admin_token');
      set({ token: null, user: null, loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    set({ token: null, user: null });
    window.location.href = '/';
  },
}));

axios.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});