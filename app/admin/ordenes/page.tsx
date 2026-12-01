'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/utils/api';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Orden = any;

export default function AdminOrdenes() {
        const [ordenes, setOrdenes] = useState<Orden[]>([]);
        const [cargando, setCargando] = useState(true);
        const [error, setError] = useState<string | null>(null);

        useEffect(() => {
                let activo = true;
                apiFetch('/api/v1/pedido')
                        .then((res) => {
                                if (!res.ok) throw new Error('Error al cargar órdenes');
                                return res.json();
                        })
                        .then((data) => { if (activo) setOrdenes(Array.isArray(data) ? data : []); })
                        .catch(() => { if (activo) setError('No se pudieron cargar las órdenes.'); })
                        .finally(() => { if (activo) setCargando(false); });
                return () => { activo = false; };
        }, []);

        const total = (o: Orden) => {
                const valor = o.total ?? o.montoTotal;
                return typeof valor === 'number' ? `$${valor.toLocaleString('es-CL')}` : '—';
        };

        return (
                <div>
                        <h2 className="fw-bold text-proper mb-4">Órdenes</h2>

                        {cargando && <p className="text-muted">Cargando órdenes...</p>}
                        {error && <p className="text-danger">{error}</p>}

                        {!cargando && !error && (
                                <div className="table-responsive">
                                        <table className="table table-hover align-middle">
                                                <thead>
                                                        <tr>
                                                                <th>N°</th>
                                                                <th>Fecha</th>
                                                                <th>Estado</th>
                                                                <th>Cliente</th>
                                                                <th>Vendedor</th>
                                                                <th>Total</th>
                                                        </tr>
                                                </thead>
                                                <tbody>
                                                        {ordenes.map((o, i) => (
                                                                <tr key={o.pedidoId ?? o.id ?? i}>
                                                                        <td>{o.pedidoId ?? o.id ?? '—'}</td>
                                                                        <td>{o.fecha ?? '—'}</td>
                                                                        <td><span className="badge bg-secondary">{o.estado ?? '—'}</span></td>
                                                                        <td>{o.clienteId ?? '—'}</td>
                                                                        <td>{o.vendedorId ?? 'Tienda online'}</td>
                                                                        <td>{total(o)}</td>
                                                                </tr>
                                                        ))}
                                                        {ordenes.length === 0 && (
                                                                <tr>
                                                                        <td colSpan={6} className="text-center text-muted py-4">No hay órdenes registradas.</td>
                                                                </tr>
                                                        )}
                                                </tbody>
                                        </table>
                                </div>
                        )}
                </div>
        );
}