'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/app/context/AuthContext';
import { useCarrito } from '@/app/context/CarritoContext';
import { Venta, formatearPesos } from '@/utils/boleta';

type Metodo = 'credito' | 'debito' | 'transferencia';

const nombresMetodo: Record<Metodo, string> = {
    credito: 'Tarjeta de crédito',
    debito: 'Tarjeta de débito',
    transferencia: 'Transferencia bancaria',
};

export default function PagoPage() {
    const router = useRouter();
    const { sesion, cargando } = useAuth();
    const { carrito, total } = useCarrito();
    const [metodo, setMetodo] = useState<Metodo>('credito');

    useEffect(() => {
        if (!cargando && !sesion) router.push('/login');
    }, [cargando, sesion, router]);

    const handlePagar = (event: React.SyntheticEvent) => {
        event.preventDefault();
        if (!sesion) return;

        const venta: Venta = {
            fecha: new Date().toLocaleString('es-CL'),
            cliente: sesion.nombreCompleto ?? '',
            correo: sesion.nombreUsuario ?? '',
            metodo: nombresMetodo[metodo],
            items: carrito.map((i) => ({
                id: i.id,
                nombre: i.nombre,
                precio: i.precio_nuevo,
                cantidad: i.cantidad,
            })),
            total,
        };

        sessionStorage.removeItem('boleta');
        sessionStorage.setItem('venta', JSON.stringify(venta));
        router.push('/boleta');
    };

    return (
        <div className="d-flex flex-column min-vh-100 login-wrapper">
            <Navbar />

            <main className="flex-grow-1">
                <div className="container py-5">
                    {carrito.length === 0 ? (
                        <div className="text-center py-5">
                            <h4 className="text-proper">Tu carrito está vacío</h4>
                            <Link href="/productos" className="btn btn-proper mt-3">Ver productos</Link>
                        </div>
                    ) : (
                        <div className="row g-4">
                            <div className="col-lg-7">
                                <h3 className="fw-bold text-proper mb-3">Método de pago</h3>

                                <form className="card shadow-lg border-0 p-4" onSubmit={handlePagar}>
                                    <div className="mb-3">
                                        {(Object.keys(nombresMetodo) as Metodo[]).map((m) => (
                                            <div className="form-check mb-2" key={m}>
                                                <input className="form-check-input" type="radio" id={m} name="metodo"
                                                    checked={metodo === m} onChange={() => setMetodo(m)} />
                                                <label className="form-check-label fw-semibold" htmlFor={m}>
                                                    {nombresMetodo[m]}
                                                </label>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="alert alert-light border small">
                                        Pago simulado: no se solicitan ni se guardan datos de tarjeta.
                                    </div>

                                    <button type="submit" className="btn btn-lg btn-proper w-100">
                                        Pagar {formatearPesos(total)}
                                    </button>
                                </form>
                            </div>

                            <div className="col-lg-5">
                                <h3 className="fw-bold text-proper mb-3">Resumen</h3>
                                <div className="card shadow-lg border-0 p-4">
                                    {carrito.map((i) => (
                                        <div key={i.id} className="d-flex justify-content-between mb-2">
                                            <span>{i.cantidad} × {i.nombre}</span>
                                            <span>{formatearPesos(i.precio_nuevo * i.cantidad)}</span>
                                        </div>
                                    ))}
                                    <hr />
                                    <div className="d-flex justify-content-between fw-bold text-proper">
                                        <span>Total</span>
                                        <span>{formatearPesos(total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}