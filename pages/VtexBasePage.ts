import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { TOTAL_PRODUCTOS_A_LEER } from '../utils/config';
import { buscarFabricante } from '../utils/fabricantes';

// Lógica común de las tiendas hechas con VTEX (Animal's, Puppis).
// Cada tienda define sus propios selectores; aquí solo está el paso a paso.
export abstract class VtexBasePage extends BasePage {
  // Selectores que cada tienda debe definir
  abstract readonly urlListado: string;
  abstract readonly linksProductos: string; // links a cada producto en el listado
  abstract readonly botonMostrarMas: string;
  abstract readonly presentaciones: string; // opciones de tamaño/peso en la página del producto
  abstract readonly precio: string;

  // Baja hasta el último producto mostrado, donde aparece el botón de cargar más
  async irAlFinalDeLaLista() {
    const posicion = await this.page.locator(this.linksProductos).last().evaluate((e) => {
      return e.getBoundingClientRect().bottom + window.scrollY;
    });
    await this.page.evaluate((y) => window.scrollTo(0, y + 200), posicion);
    await this.page.waitForTimeout(1500);
  }

  // Baja por el listado y pulsa "Mostrar más" hasta tener suficientes productos.
  // Los productos aparecen poco a poco al hacer scroll, por eso se vuelve a contar cada vez.
  async cargarProductosNecesarios() {
    let cantidadAnterior = 0;
    while (true) {
      await this.irAlFinalDeLaLista();
      const cantidad = await this.page.locator(this.linksProductos).count();
      console.log(`[${this.nombrePlataforma}] Productos en el listado: ${cantidad}`);
      if (cantidad >= TOTAL_PRODUCTOS_A_LEER * 2) {
        break;
      }
      if (await this.aparece(this.botonMostrarMas, 3)) {
        // dispatchEvent evita que el encabezado fijo de la página tape el clic
        await this.page.locator(this.botonMostrarMas).first().dispatchEvent('click');
        await this.page.waitForTimeout(2500);
      } else if (cantidad === cantidadAnterior) {
        break;
      }
      cantidadAnterior = cantidad;
    }
  }

  // Devuelve los links de los productos en el orden del listado (sin repetidos)
  async obtenerLinksProductos(): Promise<string[]> {
    await this.page.goto(this.urlListado, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.linksProductos);
    await this.page.waitForTimeout(4000);
    await this.cerrarPopup();
    await this.cargarProductosNecesarios();

    const links = await this.page
      .locator(this.linksProductos)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    return this.quitarRepetidos(links);
  }

  // Abre un producto y devuelve una fila por cada presentación
  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.precio);
    await this.cerrarPopup();

    const datos = await this.leerDatosProducto();
    const nombre = datos && datos.name ? datos.name : (await this.page.locator('h1').first().innerText()).trim();
    const marca = await this.leerMarcaDesdeDatos();
    const fabricante = buscarFabricante(marca, nombre);
    const filas: Producto[] = [];

    const cantidad = await this.page.locator(this.presentaciones).count();

    if (cantidad === 0) {
      // Producto con una sola presentación
      filas.push({ nombre, marca, fabricante, presentacion: 'Única', precio: await this.leerPrecio(), masVendido });
      return filas;
    }

    for (let i = 0; i < cantidad; i++) {
      const opcion = this.page.locator(this.presentaciones).nth(i);
      const presentacion = (await opcion.innerText()).trim();
      await opcion.click();
      await this.page.waitForTimeout(1000);
      filas.push({ nombre, marca, fabricante, presentacion, precio: await this.leerPrecio(), masVendido });
    }
    return filas;
  }

  async leerPrecio(): Promise<number> {
    const texto = await this.page.locator(this.precio).first().innerText();
    return this.convertirPrecio(texto);
  }
}
