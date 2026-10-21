// Cuántos productos se marcan como "Más vendido" = "Si" en cada plataforma
export const CANTIDAD_MAS_VENDIDOS = 10;

// Cuántos productos del listado se leen en total por plataforma.
// Los primeros 10 son "Si" y el resto hasta completar este número son "No".
export const TOTAL_PRODUCTOS_A_LEER = 30;

// Cuántos links se cargan del listado: unos pocos más que los productos a leer,
// para poder reemplazar los que se descarten (por ejemplo, productos de la otra mascota).
export const LINKS_A_CARGAR = TOTAL_PRODUCTOS_A_LEER + 10;

// Texto cuando un dato no está publicado en el sitio
export const NO_DISPONIBLE = 'No disponible';

// Texto cuando la presentación no existe (ni peso ni sabor), para que la celda no quede vacía
export const NO_APLICA = 'N/A';

// Texto de la columna "Más vendido" en las plataformas que no ordenan ni identifican sus más vendidos
export const MAS_VENDIDO_NO_APLICA = '(N/A)';
