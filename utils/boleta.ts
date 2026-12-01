export type ItemBoleta = {
    id: number | string;
    nombre: string;
    precio: number;
    cantidad: number;
};

export type Venta = {
    fecha: string;
    cliente: string;
    correo: string;
    metodo: string;
    items: ItemBoleta[];
    total: number;
};


export type Boleta = Venta & { numero: string };

export const formatearPesos = (n: number) =>
    n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });