'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useOrden, claseEstado } from '@/utils/ordenes';
import { useProductos } from '@/utils/productos';

export default function AdminDetalleOrden() {
        const params = useParams();
        const id = Number(params.id);
        const { orden, cargando, error } = useOrden(id);
        const { productos } = useProductos();

        if (cargando) return <p className="text-muted">Cargando orden...</p>;
        if (error) return <p className="text-danger">{error}</p>;
        if (!orden) return <p>Orden no encontrada.</p>;

        // Para mostrar el nombre del producto en vez de solo su número
        const nombreProducto = (productoId: number) =>
                productos.find((p) => p.id === productoId)?.nombre ?? `Producto N° ${productoId}`;

        return (
                <div>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                                <h2 className="fw-bold text-proper mb-0">Orden N° {orden.id}</h2>
                                <Link href="/admin/ordenes" className="btn btn-outline-secondary">Volver</Link>
                        </div>

                        <div className="card shadow-sm mb-4">
                                <div className="card-body">
                                        <div className="row">
                                                <div className="col-6 col-md-3">
                                                        <p className="text-muted small fw-bold mb-0">FECHA</p>
                                                        <p>{orden.fecha || '—'}</p>
                                                </div>
                                                <div className="col-6 col-md-3">
                                                        <p className="text-muted small fw-bold mb-0">ESTADO</p>
                                                        <p><span className={`badge ${claseEstado(orden.estado)}`}>{orden.estado || '—'}</span></p>
                                                </div>
                                                <div className="col-6 col-md-3">
                                                        <p className="text-muted small fw-bold mb-0">CLIENTE</p>
                                                        <p>{orden.clienteId !== null ? `Cliente N° ${orden.clienteId}` : '—'}</p>
                                                </div>
                                                <div className="col-6 col-md-3">
                                                        <p className="text-muted small fw-bold mb-0">VENDEDOR</p>
                                                        <p>{orden.vendedorId !== null ? `Vendedor N° ${orden.vendedorId}` : 'Tienda online'}</p>
                                                </div>
                                        </div>
                                </div>
                        </div>

                        <h5 className="fw-bold mb-3">Productos de la orden</h5>
                        <div className="table-responsive">
                                <table className="table align-middle">
                                        <thead>
                                                <tr>
                                                        <th>Producto</th>
                                                        <th className="text-end">Cantidad</th>
                                                        <th className="text-end">Precio unitario</th>
                                                        <th className="text-end">Subtotal</th>
                                                </tr>
                                        </thead>
                                        <tbody>
                                                {orden.detalles.map((d) => (
                                                        <tr key={d.id}>
                                                                <td className="fw-semibold">{nombreProducto(d.productoId)}</td>
                                                                <td className="text-end">{d.cantidad}</td>
                                                                <td className="text-end">${d.precioUnitario.toLocaleString('es-CL')}</td>
                                                                <td className="text-end">${d.subtotal.toLocaleString('es-CL')}</td>
                                                        </tr>
                                                ))}
                                                {orden.detalles.length === 0 && (
                                                        <tr>
                                                                <td colSpan={4} className="text-center text-muted py-4">Esta orden no tiene productos.</td>
                                                        </tr>
                                                )}
                                        </tbody>
                                        <tfoot>
                                                <tr>
                                                        <td colSpan={3} className="text-end fw-bold">Total</td>
                                                        <td className="text-end fw-bold">${orden.total.toLocaleString('es-CL')}</td>
                                                </tr>
                                        </tfoot>
                                </table>
                        </div>
                </div>
        );
}