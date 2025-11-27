// Cliente API - Conectado al backend real
import axios from 'axios';
import type { User, Task, Class, Summary, AuthResponse, ApiResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // No redirigir automáticamente en modo invitado
    // El backend manejará la creación automática de usuarios invitados
    if (error.response?.status === 401 && !localStorage.getItem('guest_mode')) {
      // Solo redirigir si no es modo invitado
      const user = localStorage.getItem('user');
      const userObj = user ? JSON.parse(user) : null;
      if (!userObj?.isGuest) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Autenticación
export const authApi = {
  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', {
      name,
      email,
      password,
    });
    
    if (response.data.success && response.data.data) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      return response.data.data;
    }
    
    throw new Error(response.data.message || 'Error al registrar');
  },

  guest: async (name?: string): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/guest', {
      name,
    });

    if (response.data.success && response.data.data) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      return response.data.data;
    }

    throw new Error(response.data.message || 'Error al crear invitado');
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
      email,
      password,
    });
    
    if (response.data.success && response.data.data) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      return response.data.data;
    }
    
    throw new Error(response.data.message || 'Error al iniciar sesión');
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.message || 'Error al obtener usuario');
  },
};

// Tareas
export const tasksApi = {
  getAll: async (): Promise<Task[]> => {
    const response = await api.get<ApiResponse<Task[]>>('/tasks');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al obtener tareas');
  },

  create: async (task: Omit<Task, '_id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Task> => {
    const response = await api.post<ApiResponse<Task>>('/tasks', task);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al crear tarea');
  },

  update: async (id: string, updates: Partial<Task>): Promise<Task> => {
    const response = await api.put<ApiResponse<Task>>(`/tasks/${id}`, updates);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al actualizar tarea');
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiResponse<void>>(`/tasks/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Error al eliminar tarea');
    }
  },
};

// Clases
export const classesApi = {
  getAll: async (): Promise<Class[]> => {
    const response = await api.get<ApiResponse<Class[]>>('/classes');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al obtener clases');
  },

  create: async (classData: Omit<Class, '_id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Class> => {
    const response = await api.post<ApiResponse<Class>>('/classes', classData);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al crear clase');
  },

  update: async (id: string, updates: Partial<Class>): Promise<Class> => {
    const response = await api.put<ApiResponse<Class>>(`/classes/${id}`, updates);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al actualizar clase');
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiResponse<void>>(`/classes/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Error al eliminar clase');
    }
  },
};

// Resúmenes
export const summariesApi = {
  getAll: async (): Promise<Summary[]> => {
    const response = await api.get<ApiResponse<Summary[]>>('/summaries');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al obtener resúmenes');
  },

  generate: async (query: string, type: 'general' | 'task' | 'class' | 'custom' = 'general'): Promise<Summary> => {
    const response = await api.post<ApiResponse<Summary>>('/summaries/generate', {
      query,
      type,
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al generar resumen');
  },

  create: async (summary: Omit<Summary, '_id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Summary> => {
    const response = await api.post<ApiResponse<Summary>>('/summaries', summary);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Error al crear resumen');
  },
};

