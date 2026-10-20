// Parámetros que el usuario elige para cada ejecución del web scraping.
// Por ahora solo se aceptan estos valores.
export type Mascota = 'gato' | 'perro';
export type Alimento = 'seco' | 'humedo';

export type Consulta = {
  mascota: Mascota;
  alimento: Alimento;
};

// Clave de cada combinación, por ejemplo "gato_seco".
// Cada Page Object usa esta clave para guardar su URL de listado.
export type ClaveConsulta = `${Mascota}_${Alimento}`;

// URL de listado por combinación. Si una combinación no existe en el sitio, simplemente no se escribe.
export type UrlsListado = Partial<Record<ClaveConsulta, string>>;

export const MASCOTAS: Mascota[] = ['gato', 'perro'];
export const ALIMENTOS: Alimento[] = ['seco', 'humedo'];

// Lo que se usa si el usuario no indica nada (igual que la versión anterior)
export const CONSULTA_POR_DEFECTO: Consulta = { mascota: 'gato', alimento: 'seco' };

export function crearClave(consulta: Consulta): ClaveConsulta {
  return `${consulta.mascota}_${consulta.alimento}`;
}

// Textos que se escriben en las columnas "Tipo mascota" y "Tipo Producto" del Excel
export function textoMascota(mascota: Mascota): string {
  return mascota === 'gato' ? 'Gatos' : 'Perros';
}

export function textoAlimento(alimento: Alimento): string {
  return alimento === 'seco' ? 'Alimento seco' : 'Alimento húmedo';
}
