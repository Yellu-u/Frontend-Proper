'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useProductos } from '@/utils/productos';

export default function AdminProductos() {
        const { productos, cargando, error } = useProductos();
        const [busqueda, setBusqueda] = useState('');

        const texto = busqueda.trim().toLowerCase();
        const filtrados = productos.filter(
                (p) => p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto)
        );

        return (
                <div>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                                <h2 className="fw-bold text-proper mb-0">Productos</h2>
                                <input
                                        type="text"
                                        className="form-control w-auto"
                                        placeholder="Buscar por nombre o línea"
                                        value={busqueda}
                                        onChange={(e) => setBusqueda(e.target.value)}
                                />
                        </div>

                        {cargando && <p className="text-muted">Cargando productos...</p>}
                        {error && <p className="text-danger">{error}</p>}

                        {!cargando && !error && (
                                <div className="table-responsive">
                                        <table className="table table-hover align-middle">
                                                <thead>
                                                        <tr>
                                                                <th>ID</th>
                                                                <th>Producto</th>
                                                                <th>Línea</th>
                                                                <th>Precio</th>
                                                                <th>Stock</th>
                                                                <th>Estado</th>
                                                                <th></th>
                                                        </tr>
                                                </thead>
                                                <tbody>
                                                        {filtrados.map((p) => (
                                                                <tr key={p.id}>
                                                                        <td>{p.id}</td>
                                                                        <td className="fw-semibold">{p.nombre}</td>
                                                                        <td>{p.categoria}</td>
                                                                        <td>${p.precio_nuevo.toLocaleString('es-CL')}</td>
                                                                        <td>{p.stock ?? '—'}</td>
                                                                        <td>
                                                                                <span className={`badge ${p.enStock ? 'bg-success' : 'bg-danger'}`}>
                                                                                        {p.enStock ? 'Disponible' : 'Agotado'}
                                                                                </span>
                                                                        </td>
                                                                        <td className="text-end">
                                                                                <Link href={`/admin/productos/${p.id}`} className="btn btn-sm btn-outline-secondary">
                                                                                        Ver detalle
                                                                                </Link>
                                                                        </td>
                                                                </tr>
                                                        ))}
                                                        {filtrados.length === 0 && (
                                                                <tr>
                                                                        <td colSpan={7} className="text-center text-muted py-4">No hay productos que coincidan.</td>
                                                                </tr>
                                                        )}
                                                </tbody>
                                        </table>
                                </div>
                        )}
                </div>
        );
}