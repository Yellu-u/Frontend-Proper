'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import RutaProtegida from '@/components/RutaProtegida';
import FormularioProducto from '@/components/FormularioProducto';
import { crearProducto } from '@/utils/productosAdmin';

export default function NuevoProducto() {
        const router = useRouter();

        return (
                <RutaProtegida roles={['ADMINISTRADOR']} sinAcceso="/admin">
                        <div>
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                        <h2 className="fw-bold text-proper mb-0">Nuevo producto</h2>
                                        <Link href="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
                                </div>

                                <FormularioProducto
                                        textoBoton="Crear producto"
                                        onGuardar={async (datos) => {
                                                await crearProducto(datos);
                                                router.push('/admin/productos');
                                        }}
                                />
                        </div>
                </RutaProtegida>
        );
}