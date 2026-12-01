'use client';

import { useMemo, useState } from 'react';
import { useProductos } from '@/utils/productos';
import { DatosProducto } from '@/utils/productosAdmin';

export type ValoresFormulario = {
        nombre: string;
        lineaId: string;
        precio: string;
        precioAnterior: string;
        descripcion: string;
        imagen: string;
        stockActual: string;
        stockMinimo: string;
};

const VACIO: ValoresFormulario = {
        nombre: '',
        lineaId: '',
        precio: '',
        precioAnterior: '',
        descripcion: '',
        imagen: '',
        stockActual: '0',
        stockMinimo: '5',
};

export default function FormularioProducto({
        inicial,
        textoBoton,
        onGuardar,
}: {
        inicial?: Partial<ValoresFormulario>;
        textoBoton: string;
        onGuardar: (datos: DatosProducto) => Promise<void>;
}) {
        const [valores, setValores] = useState<ValoresFormulario>({ ...VACIO, ...inicial });
        const [error, setError] = useState<string | null>(null);
        const [enviando, setEnviando] = useState(false);
        const { productos } = useProductos();

        // Las líneas disponibles se sacan de los productos existentes
        const lineas = useMemo(() => {
                const mapa = new Map<number, string>();
                productos.forEach((p) => {
                        if (p.lineaId) mapa.set(p.lineaId, p.categoria);
                });
                return Array.from(mapa, ([id, nombre]) => ({ id, nombre })).sort((a, b) => a.id - b.id);
        }, [productos]);

        const cambiar = (campo: keyof ValoresFormulario) =>
                (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
                        const valor = e.target.value;
                        setValores((prev) => ({ ...prev, [campo]: valor }));
                };

        const enviar = async (event: React.SyntheticEvent) => {
                event.preventDefault();
                setError(null);

                const nombre = valores.nombre.trim();
                const precio = Number(valores.precio);
                const precioAnterior = valores.precioAnterior.trim() === '' ? null : Number(valores.precioAnterior);
                const stockActual = Number(valores.stockActual);
                const stockMinimo = Number(valores.stockMinimo);

                if (!nombre || nombre.length > 100) {
                        setError('El nombre es obligatorio y debe tener máximo 100 caracteres.');
                        return;
                }
                if (!valores.lineaId) {
                        setError('Selecciona una línea.');
                        return;
                }
                if (!Number.isFinite(precio) || precio <= 0) {
                        setError('El precio debe ser mayor a 0.');
                        return;
                }
                if (precioAnterior !== null && (!Number.isFinite(precioAnterior) || precioAnterior < 0)) {
                        setError('El precio anterior debe ser un número válido, o dejarse vacío.');
                        return;
                }
                if (!Number.isInteger(stockActual) || stockActual < 0 || !Number.isInteger(stockMinimo) || stockMinimo < 0) {
                        setError('El stock actual y el stock mínimo deben ser números enteros desde 0.');
                        return;
                }
                if (valores.descripcion.length > 500) {
                        setError('La descripción puede tener máximo 500 caracteres.');
                        return;
                }
                if (valores.imagen.length > 255) {
                        setError('La ruta de la imagen es demasiado larga.');
                        return;
                }

                setEnviando(true);
                try {
                        await onGuardar({
                                nombre,
                                lineaId: Number(valores.lineaId),
                                precio,
                                precioAnterior,
                                descripcion: valores.descripcion.trim(),
                                imagen: valores.imagen.trim(),
                                stockActual,
                                stockMinimo,
                        });
                } catch (err) {
                        setError(err instanceof Error ? err.message : 'No se pudo guardar el producto.');
                } finally {
                        setEnviando(false);
                }
        };

        return (
                <form onSubmit={enviar} className="card shadow-sm p-4">
                        {error && <div className="alert alert-danger">{error}</div>}

                        <div className="row g-3">
                                <div className="col-md-8">
                                        <label htmlFor="nombre" className="form-label fw-bold small">NOMBRE</label>
                                        <input id="nombre" type="text" className="form-control" value={valores.nombre} onChange={cambiar('nombre')} required />
                                </div>
                                <div className="col-md-4">
                                        <label htmlFor="linea" className="form-label fw-bold small">LÍNEA</label>
                                        <select id="linea" className="form-select" value={valores.lineaId} onChange={cambiar('lineaId')} required>
                                                <option value="">Selecciona...</option>
                                                {lineas.map((l) => (
                                                        <option key={l.id} value={l.id}>{l.nombre}</option>
                                                ))}
                                        </select>
                                </div>

                                <div className="col-md-3">
                                        <label htmlFor="precio" className="form-label fw-bold small">PRECIO ($)</label>
                                        <input id="precio" type="number" min="0" step="any" className="form-control" value={valores.precio} onChange={cambiar('precio')} required />
                                </div>
                                <div className="col-md-3">
                                        <label htmlFor="precioAnterior" className="form-label fw-bold small">PRECIO ANTERIOR ($)</label>
                                        <input id="precioAnterior" type="number" min="0" step="any" className="form-control" value={valores.precioAnterior} onChange={cambiar('precioAnterior')} placeholder="Opcional" />
                                </div>
                                <div className="col-md-3">
                                        <label htmlFor="stockActual" className="form-label fw-bold small">STOCK ACTUAL</label>
                                        <input id="stockActual" type="number" min="0" step="1" className="form-control" value={valores.stockActual} onChange={cambiar('stockActual')} required />
                                </div>
                                <div className="col-md-3">
                                        <label htmlFor="stockMinimo" className="form-label fw-bold small">STOCK MÍNIMO</label>
                                        <input id="stockMinimo" type="number" min="0" step="1" className="form-control" value={valores.stockMinimo} onChange={cambiar('stockMinimo')} required />
                                </div>

                                <div className="col-12">
                                        <label htmlFor="descripcion" className="form-label fw-bold small">DESCRIPCIÓN</label>
                                        <textarea id="descripcion" className="form-control" rows={3} value={valores.descripcion} onChange={cambiar('descripcion')} />
                                </div>

                                <div className="col-md-8">
                                        <label htmlFor="imagen" className="form-label fw-bold small">IMAGEN (ruta)</label>
                                        <input id="imagen" type="text" className="form-control" value={valores.imagen} onChange={cambiar('imagen')} placeholder="/assets/img/main/mi-producto.jpg" />
                                        <div className="form-text">La imagen debe existir en la carpeta public del frontend. Si queda vacía, se usa el logo.</div>
                                </div>
                                <div className="col-md-4 d-flex align-items-center justify-content-center">
                                        {valores.imagen.startsWith('/') && (
                                                <img src={valores.imagen} alt="Vista previa" style={{ maxHeight: '110px', objectFit: 'contain' }} />
                                        )}
                                </div>
                        </div>

                        <div className="d-flex justify-content-end mt-4">
                                <button type="submit" className="btn btn-proper px-4" disabled={enviando}>
                                        {enviando ? 'Guardando...' : textoBoton}
                                </button>
                        </div>
                </form>
        );
}