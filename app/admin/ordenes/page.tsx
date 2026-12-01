'use client';

import Link from 'next/link';
import { useOrdenes, claseEstado } from '@/utils/ordenes';

export default function AdminOrdenes() {
        const { ordenes, cargando, error } = useOrdenes();

        // Las más recientes primero
        const ordenadas = [...ordenes].sort((a, b) => b.id - a.id);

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
                                                                <th></th>
                                                        </tr>
                                                </thead>
                                                <tbody>
                                                        {ordenadas.map((o) => (
                                                                <tr key={o.id}>
                                                                        <td className="fw-semibold">{o.id}</td>
                                                                        <td>{o.fecha || '—'}</td>
                                                                        <td><span className={`badge ${claseEstado(o.estado)}`}>{o.estado || '—'}</span></td>
                                                                        <td>{o.clienteId !== null ? `Cliente N° ${o.clienteId}` : '—'}</td>
                                                                        <td>{o.vendedorId !== null ? `Vendedor N° ${o.vendedorId}` : 'Tienda online'}</td>
                                                                        <td>${o.total.toLocaleString('es-CL')}</td>
                                                                        <td className="text-end">
                                                                                <Link href={`/admin/ordenes/${o.id}`} className="btn btn-sm btn-outline-secondary">
                                                                                        Ver detalle
                                                                                </Link>
                                                                        </td>
                                                                </tr>
                                                        ))}
                                                        {ordenadas.length === 0 && (
                                                                <tr>
                                                                        <td colSpan={7} className="text-center text-muted py-4">No hay órdenes registradas.</td>
                                                                </tr>
                                                        )}
                                                </tbody>
                                        </table>
                                </div>
                        )}
                </div>
        );
}