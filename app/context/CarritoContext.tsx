"use client";

import { createContext, useState, useContext, ReactNode } from 'react';

export type Producto = {
    id: number | string; 
    nombre: string;
    imagen: string;
    precio_nuevo: number;
};

export type ItemCarrito = Producto & {
    cantidad: number;
};

type CarritoContextType = {
    carrito: ItemCarrito[];
    agregarAlCarrito: (producto: Producto) => void;
    sumarCantidad: (id: Producto['id']) => void;
    restarCantidad: (id: Producto['id']) => void;
    eliminarDelCarrito: (id: Producto['id']) => void;
    vaciarCarrito: () => void;
    total: number;
    isOpen: boolean;
    setIsOpen: (abierto: boolean) => void;
};

const CarritoContext = createContext<CarritoContextType | undefined>(undefined);

export function CarritoProvider({ children }: { children: ReactNode }) {
    const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    // Función para agregar un producto
    const agregarAlCarrito = (producto: Producto) => {
        setCarrito((prev) => {
            // verificamos si el producto ya está en el carrito
            const existe = prev.find(item => item.id === producto.id);
            if (existe) {
                // Si existe, le sumamos 1 a la cantidad
                return prev.map(item => item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item);
            }
            // Si no existe, lo agregamos con cantidad 1
            return [...prev, { ...producto, cantidad: 1 }];
        });
        setIsOpen(true);
    };

    const sumarCantidad = (id: Producto['id']) => {
        setCarrito((prev) =>
            prev.map(item => item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item)
        );
    };

    const restarCantidad = (id: Producto['id']) => {
        setCarrito((prev) => {
            return prev.map(item => {
                if (item.id === id) {
                    return { ...item, cantidad: item.cantidad - 1 };
                }
                return item;
            }).filter(item => item.cantidad > 0);
        });
    };

    // Eliminar un producto
    const eliminarDelCarrito = (id: Producto['id']) => {
        setCarrito((prev) => prev.filter(item => item.id !== id));
    };

    // Limpiar todo
    const vaciarCarrito = () => {
        setCarrito([]);
    };

    // Calculamos el total a pagar
    const total = carrito.reduce((acc, item) => acc + (item.precio_nuevo * item.cantidad), 0);

    return (
        <CarritoContext.Provider value={{
            carrito,
            agregarAlCarrito,
            sumarCantidad,
            restarCantidad,
            eliminarDelCarrito,
            total,
            isOpen,
            setIsOpen,
            vaciarCarrito
        }}>
            {children}
        </CarritoContext.Provider>
    );
}

// Función para usar el carrito en todas las páginas
export function useCarrito() {
    const ctx = useContext(CarritoContext);
    if (!ctx) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>');
    return ctx;
}