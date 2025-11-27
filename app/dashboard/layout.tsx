'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const { checkAuth, isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Verificar autenticación (crea sesión invitada si no hay token)
    const initAuth = async () => {
      if (typeof window !== 'undefined') {
        await checkAuth();
        setIsAuthorized(true);
      }
    };
    initAuth();
  }, [checkAuth]);

  // Si no está autorizado, mostrar loading
  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Mostrar dashboard
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
