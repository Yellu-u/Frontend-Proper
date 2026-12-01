'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/app/context/AuthContext';
import { useCarrito } from '@/app/context/CarritoContext';
import { API_URL } from '@/utils/api';
import { Boleta, Venta, formatearPesos } from '@/utils/boleta';

export default function BoletaPage() {
    const router = useRouter();
    const { sesion, cargando } = useAuth();
    const { vaciarCarrito } = useCarrito();

    const [venta, setVenta] = useState<Venta | null>(null);
    const [boleta, setBoleta] = useState<Boleta | null>(null);
    const [listo, setListo] = useState(false);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        if (!cargando && !sesion) router.push('/login');
    }, [cargando, sesion, router]);

    useEffect(() => {
        try {
            const b = sessionStorage.getItem('boleta');
            const v = sessionStorage.getItem('venta');
            if (b) setBoleta(JSON.parse(b));
            else if (v) setVenta(JSON.parse(v));
        } catch {
        }
        setListo(true);
    }, []);

    const CLIENTE_ID = 1;
    const VENDEDOR_ID = 1;

    const confirmarVenta = async () => {
        if (!venta || !sesion) return;
        setGuardando(true);

        try {
            const res = await fetch(`${API_URL}/api/v1/pedido`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${sesion.token}`,
                },
                body: JSON.stringify({
                    fecha: new Date().toLocaleDateString('en-CA'),
                    estado: 'EN PROCESO',
                    clienteId: CLIENTE_ID,
                    vendedorId: VENDEDOR_ID,
                    detalles: venta.items.map((i) => ({
                        productoId: Number(i.id),
                        cantidad: i.cantidad,
                        precioUnitario: i.precio,
                        subtotal: i.precio * i.cantidad,
                    })),
                }),
            });

            if (res.status === 401) {
                alert('Tu sesión expiró. Vuelve a iniciar sesión.');
                return;
            }
            if (res.status === 403) {
                alert('Tu cuenta no tiene permiso para crear pedidos.');
                return;
            }
            if (!res.ok) {
                alert('No se pudo guardar el pedido. Revisa que los microservicios estén en ejecución.');
                return;
            }

            const data = await res.json();
            const detalles: { productoId: number; cantidad: number; precioUnitario: number; subtotal: number }[] =
                data.detalles ?? [];

            const items = venta.items.map((i) => {
                const d = detalles.find((x) => x.productoId === Number(i.id));
                return d ? { ...i, precio: d.precioUnitario, cantidad: d.cantidad } : i;
            });
            const total = detalles.length > 0
                ? detalles.reduce((suma, d) => suma + d.subtotal, 0)
                : venta.total;

            const confirmada: Boleta = {
                ...venta,
                items,
                total,
                numero: 'B-' + String(data.pedidoId).padStart(6, '0'),
            };

            sessionStorage.setItem('boleta', JSON.stringify(confirmada));
            sessionStorage.removeItem('venta');
            vaciarCarrito();
            setBoleta(confirmada);
            setVenta(null);
        } catch {
            alert('No se pudo conectar con el servidor. Verifica que el gateway esté en ejecución.');
        } finally {
            setGuardando(false);
        }
    };

    const neto = boleta ? Math.round(boleta.total / 1.19) : 0;
    const iva = boleta ? boleta.total - neto : 0;

    return (
        <div className="d-flex flex-column min-vh-100 login-wrapper">
            <div className="no-imprimir"><Navbar /></div>

            <main className="flex-grow-1">
                <div className="container py-5" style={{ maxWidth: '700px' }}>
                    {!listo ? null : boleta ? (
                        <>
                            <div className="text-center mb-4 no-imprimir">
                                <h3 className="fw-bold text-proper">¡Venta confirmada!</h3>
                                <p className="text-muted small mb-0">Tu pedido quedó guardado.</p>
                            </div>

                            <div className="card shadow-lg border-0 p-4">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h4 className="fw-bold text-proper mb-0">PROPER CHILE</h4>
                                        <p className="small text-muted mb-0">Comercializadora PROPER SpA</p>
                                    </div>
                                    <div className="text-end">
                                        <p className="fw-bold mb-0">Boleta electrónica</p>
                                        <p className="small text-muted mb-0">N° {boleta.numero}</p>
                                    </div>
                                </div>

                                <div className="small mb-3">
                                    <p className="mb-1"><strong>Fecha:</strong> {boleta.fecha}</p>
                                    <p className="mb-1"><strong>Cliente:</strong> {boleta.cliente}</p>
                                    <p className="mb-1"><strong>Correo:</strong> {boleta.correo}</p>
                                    <p className="mb-0"><strong>Medio de pago:</strong> {boleta.metodo}</p>
                                </div>

                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Producto</th>
                                            <th className="text-center">Cant.</th>
                                            <th className="text-end">Precio</th>
                                            <th className="text-end">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {boleta.items.map((i, idx) => (
                                            <tr key={`${i.id}-${idx}`}>
                                                <td>{i.nombre}</td>
                                                <td className="text-center">{i.cantidad}</td>
                                                <td className="text-end">{formatearPesos(i.precio)}</td>
                                                <td className="text-end">{formatearPesos(i.precio * i.cantidad)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="ms-auto" style={{ minWidth: '220px' }}>
                                    <div className="d-flex justify-content-between small">
                                        <span>Neto</span><span>{formatearPesos(neto)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between small">
                                        <span>IVA (19%)</span><span>{formatearPesos(iva)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between fw-bold text-proper fs-5 border-top mt-2 pt-2">
                                        <span>Total</span><span>{formatearPesos(boleta.total)}</span>
                                    </div>
                                </div>

                            </div>

                            <div className="d-flex justify-content-center gap-3 mt-4">
                                <Link href="/perfil/pedidos" className="btn boton-detalle">Ver mis pedidos</Link>
                            </div>
                        </>
                    ) : venta ? (
                        <>
                            <h3 className="fw-bold text-proper mb-1">Confirmar venta</h3>
                            <p className="text-muted small mb-4">
                                Revisa los datos antes de finalizar la operación.
                            </p>

                            <div className="card shadow-lg border-0 p-4">
                                <div className="d-flex justify-content-between border-bottom py-3">
                                    <span className="text-muted">Artículos</span>
                                    <span className="fw-bold">
                                        {venta.items.reduce((s, i) => s + i.cantidad, 0)} unidad(es)
                                    </span>
                                </div>
                                <div className="d-flex justify-content-between gap-4 border-bottom py-3">
                                    <span className="text-muted">Productos</span>
                                    <span className="fw-bold text-end">
                                        {venta.items.map((i) => i.nombre).join(', ')}
                                    </span>
                                </div>
                                <div className="d-flex justify-content-between border-bottom py-3">
                                    <span className="text-muted">Medio de pago</span>
                                    <span className="fw-bold">{venta.metodo}</span>
                                </div>
                                <div className="d-flex justify-content-between py-3">
                                    <span className="text-muted">Total</span>
                                    <span className="fw-bold text-proper fs-5">{formatearPesos(venta.total)}</span>
                                </div>

                                <div className="alert alert-warning small mt-2 mb-4">
                                    Verifica los datos. Al confirmar, la venta se guardará en tus pedidos.
                                </div>

                                <div className="d-flex justify-content-between">
                                    <Link href="/pago" className="btn boton-detalle">Anterior</Link>
                                    <button className="btn btn-proper" onClick={confirmarVenta} disabled={guardando}>
                                        {guardando ? 'Guardando...' : 'Confirmar venta'}
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-5">
                            <h4 className="text-proper">No hay una venta para confirmar</h4>
                            <Link href="/productos" className="btn btn-proper mt-3">Ir a productos</Link>
                        </div>
                    )}
                </div>
            </main>

            <div className="no-imprimir"><Footer /></div>
        </div>
    );
}