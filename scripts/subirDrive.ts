import * as fs from 'fs';
import * as path from 'path';
import * as ExcelJS from 'exceljs';
import { leerEnv } from '../utils/env';

// Copia los Excel de outputs/ a la carpeta local que Google Drive para escritorio sincroniza.
// La ruta va en el archivo .env (RUTA_LOCAL_DRIVE). Ejemplos:
//   npm run subir-drive                      (copia lo que falte)
//   npm run subir-drive -- --borrar-antiguos (además borra de outputs los antiguos ya copiados)
//   npm run subir-drive -- --solo-revisar    (no copia ni borra, solo muestra qué haría)

const CARPETA_OUTPUTS = path.join(process.cwd(), 'outputs');
const FORMATO_NOMBRE = /^output_\d{2}_\d{8}\.xlsx$/;

function formatearFecha(fecha: Date): string {
  return fecha.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// Un Excel es válido si exceljs puede abrirlo
async function sePuedeAbrir(archivo: string): Promise<boolean> {
  try {
    await new ExcelJS.Workbook().xlsx.readFile(archivo);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const borrarAntiguos = process.argv.includes('--borrar-antiguos');
  const soloRevisar = process.argv.includes('--solo-revisar');

  const carpetaDrive = leerEnv().RUTA_LOCAL_DRIVE;
  if (!carpetaDrive) {
    throw new Error('Falta RUTA_LOCAL_DRIVE en el archivo .env (carpeta sincronizada con Google Drive).');
  }
  if (!fs.existsSync(carpetaDrive)) {
    throw new Error(`La carpeta no existe: ${carpetaDrive}. Revisa que Google Drive para escritorio esté instalado y sincronizando.`);
  }
  console.log(`Carpeta de Drive: ${carpetaDrive}`);

  const hoy = formatearFecha(new Date());
  const nombres = fs.readdirSync(CARPETA_OUTPUTS).filter((n) => !n.startsWith('.')).sort();

  for (const nombre of nombres) {
    const origen = path.join(CARPETA_OUTPUTS, nombre);
    const destino = path.join(carpetaDrive, nombre);

    if (!FORMATO_NOMBRE.test(nombre)) {
      console.log(`Omitido (nombre inválido): ${nombre}`);
      continue;
    }
    if (!(await sePuedeAbrir(origen))) {
      console.log(`Corrupto: ${nombre}`);
      if (!soloRevisar) {
        fs.unlinkSync(origen);
        console.log('  Eliminado. Hay que volver a ejecutar el scraping.');
      }
      continue;
    }

    const esDeHoy = formatearFecha(fs.statSync(origen).birthtime) === hoy;
    const tipo = esDeHoy ? 'de hoy' : 'antiguo';

    if (fs.existsSync(destino)) {
      console.log(`Ya está en Drive (${tipo}), no se copia: ${nombre}`);
      // Un antiguo se borra de outputs solo si en Drive tiene el mismo tamaño
      if (!esDeHoy && borrarAntiguos && !soloRevisar && fs.statSync(destino).size === fs.statSync(origen).size) {
        fs.unlinkSync(origen);
        console.log(`  Borrado de outputs: ${nombre}`);
      }
      continue;
    }
    if (soloRevisar) {
      console.log(`Se copiaría (${tipo}): ${nombre}`);
      continue;
    }

    fs.copyFileSync(origen, destino);
    if (fs.statSync(destino).size !== fs.statSync(origen).size) {
      console.log(`Copiado, pero el tamaño NO coincide: ${nombre}`);
      continue;
    }
    console.log(`Copiado y verificado (${tipo}): ${nombre}`);

    // Solo los antiguos ya copiados se borran de outputs
    if (!esDeHoy && borrarAntiguos) {
      fs.unlinkSync(origen);
      console.log(`  Borrado de outputs: ${nombre}`);
    }
  }
  console.log('Google Drive sube los archivos en segundo plano; confirma que aparezcan como sincronizados.');
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
