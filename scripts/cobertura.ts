import { chromium } from 'playwright';
import { ALIMENTOS, MASCOTAS } from '../models/Consulta';
import { leerPlataformasDisponibles } from '../utils/listaUrls';
import { plataformas } from '../utils/plataformas';

// Muestra qué combinaciones (mascota + alimento) tiene cada plataforma.
// Si falta alguna, el scraping la omite; aquí se ve de un vistazo cuáles son.
async function main() {
  const navegador = await chromium.launch();
  const page = await navegador.newPage();
  let faltantes = 0;

  for (const disponible of leerPlataformasDisponibles()) {
    const plataforma = plataformas.find((p) => p.clave === disponible.clave)!;
    const columnas: string[] = [];

    for (const mascota of MASCOTAS) {
      for (const alimento of ALIMENTOS) {
        const sitio = plataforma.crearPagina(page, { mascota, alimento });
        const estado = sitio.soportaConsulta() ? 'OK' : 'FALTA';
        if (estado === 'FALTA') {
          faltantes++;
        }
        columnas.push(`${mascota}_${alimento}: ${estado}`);
      }
    }
    console.log(`${disponible.nombre.padEnd(24)} ${columnas.join(' | ')}`);
  }

  await navegador.close();
  console.log(faltantes === 0 ? 'Todas las plataformas tienen las 4 combinaciones.' : `Combinaciones faltantes: ${faltantes}`);
}

main();
