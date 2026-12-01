'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useProductos } from '@/utils/productos';
import { useAuth } from '@/app/context/AuthContext';
import { eliminarProducto } from '@/utils/productosAdmin';

export default function AdminProductos() {
        const { productos, cargando, error } = useProductos();
        const { tieneRol } = useAuth();
        const esAdmin = tieneRol('ADMINISTRADOR');

        const [busqueda, setBusqueda] = useState('');
        const [eliminados, setEliminados] = useState<number[]>([]);
        const [eliminando, setEliminando] = useState<number | null>(null);
        const [mensaje, setMensaje] = useState<string | null>(null);

        const texto = busqueda.trim().toLowerCase();
        const filtrados = productos
                .filter((p) => !eliminados.includes(p.id))
                .filter((p) => p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto));

        const eliminar = async (id: number, nombre: string) => {
                if (!window.confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)) return;

                setMensaje(null);
                setEliminando(id);
                try {
                        await eliminarProducto(id);
                        setEliminados((prev) => [...prev, id]);
                } catch (e) {
                        setMensaje(e instanceof Error ? e.message : 'No se pudo eliminar el producto.');
                } finally {
                        setEliminando(null);
                }
        };

        return (
                <div>
                        <div className="d-flex justify-content-between align-items-center mb-4 gap-3">
                                <h2 className="fw-bold text-proper mb-0">Productos</h2>
                                <div className="d-flex gap-2">
                                        <input
                                                type="text"
                                                className="form-control w-auto"
                                                placeholder="Buscar por nombre o línea"
                                                value={busqueda}
                                                onChange={(e) => setBusqueda(e.target.value)}
                                        />
                                        {esAdmin && (
                                                <Link href="/admin/productos/nuevo" className="btn btn-proper text-nowrap">
                                                        + Nuevo producto
                                                </Link>
                                        )}
                                </div>
                        </div>

                        {mensaje && <div className="alert alert-danger">{mensaje}</div>}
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
                                                                        <td className="text-end text-nowrap">
                                                                                <Link href={`/admin/productos/${p.id}`} className="btn btn-sm btn-outline-secondary me-1">
                                                                                        Ver detalle
                                                                                </Link>
                                                                                {esAdmin && (
                                                                                        <>
                                                                                                <Link href={`/admin/productos/${p.id}/editar`} className="btn btn-sm btn-outline-primary me-1">
                                                                                                        Editar
                                                                                                </Link>
                                                                                                <button
                                                                                                        type="button"
                                                                                                        className="btn btn-sm btn-outline-danger"
                                                                                                        disabled={eliminando === p.id}
                                                                                                        onClick={() => eliminar(p.id, p.nombre)}
                                                                                                >
                                                                                                        {eliminando === p.id ? 'Eliminando...' : 'Eliminar'}
                                                                                                </button>
                                                                                        </>
                                                                                )}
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