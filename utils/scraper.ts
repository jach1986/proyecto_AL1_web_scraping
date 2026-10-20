import { chromium } from 'playwright';
import { Plataforma, plataformas } from './plataformas';
import { Consulta, CONSULTA_POR_DEFECTO } from '../models/Consulta';
import { guardarExcel, ResultadoPlataforma } from './excelWriter';

// Ejecuta el scraping de una plataforma y devuelve sus datos.
// Si algo falla, devuelve una hoja vacía para que las demás plataformas sigan.
async function ejecutarPlataforma(plataforma: Plataforma, consulta: Consulta): Promise<ResultadoPlataforma> {
  // HEADED=1 muestra el navegador siempre; si no, solo se muestra donde es necesario
  const verNavegador = process.env.HEADED === '1' || plataforma.requiereNavegadorVisible;
  const navegador = await chromium.launch({ headless: !verNavegador });
  const page = await navegador.newPage({ viewport: { width: 1300, height: 900 } });
  page.setDefaultTimeout(15000);
  const sitio = plataforma.crearPagina(page, consulta);

  const resultado: ResultadoPlataforma = {
    nombrePlataforma: sitio.nombrePlataforma,
    urlPlataforma: sitio.urlPlataforma,
    tipoMascota: sitio.tipoMascota,
    tipoProducto: sitio.tipoProducto,
    productos: [],
  };

  // Si el sitio no tiene la combinación elegida, se omite y se sigue con las demás
  if (!sitio.soportaConsulta()) {
    console.log(`[${sitio.nombrePlataforma}] Omitida: no tiene ${consulta.alimento} para ${consulta.mascota}`);
    await navegador.close();
    return resultado;
  }

  try {
    resultado.productos = await sitio.obtenerProductos();
  } catch (error) {
    console.log(`[${sitio.nombrePlataforma}] La plataforma falló:`, error);
  }

  await navegador.close();
  return resultado;
}

// Ejecuta las plataformas indicadas (por su clave) y guarda un solo Excel
export async function ejecutarYGuardar(claves: string[], consulta: Consulta = CONSULTA_POR_DEFECTO) {
  const resultados: ResultadoPlataforma[] = [];

  for (const clave of claves) {
    const plataforma = plataformas.find((p) => p.clave === clave);
    if (!plataforma) {
      console.log(`No existe la plataforma: ${clave}`);
      continue;
    }
    resultados.push(await ejecutarPlataforma(plataforma, consulta));
  }

  const ruta = await guardarExcel(resultados);
  for (const r of resultados) {
    console.log(`${r.nombrePlataforma}: ${r.productos.length} filas`);
  }
  console.log(`Archivo creado: ${ruta}`);
}
