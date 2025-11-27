'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Verificar autenticación y redirigir al dashboard
    // Si no hay token, checkAuth creará automáticamente una sesión invitada
    const init = async () => {
      if (typeof window !== 'undefined') {
        await checkAuth();
        router.push('/dashboard');
      }
    };
    init();
  }, [router, checkAuth]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  );
}
