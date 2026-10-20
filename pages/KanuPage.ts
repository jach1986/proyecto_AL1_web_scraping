import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { buscarFabricante, buscarMarcaEnNombre } from '../utils/fabricantes';

// Page Object de Kanu Pet (tienda Shopify): aquí están sus selectores y acciones
export class KanuPage extends BasePage {
  readonly nombrePlataforma = 'Kanu Pet';
  readonly urlPlataforma = 'https://kanu.pet/';

  // Alimento seco tradicional para gatos, ordenado por "Más vendidos"
  readonly urlListado = 'https://kanu.pet/collections/alimento-seco-tradicional-para-gatos?sort_by=best-selling';

  // Selectores
  readonly linksProductos = '.product-card-wrapper a[href*="/products/"]';
  readonly nombre = 'h1';
  // Cada presentación trae su peso (data-value) y su precio (data-variant-price)
  readonly opcionesPresentacion = '.kp-variants__pills label';
  readonly precio = '.kp-price__current';

  async obtenerLinksProductos(): Promise<string[]> {
    await this.page.goto(this.urlListado, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.linksProductos, { state: 'attached' });
    const links = await this.page
      .locator(this.linksProductos)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    return this.quitarRepetidos(links);
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.precio);

    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = buscarMarcaEnNombre(nombre);
    const fabricante = buscarFabricante(marca, nombre);
    const filas: Producto[] = [];

    const opciones = await this.page.locator(this.opcionesPresentacion).evaluateAll((elementos) =>
      elementos.map((e) => ({
        presentacion: e.getAttribute('data-value') || '',
        precio: e.getAttribute('data-variant-price') || '',
      }))
    );

    if (opciones.length === 0) {
      filas.push({ nombre, marca, fabricante, presentacion: 'Única', precio: await this.leerPrecio(), masVendido });
      return filas;
    }

    for (const opcion of opciones) {
      filas.push({
        nombre,
        marca,
        fabricante,
        presentacion: opcion.presentacion,
        precio: this.convertirPrecio(opcion.precio),
        masVendido,
      });
    }
    return filas;
  }

  async leerPrecio(): Promise<number> {
    const texto = await this.page.locator(this.precio).first().innerText();
    return this.convertirPrecio(texto);
  }
}
