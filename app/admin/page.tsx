'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useProductos } from '@/utils/productos';
import { apiFetch } from '@/utils/api';

export default function AdminInicio() {
        const { sesion } = useAuth();
        const { productos, cargando } = useProductos();
        const [totalOrdenes, setTotalOrdenes] = useState<number | null>(null);

        useEffect(() => {
                let activo = true;
                apiFetch('/api/v1/pedido')
                        .then((res) => {
                                if (!res.ok) throw new Error('Error al cargar órdenes');
                                return res.json();
                        })
                        .then((data) => { if (activo) setTotalOrdenes(Array.isArray(data) ? data.length : 0); })
                        .catch(() => { if (activo) setTotalOrdenes(null); });
                return () => { activo = false; };
        }, []);

        const agotados = productos.filter((p) => !p.enStock).length;
        const nombre = sesion?.nombreCompleto || sesion?.nombreUsuario;

        return (
                <div>
                        <h2 className="fw-bold text-proper mb-1">Bienvenido, {nombre}</h2>
                        <p className="text-muted mb-4">Resumen general de PROPER</p>

                        <div className="row g-4">
                                <div className="col-md-4">
                                        <div className="card shadow-sm h-100">
                                                <div className="card-body">
                                                        <p className="text-muted small fw-bold mb-1">PRODUCTOS</p>
                                                        <h2 className="fw-bold">{cargando ? '...' : productos.length}</h2>
                                                        <Link href="/admin/productos" className="btn btn-sm btn-proper">Ver productos</Link>
                                                </div>
                                        </div>
                                </div>
                                <div className="col-md-4">
                                        <div className="card shadow-sm h-100">
                                                <div className="card-body">
                                                        <p className="text-muted small fw-bold mb-1">PRODUCTOS AGOTADOS</p>
                                                        <h2 className="fw-bold">{cargando ? '...' : agotados}</h2>
                                                        <Link href="/admin/productos" className="btn btn-sm btn-proper">Revisar</Link>
                                                </div>
                                        </div>
                                </div>
                                <div className="col-md-4">
                                        <div className="card shadow-sm h-100">
                                                <div className="card-body">
                                                        <p className="text-muted small fw-bold mb-1">ÓRDENES</p>
                                                        <h2 className="fw-bold">{totalOrdenes ?? '—'}</h2>
                                                        <Link href="/admin/ordenes" className="btn btn-sm btn-proper">Ver órdenes</Link>
                                                </div>
                                        </div>
                                </div>
                        </div>
                </div>
        );
}