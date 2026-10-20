import { ALIMENTOS, Alimento, CONSULTA_POR_DEFECTO, MASCOTAS, Mascota } from '../models/Consulta';
import { ejecutarYGuardar } from '../utils/scraper';
import { resolverPlataformas, Seleccion } from '../utils/seleccion';

// Punto de entrada único. Ejemplos:
//   npm run scrape -- --mascota=perro --alimento=humedo --plataformas=animals,kanu
//   npm run scrape -- --mascota=gato --alimento=seco --excluir=keiko,amiscot
//   npm run scrape -- --mascota=gato --alimento=seco            (todas las plataformas)

// Lee los argumentos con formato --nombre=valor y los devuelve como un objeto
function leerArgumentos(): Record<string, string> {
  const argumentos: Record<string, string> = {};
  for (const texto of process.argv.slice(2)) {
    const coincidencia = texto.match(/^--([a-z]+)=(.*)$/);
    if (!coincidencia) {
      throw new Error(`Argumento no válido: "${texto}". Usa el formato --nombre=valor`);
    }
    argumentos[coincidencia[1]] = coincidencia[2];
  }
  return argumentos;
}

// Quita tildes y mayúsculas: "Húmedo" -> "humedo"
function normalizar(texto: string): string {
  return texto.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function leerMascota(valor: string | undefined): Mascota {
  if (valor === undefined) {
    return CONSULTA_POR_DEFECTO.mascota;
  }
  const texto = normalizar(valor).replace(/s$/, ''); // acepta "gatos" y "perros"
  const mascota = MASCOTAS.find((m) => m === texto);
  if (!mascota) {
    throw new Error(`Mascota no válida: "${valor}". Opciones: ${MASCOTAS.join(', ')}`);
  }
  return mascota;
}

function leerAlimento(valor: string | undefined): Alimento {
  if (valor === undefined) {
    return CONSULTA_POR_DEFECTO.alimento;
  }
  const alimento = ALIMENTOS.find((a) => a === normalizar(valor));
  if (!alimento) {
    throw new Error(`Alimento no válido: "${valor}". Opciones: ${ALIMENTOS.join(', ')}`);
  }
  return alimento;
}

function separarLista(valor: string): string[] {
  return valor.split(',').filter((v) => v.trim() !== '');
}

// --plataformas=todas | a,b,c   o   --excluir=a,b   (si no se indica nada: todas)
function leerSeleccion(argumentos: Record<string, string>): Seleccion {
  const elegidas = argumentos.plataformas;
  const excluidas = argumentos.excluir;

  if (elegidas !== undefined && excluidas !== undefined) {
    throw new Error('Usa --plataformas o --excluir, no los dos a la vez.');
  }
  if (excluidas !== undefined) {
    return { modo: 'excluir', plataformas: separarLista(excluidas) };
  }
  if (elegidas === undefined || normalizar(elegidas) === 'todas') {
    return { modo: 'todas' };
  }
  return { modo: 'elegir', plataformas: separarLista(elegidas) };
}

async function main() {
  const argumentos = leerArgumentos();
  const consulta = { mascota: leerMascota(argumentos.mascota), alimento: leerAlimento(argumentos.alimento) };
  const claves = resolverPlataformas(leerSeleccion(argumentos));

  console.log(`Mascota: ${consulta.mascota} | Alimento: ${consulta.alimento}`);
  console.log(`Plataformas: ${claves.join(', ')}`);
  await ejecutarYGuardar(claves, consulta);
}

main().catch((error) => {
  console.log(`Error: ${error.message}`);
  process.exit(1);
});
