'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useProducto } from '@/utils/productos';

export default function AdminDetalleProducto() {
        const params = useParams();
        const id = Number(params.id);
        const { producto, cargando, error } = useProducto(id);

        if (cargando) return <p className="text-muted">Cargando producto...</p>;
        if (error) return <p className="text-danger">{error}</p>;
        if (!producto) return <p>Producto no encontrado.</p>;

        return (
                <div>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                                <h2 className="fw-bold text-proper mb-0">Detalle del producto</h2>
                                <Link href="/admin/productos" className="btn btn-outline-secondary">Volver</Link>
                        </div>

                        <div className="card shadow-sm">
                                <div className="row g-0">
                                        <div className="col-md-4 d-flex align-items-center justify-content-center p-4">
                                                <img src={producto.imagen} alt={producto.nombre} className="img-fluid" style={{ maxHeight: '260px', objectFit: 'contain' }} />
                                        </div>
                                        <div className="col-md-8">
                                                <div className="card-body">
                                                        <h3 className="fw-bold">{producto.nombre}</h3>
                                                        <p className="text-muted">{producto.categoria}</p>
                                                        <p>{producto.descripcion || 'Sin descripción'}</p>
                                                        <hr />
                                                        <div className="row">
                                                                <div className="col-6 col-md-3">
                                                                        <p className="text-muted small fw-bold mb-0">ID</p>
                                                                        <p>{producto.id}</p>
                                                                </div>
                                                                <div className="col-6 col-md-3">
                                                                        <p className="text-muted small fw-bold mb-0">PRECIO</p>
                                                                        <p>${producto.precio_nuevo.toLocaleString('es-CL')}</p>
                                                                </div>
                                                                <div className="col-6 col-md-3">
                                                                        <p className="text-muted small fw-bold mb-0">PRECIO ANTERIOR</p>
                                                                        <p>${producto.precio_descuento.toLocaleString('es-CL')}</p>
                                                                </div>
                                                                <div className="col-6 col-md-3">
                                                                        <p className="text-muted small fw-bold mb-0">STOCK</p>
                                                                        <p>{producto.stock ?? '—'}</p>
                                                                </div>
                                                        </div>
                                                </div>
                                        </div>
                                </div>
                        </div>
                </div>
        );
}