// Store de autenticación - Conectado al backend real
import { create } from 'zustand';
import type { User } from '@/types';
import { authApi } from '@/lib/apiReal';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginAsGuest: (name?: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

// Cargar estado inicial desde localStorage
const getStoredAuth = () => {
  if (typeof window === 'undefined') return { user: null, token: null };
  
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  
  return { user, token };
};

const storedAuth = getStoredAuth();

export const useAuthStore = create<AuthState>((set) => ({
  user: storedAuth.user,
  token: storedAuth.token,
  isAuthenticated: !!storedAuth.token,
  isLoading: false,

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true });
      const response = await authApi.login(email, password);
      // El token ya se guardó en localStorage por authApi.login
    set({
        user: response.user,
        token: response.token,
      isAuthenticated: true,
      isLoading: false,
    });
    } catch (error: any) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (name: string, email: string, password: string) => {
    try {
      set({ isLoading: true });
      const response = await authApi.register(name, email, password);
      // El token ya se guardó en localStorage por authApi.register
    set({
        user: response.user,
        token: response.token,
      isAuthenticated: true,
      isLoading: false,
    });
    } catch (error: any) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      throw error;
    }
  },

  loginAsGuest: async (name?: string) => {
    try {
      set({ isLoading: true });
      const response = await authApi.guest(name);
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Si no hay token, crear sesión invitada automáticamente
      try {
        await useAuthStore.getState().loginAsGuest();
        return;
      } catch (error) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }
    }

    // Cargar usuario de localStorage primero (rápido)
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (e) {
        // Si falla parsear, continuar con getMe
      }
    }

    // Verificar con el servidor (opcional, en segundo plano)
    try {
      const user = await authApi.getMe();
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      // Si falla getMe, mantener el estado de localStorage
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (e) {
          // Si todo falla, crear sesión invitada
          try {
            await useAuthStore.getState().loginAsGuest();
          } catch (e) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        }
      }
    }
  },
}));
