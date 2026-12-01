'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';

// Solo muestra el contenido si el usuario tiene alguno de los roles indicados.
// Sin sesión va al login; con sesión pero sin permiso va a "sinAcceso".
export default function RutaProtegida({
        roles,
        sinAcceso = '/home',
        children,
}: {
        roles: string[];
        sinAcceso?: string;
        children: ReactNode;
}) {
        const { sesion, cargando } = useAuth();
        const router = useRouter();

        const autorizado = !!sesion && sesion.roles.some((rol) => roles.includes(rol));

        useEffect(() => {
                if (cargando) return;
                if (!sesion) {
                        router.replace('/iniciar-sesion');
                } else if (!autorizado) {
                        router.replace(sinAcceso);
                }
        }, [cargando, sesion, autorizado, sinAcceso, router]);

        if (cargando || !autorizado) {
                return null;
        }

        return <>{children}</>;
}