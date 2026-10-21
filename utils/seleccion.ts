import { leerPlataformasDisponibles } from './listaUrls';

// Qué eligió el usuario: elegir algunas, excluir algunas o todas
export type Seleccion =
  | { modo: 'todas' }
  | { modo: 'elegir'; plataformas: string[] }
  | { modo: 'excluir'; plataformas: string[] };

// Convierte lo que escribió el usuario en claves válidas.
// Cada valor puede ser la clave ("animals"), el número de la lista ("1") o el nombre ("Kanu Pet").
// Si algún valor no existe, lanza un error con las opciones válidas.
function buscarClaves(valores: string[]): string[] {
  const disponibles = leerPlataformasDisponibles();
  const claves: string[] = [];

  for (const valor of valores) {
    const texto = valor.trim().toLowerCase();
    const encontrada = disponibles.find(
      (p) => p.clave === texto || String(p.numero) === texto || p.nombre.toLowerCase() === texto
    );
    if (!encontrada) {
      const opciones = disponibles.map((p) => `${p.clave} (${p.numero})`).join(', ');
      throw new Error(`Plataforma no válida: "${valor}". Opciones: ${opciones}`);
    }
    if (!claves.includes(encontrada.clave)) {
      claves.push(encontrada.clave);
    }
  }
  return claves;
}

// Devuelve las claves de las plataformas a ejecutar, en el orden de resources/list_of_url.md
export function resolverPlataformas(seleccion: Seleccion): string[] {
  const todas = leerPlataformasDisponibles().map((p) => p.clave);

  if (seleccion.modo === 'todas') {
    return todas;
  }

  const indicadas = buscarClaves(seleccion.plataformas);
  if (indicadas.length === 0) {
    throw new Error('Debes indicar al menos una plataforma.');
  }

  const resultado =
    seleccion.modo === 'elegir' ? todas.filter((c) => indicadas.includes(c)) : todas.filter((c) => !indicadas.includes(c));

  if (resultado.length === 0) {
    throw new Error('Con esa selección no queda ninguna plataforma para ejecutar.');
  }
  return resultado;
}
