// Datos de una presentación de un producto (una fila del Excel).
// Cada Page Object devuelve una lista de estos objetos.
export type Producto = {
  nombre: string;
  marca: string;
  fabricante: string;
  presentacion: string;
  precio: number;
  masVendido: string; // "Si" o "No"; "(N/A)" si la plataforma no ordena por ventas
};
