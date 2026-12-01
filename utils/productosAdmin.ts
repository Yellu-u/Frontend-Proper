import { apiFetch } from '@/utils/api';

export type DatosProducto = {
        nombre: string;
        lineaId: number;
        precio: number;
        precioAnterior: number | null;
        descripcion: string;
        imagen: string;
        stockActual: number;
        stockMinimo: number;
};

export type RegistroInventario = {
        id: number;
        stockActual: number;
        stockMinimo: number;
};

async function errorDe(res: Response, base: string): Promise<Error> {
        let detalle = '';
        try {
                detalle = (await res.text()).slice(0, 150);
        } catch {
                // sin detalle
        }
        return new Error(`${base} (código ${res.status})${detalle ? ': ' + detalle : ''}`);
}

// Cuerpo que espera service-productos. Si tus campos se llaman distinto, se cambia aquí.
function cuerpoProducto(d: DatosProducto, id?: number) {
        return {
                ...(id !== undefined ? { productoId: id } : {}),
                productoNombre: d.nombre,
                precio: d.precio,
                precioDescuento: d.precioAnterior,
                descripcion: d.descripcion,
                imagen: d.imagen,
                linea: { lineaId: d.lineaId },
        };
}

// Cuerpo que espera service-inventario
function cuerpoInventario(productoId: number, d: DatosProducto) {
        return {
                stockActual: d.stockActual,
                stockMinimo: d.stockMinimo,
                fechaActualizacion: new Date().toISOString().slice(0, 10),
                productoId,
                pedidoId: null,
        };
}

export async function obtenerInventario(productoId: number): Promise<RegistroInventario | null> {
        const res = await apiFetch(`/api/v1/inventario/producto/${productoId}`);
        if (res.status === 404) return null;
        if (!res.ok) throw await errorDe(res, 'No se pudo leer el inventario');
        const data = await res.json();
        const r = Array.isArray(data) ? data[0] : data;
        if (!r) return null;
        return {
                id: Number(r.inventarioId ?? r.id ?? r.idInventario),
                stockActual: Number(r.stockActual ?? 0),
                stockMinimo: Number(r.stockMinimo ?? 0),
        };
}

export async function crearProducto(d: DatosProducto): Promise<number> {
        const res = await apiFetch('/api/v1/productos', {
                method: 'POST',
                body: JSON.stringify(cuerpoProducto(d)),
        });
        if (!res.ok) throw await errorDe(res, 'No se pudo crear el producto');

        const creado = await res.json();
        const id = Number(creado.productoId ?? creado.id);
        if (!id) throw new Error('El producto se creó, pero el servidor no devolvió su id');

        const resInv = await apiFetch('/api/v1/inventario', {
                method: 'POST',
                body: JSON.stringify(cuerpoInventario(id, d)),
        });
        if (!resInv.ok) throw await errorDe(resInv, 'El producto se creó, pero no se pudo registrar su inventario');

        return id;
}

export async function actualizarProducto(id: number, d: DatosProducto): Promise<void> {
        const res = await apiFetch(`/api/v1/productos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(cuerpoProducto(d, id)),
        });
        if (!res.ok) throw await errorDe(res, 'No se pudo actualizar el producto');

        let existente: RegistroInventario | null = null;
        try {
                existente = await obtenerInventario(id);
        } catch {
                existente = null;
        }
        if (existente && !Number.isFinite(existente.id)) {
                throw new Error('No se pudo identificar el registro de inventario del producto');
        }

        const resInv = existente
                ? await apiFetch(`/api/v1/inventario/${existente.id}`, {
                        method: 'PUT',
                        body: JSON.stringify(cuerpoInventario(id, d)),
                })
                : await apiFetch('/api/v1/inventario', {
                        method: 'POST',
                        body: JSON.stringify(cuerpoInventario(id, d)),
                });
        if (!resInv.ok) throw await errorDe(resInv, 'El producto se actualizó, pero no se pudo actualizar su inventario');
}

export async function eliminarProducto(id: number): Promise<void> {
        const res = await apiFetch(`/api/v1/productos/${id}`, { method: 'DELETE' });
        if (!res.ok) throw await errorDe(res, 'No se pudo eliminar el producto');

        // También se elimina su registro de inventario (si falla, no se bloquea)
        try {
                await apiFetch(`/api/v1/inventario/producto/${id}`, { method: 'DELETE' });
        } catch {
                // el producto ya fue eliminado
        }
}