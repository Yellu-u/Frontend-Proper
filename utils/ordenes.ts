'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/utils/api';

export type DetalleOrden = {
        id: number | string;
        productoId: number;
        cantidad: number;
        precioUnitario: number;
        subtotal: number;
};

export type Orden = {
        id: number;
        fecha: string;
        estado: string;
        clienteId: number | null;
        vendedorId: number | null;
        detalles: DetalleOrden[];
        total: number;
};

// Convierte un pedido del backend a la forma que usa el panel.
// El total no existe en la tabla pedido: se calcula sumando los subtotales de los detalles.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function adaptarOrden(o: any): Orden {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const detalles: DetalleOrden[] = (o.detalles ?? o.detallePedidos ?? o.detalle ?? []).map((d: any, i: number) => {
                const cantidad = Number(d.cantidad ?? 0);
                const precioUnitario = Number(d.precioUnitario ?? d.precio_unitario ?? 0);
                return {
                        id: d.detalleId ?? d.id ?? i,
                        productoId: Number(d.productoId ?? d.producto?.productoId ?? 0),
                        cantidad,
                        precioUnitario,
                        subtotal: Number(d.subtotal ?? cantidad * precioUnitario),
                };
        });

        const sumaDetalles = detalles.reduce((acc, d) => acc + d.subtotal, 0);
        const totalBackend = o.total ?? o.montoTotal;

        return {
                id: Number(o.pedidoId ?? o.id),
                fecha: o.fecha ?? '',
                estado: o.estado ?? '',
                clienteId: o.clienteId ?? o.cliente?.clienteId ?? null,
                vendedorId: o.vendedorId ?? o.vendedor?.vendedorId ?? null,
                detalles,
                total: totalBackend !== undefined && totalBackend !== null ? Number(totalBackend) : sumaDetalles,
        };
}

// Color de la etiqueta según el estado de la orden
export function claseEstado(estado: string): string {
        switch (estado.toUpperCase()) {
                case 'PENDIENTE':
                        return 'bg-warning text-dark';
                case 'PAGADO':
                case 'COMPLETADO':
                        return 'bg-success';
                case 'CANCELADO':
                        return 'bg-danger';
                default:
                        return 'bg-secondary';
        }
}

export async function obtenerOrdenes(): Promise<Orden[]> {
        const res = await apiFetch('/api/v1/pedido');
        if (!res.ok) throw new Error('No se pudieron cargar las órdenes');
        const data = await res.json();
        return Array.isArray(data) ? data.map(adaptarOrden) : [];
}

export async function obtenerOrden(id: number): Promise<Orden | null> {
        const res = await apiFetch(`/api/v1/pedido/${id}`);
        if (res.status === 404) return null;
        if (!res.ok) throw new Error('No se pudo cargar la orden');
        return adaptarOrden(await res.json());
}

export function useOrdenes() {
        const [ordenes, setOrdenes] = useState<Orden[]>([]);
        const [cargando, setCargando] = useState(true);
        const [error, setError] = useState<string | null>(null);

        useEffect(() => {
                let activo = true;
                obtenerOrdenes()
                        .then((lista) => { if (activo) setOrdenes(lista); })
                        .catch(() => { if (activo) setError('No se pudieron cargar las órdenes.'); })
                        .finally(() => { if (activo) setCargando(false); });
                return () => { activo = false; };
        }, []);

        return { ordenes, cargando, error };
}

export function useOrden(id: number) {
        const [orden, setOrden] = useState<Orden | null>(null);
        const [cargando, setCargando] = useState(true);
        const [error, setError] = useState<string | null>(null);

        useEffect(() => {
                let activo = true;
                obtenerOrden(id)
                        .then((o) => { if (activo) setOrden(o); })
                        .catch(() => { if (activo) setError('No se pudo cargar la orden.'); })
                        .finally(() => { if (activo) setCargando(false); });
                return () => { activo = false; };
        }, [id]);

        return { orden, cargando, error };
}