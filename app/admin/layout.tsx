'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import RutaProtegida from '@/components/RutaProtegida';
import { useAuth } from '@/app/context/AuthContext';

// Cada enlace indica qué roles lo ven. Más adelante se agregan aquí
// las secciones solo para administrador (inventario, líneas, clientes, reportes).
const ENLACES = [
        { href: '/admin', texto: 'Inicio', roles: ['ADMINISTRADOR', 'VENDEDOR'] },
        { href: '/admin/productos', texto: 'Productos', roles: ['ADMINISTRADOR', 'VENDEDOR'] },
        { href: '/admin/ordenes', texto: 'Órdenes', roles: ['ADMINISTRADOR', 'VENDEDOR'] },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
        const pathname = usePathname();
        const { tieneRol } = useAuth();

        const enlaces = ENLACES.filter((enlace) => enlace.roles.some((rol) => tieneRol(rol)));
        const titulo = tieneRol('ADMINISTRADOR') ? 'ADMINISTRACIÓN' : 'PANEL DE VENDEDOR';

        return (
                <RutaProtegida roles={['ADMINISTRADOR', 'VENDEDOR']}>
                        <div className="d-flex flex-column min-vh-100">
                                <Navbar />
                                <div className="d-flex flex-grow-1">
                                        <aside className="bg-light border-end p-3" style={{ width: '220px' }}>
                                                <p className="text-muted small fw-bold mb-2">{titulo}</p>
                                                <div className="list-group">
                                                        {enlaces.map((enlace) => {
                                                                const activo = enlace.href === '/admin'
                                                                        ? pathname === '/admin'
                                                                        : pathname.startsWith(enlace.href);
                                                                return (
                                                                        <Link
                                                                                key={enlace.href}
                                                                                href={enlace.href}
                                                                                className={`list-group-item list-group-item-action ${activo ? 'active' : ''}`}
                                                                        >
                                                                                {enlace.texto}
                                                                        </Link>
                                                                );
                                                        })}
                                                </div>
                                        </aside>
                                        <main className="flex-grow-1 p-4">{children}</main>
                                </div>
                        </div>
                </RutaProtegida>
        );
}