'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/app/context/AuthContext';
import { useCarrito } from '@/app/context/CarritoContext';
import { Boleta, formatearPesos } from '@/utils/boleta';

type Metodo = 'credito' | 'debito' | 'transferencia';

const nombresMetodo: Record<Metodo, string> = {
    credito: 'Tarjeta de crédito',
    debito: 'Tarjeta de débito',
    transferencia: 'Transferencia bancaria',
};

export default function PagoPage() {
    const router = useRouter();
    const { sesion, cargando } = useAuth();
    const { carrito, vaciarCarrito, total } = useCarrito();

    const [metodo, setMetodo] = useState<Metodo>('credito');
    const [titular, setTitular] = useState('');
    const [numero, setNumero] = useState('');
    const [vence, setVence] = useState('');
    const [cvv, setCvv] = useState('');
    const [procesando, setProcesando] = useState(false);

    useEffect(() => {
        if (!cargando && !sesion) router.push('/login');
    }, [cargando, sesion, router]);

    const esTarjeta = metodo !== 'transferencia';

    const validar = () => {
        if (!esTarjeta) return true;
        if (titular.trim().length < 3) return 'Ingresa el nombre del titular';
        if (!/^\d{16}$/.test(numero)) return 'El número de tarjeta debe tener 16 dígitos';
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vence)) return 'El vencimiento debe tener formato MM/AA';
        if (!/^\d{3}$/.test(cvv)) return 'El CVV debe tener 3 dígitos';
        return true;
    };

    const handlePagar = (event: React.SyntheticEvent) => {
        event.preventDefault();
        const resultado = validar();
        if (resultado !== true) {
            alert(resultado);
            return;
        }

        setProcesando(true);

        // Simula el tiempo que toma procesar el pago
        setTimeout(() => {
            const boleta: Boleta = {
                numero: 'B-' + Date.now().toString().slice(-8),
                fecha: new Date().toLocaleString('es-CL'),
                cliente: sesion?.nombreCompleto ?? '',
                correo: sesion?.nombreUsuario ?? '',
                // Solo guardamos los últimos 4 dígitos, nunca la tarjeta completa
                metodo: esTarjeta
                    ? `${nombresMetodo[metodo]} terminada en ${numero.slice(-4)}`
                    : nombresMetodo[metodo],
                items: carrito.map((i) => ({
                    nombre: i.nombre,
                    precio: i.precio_nuevo,
                    cantidad: i.cantidad,
                })),
                total,
            };

            sessionStorage.setItem('boleta', JSON.stringify(boleta));
            vaciarCarrito();
            router.push('/boleta');
        }, 1500);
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
                            {/* FORMULARIO DE PAGO */}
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

                                    {esTarjeta ? (
                                        <>
                                            <div className="mb-3">
                                                <label htmlFor="titular" className="form-label fw-bold text-proper small">Nombre del titular</label>
                                                <input id="titular" className="form-control bg-light" value={titular}
                                                    onChange={(e) => setTitular(e.target.value)} />
                                            </div>
                                            <div className="mb-3">
                                                <label htmlFor="numero" className="form-label fw-bold text-proper small">Número de tarjeta</label>
                                                <input id="numero" className="form-control bg-light" inputMode="numeric"
                                                    maxLength={16} placeholder="16 dígitos" value={numero}
                                                    onChange={(e) => setNumero(e.target.value.replace(/\D/g, ''))} />
                                            </div>
                                            <div className="row g-3 mb-3">
                                                <div className="col-6">
                                                    <label htmlFor="vence" className="form-label fw-bold text-proper small">Vencimiento</label>
                                                    <input id="vence" className="form-control bg-light" maxLength={5}
                                                        placeholder="MM/AA" value={vence} onChange={(e) => setVence(e.target.value)} />
                                                </div>
                                                <div className="col-6">
                                                    <label htmlFor="cvv" className="form-label fw-bold text-proper small">CVV</label>
                                                    <input id="cvv" type="password" className="form-control bg-light" inputMode="numeric"
                                                        maxLength={3} value={cvv}
                                                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))} />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="alert alert-light border mb-3">
                                            <p className="mb-1 fw-bold text-proper">Datos para transferir</p>
                                            <p className="mb-0 small">Proper SpA · Cuenta corriente 000-000000-00 · pagos@proper.cl</p>
                                        </div>
                                    )}

                                    <button type="submit" className="btn btn-lg btn-proper w-100" disabled={procesando}>
                                        {procesando ? 'Procesando pago...' : `Pagar ${formatearPesos(total)}`}
                                    </button>
                                </form>
                            </div>

                            {/* RESUMEN */}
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