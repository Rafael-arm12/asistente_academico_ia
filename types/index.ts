// Tipos principales de la aplicación

export interface User {
  _id: string;
  name: string;
  email: string;
  isGuest?: boolean;
  password?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Class {
  _id: string;
  userId: string;
  title: string;
  subject: string;
  date: string;
  notes: string;
  materials: Material[];
  createdAt: string;
  updatedAt: string;
}

export interface Material {
  type: 'link' | 'file' | 'note';
  content: string;
  title?: string;
}

export interface Summary {
  _id: string;
  userId: string;
  type: 'general' | 'task' | 'class' | 'custom';
  content: string;
  query?: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  guest?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}


