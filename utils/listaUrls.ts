import * as fs from 'fs';
import * as path from 'path';
import { plataformas } from './plataformas';

// Una línea de resources/list_of_url.md
export type PlataformaDeLista = {
  numero: number;
  nombre: string;
  url: string;
  clave: string; // clave del Page Object ('' si no existe uno para esta URL)
  excluida: boolean;
  motivo: string; // por qué está excluida ('' si no lo está)
};

const RUTA_LISTA = path.join(__dirname, '..', 'resources', 'list_of_url.md');

// Lee resources/list_of_url.md (la fuente de verdad de las plataformas).
// Formato de cada línea: 1. *[Nombre](https://sitio.com/)*
// Una línea tachada con ~~ ... ~~ queda excluida.
export function leerListaPlataformas(ruta: string = RUTA_LISTA): PlataformaDeLista[] {
  const lineas = fs.readFileSync(ruta, 'utf-8').split(/\r?\n/);
  const lista: PlataformaDeLista[] = [];

  for (const linea of lineas) {
    const coincidencia = linea.match(/^\s*(\d+)\.\s*(~~)?\s*\*?\[(.+?)\]\((.+?)\)\*?\s*(~~)?\s*$/);
    if (!coincidencia) {
      continue;
    }
    const url = coincidencia[4];
    const tachada = coincidencia[2] === '~~';
    const plataforma = plataformas.find((p) => url.includes(p.dominio));

    let motivo = '';
    if (tachada) {
      motivo = 'excluida en la lista';
    } else if (!plataforma) {
      motivo = 'no tiene Page Object';
    }

    lista.push({
      numero: Number(coincidencia[1]),
      nombre: coincidencia[3],
      url,
      clave: plataforma ? plataforma.clave : '',
      excluida: motivo !== '',
      motivo,
    });
  }
  return lista;
}

// Solo las plataformas que se pueden ejecutar (no excluidas y con Page Object)
export function leerPlataformasDisponibles(): PlataformaDeLista[] {
  return leerListaPlataformas().filter((p) => !p.excluida);
}
