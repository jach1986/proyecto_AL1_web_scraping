import { chromium } from 'playwright';
import { AnimalsPage } from '../pages/AnimalsPage';
import { Fila, guardarExcel } from '../utils/excelWriter';

// Cuántos productos del listado se marcan como "Más vendido"
const CANTIDAD_MAS_VENDIDOS = 10;

async function main() {
  const navegador = await chromium.launch();
  const page = await navegador.newPage();
  const animals = new AnimalsPage(page);

  await animals.abrirListado();
  await animals.cargarTodosLosProductos();
  const links = await animals.obtenerLinksProductos();
  console.log(`Productos encontrados: ${links.length}`);

  const filas: Fila[] = [];

  for (let i = 0; i < links.length; i++) {
    const masVendido = i < CANTIDAD_MAS_VENDIDOS ? 'Si' : 'No';
    console.log(`(${i + 1}/${links.length}) ${links[i]}`);
    try {
      const productos = await animals.obtenerProducto(links[i], masVendido);
      for (const p of productos) {
        filas.push({
          plataforma: "Animal's",
          url: p.url,
          tipoMascota: 'Gatos',
          tipoProducto: 'Alimento seco',
          nombre: p.nombre,
          fabricante: p.fabricante,
          marca: p.marca,
          presentacion: p.presentacion,
          precio: p.precio,
          masVendido: p.masVendido,
        });
      }
    } catch (error) {
      console.log(`No se pudo leer el producto: ${links[i]}`, error);
    }
  }

  await navegador.close();

  const ruta = await guardarExcel(filas);
  console.log(`Archivo creado: ${ruta} (${filas.length} filas)`);
}

main();
