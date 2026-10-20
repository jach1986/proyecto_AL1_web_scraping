import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { TOTAL_PRODUCTOS_A_LEER } from '../utils/config';
import { buscarFabricante } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';

// Page Object de Amiscot: aquí están sus selectores y acciones.
// Amiscot ordena por defecto por "Más populares", que se usa como "más vendidos".
export class AmiscotPage extends BasePage {
  readonly nombrePlataforma = 'Amiscot';
  readonly urlPlataforma = 'https://amiscot.com/';

  // Se filtra con ?pet=...&food=...; se agrega &page=1, &page=2... para pasar de página
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://amiscot.com/tienda?pet=gato&food=seco',
    perro_seco: 'https://amiscot.com/tienda?pet=perro&food=seco',
    gato_humedo: 'https://amiscot.com/tienda?pet=gato&food=humedo',
    perro_humedo: 'https://amiscot.com/tienda?pet=perro&food=humedo',
  };

  // Ventana "Descuento de bienvenida" que tapa la página
  readonly botonCerrarPopup = '[role="dialog"] button[aria-label="Cerrar"][class*="right-2"]';

  // Selectores del listado
  readonly linksProductos = 'a[href^="/producto/"]';

  // Selectores de la página del producto
  readonly nombre = 'h1';
  readonly botonesPresentacion = 'button[class*="rounded-full"][class*="border-2"]';
  readonly precio = 'span[class*="text-3xl"][class*="text-primary"]';

  // Recorre las páginas del listado hasta reunir suficientes productos
  async obtenerLinksProductos(): Promise<string[]> {
    const links: string[] = [];
    for (let pagina = 1; pagina <= 5 && links.length < TOTAL_PRODUCTOS_A_LEER; pagina++) {
      await this.page.goto(`${this.urlListado}&page=${pagina}`, { waitUntil: 'domcontentloaded' });
      if (!(await this.aparece(this.linksProductos, 15))) {
        break;
      }
      await this.page.waitForTimeout(2000);
      await this.cerrarPopup();
      const enPagina = await this.page
        .locator(this.linksProductos)
        .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
      for (const link of this.quitarRepetidos(enPagina)) {
        if (!links.includes(link)) {
          links.push(link);
        }
      }
    }
    return links;
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.nombre);
    await this.page.waitForTimeout(2000);
    await this.cerrarPopup();

    // El nombre se lee antes de elegir presentación (después se le agrega " - 2KG")
    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = await this.leerMarcaDesdeDatos();
    const fabricante = buscarFabricante(marca, nombre);
    const filas: Producto[] = [];

    const botones = this.page.locator(this.botonesPresentacion);
    const cantidad = await botones.count();

    for (let i = 0; i < cantidad; i++) {
      // Las presentaciones agotadas están deshabilitadas: se omiten
      if (await botones.nth(i).isDisabled()) {
        continue;
      }
      const presentacion = (await botones.nth(i).innerText()).trim();
      await botones.nth(i).click();
      await this.page.waitForTimeout(1000);
      await this.page.waitForSelector(this.precio);
      const precio = this.convertirPrecio(await this.page.locator(this.precio).first().innerText());
      filas.push({ nombre, marca, fabricante, presentacion, precio, masVendido });
    }
    return filas;
  }
}
