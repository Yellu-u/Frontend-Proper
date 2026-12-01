'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import RutaProtegida from '@/components/RutaProtegida';
import FormularioProducto from '@/components/FormularioProducto';
import { useProducto, IMAGEN_POR_DEFECTO } from '@/utils/productos';
import { actualizarProducto, obtenerInventario, RegistroInventario } from '@/utils/productosAdmin';

export default function EditarProducto() {
        const params = useParams();
        const router = useRouter();
        const id = Number(params.id);
        const { producto, cargando, error } = useProducto(id);

        // undefined = cargando; null = el producto no tiene registro de inventario
        const [inventario, setInventario] = useState<RegistroInventario | null | undefined>(undefined);

        useEffect(() => {
                let activo = true;
                obtenerInventario(id)
                        .then((r) => { if (activo) setInventario(r); })
                        .catch(() => { if (activo) setInventario(null); });
                return () => { activo = false; };
        }, [id]);

        return (
                <RutaProtegida roles={['ADMINISTRADOR']} sinAcceso="/admin">
                        {(cargando || inventario === undefined) && <p className="text-muted">Cargando producto...</p>}
                        {error && <p className="text-danger">{error}</p>}
                        {!cargando && !error && inventario !== undefined && !producto && <p>Producto no encontrado.</p>}

                        {producto && inventario !== undefined && (
                                <div>
                                        <div className="d-flex justify-content-between align-items-center mb-4">
                                                <h2 className="fw-bold text-proper mb-0">Editar producto N° {producto.id}</h2>
                                                <Link href="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
                                        </div>

                                        <FormularioProducto
                                                textoBoton="Guardar cambios"
                                                inicial={{
                                                        nombre: producto.nombre,
                                                        lineaId: String(producto.lineaId),
                                                        precio: String(producto.precio_nuevo),
                                                        precioAnterior: producto.precio_descuento !== producto.precio_nuevo ? String(producto.precio_descuento) : '',
                                                        descripcion: producto.descripcion,
                                                        imagen: producto.imagen === IMAGEN_POR_DEFECTO ? '' : producto.imagen,
                                                        stockActual: String(inventario?.stockActual ?? producto.stock ?? 0),
                                                        stockMinimo: String(inventario?.stockMinimo ?? 5),
                                                }}
                                                onGuardar={async (datos) => {
                                                        await actualizarProducto(producto.id, datos);
                                                        router.push('/admin/productos');
                                                }}
                                        />
                                </div>
                        )}
                </RutaProtegida>
        );
}