import { create } from 'zustand';
import axios from 'axios';

interface User {
  id: string;
  username: string;
  email?: string;
  discordId: string;
  discordTag: string;
  avatar?: string;
  banner?: string;
  bio?: string;
  title?: string;
  isPremium: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  profile: any;
  socials: any[];
  commands: any[];
}

interface AuthStore {
  user: User | null;
  token: string | null;
  loading: boolean;
  setToken: (token: string) => void;
  fetchUser: () => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  loading: true,

  setToken: (token: string) => {
    localStorage.setItem('token', token);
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
      set({ user: response.data.user, loading: false });
    } catch (error) {
      console.error('Auth error:', error);
      localStorage.removeItem('token');
      set({ token: null, user: null, loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null });
    window.location.href = '/';
  },

  updateUser: (data: Partial<User>) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...data } : null,
    }));
  },
}));

// Axios interceptor for auth
axios.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});