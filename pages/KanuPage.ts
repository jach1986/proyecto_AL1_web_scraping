import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { buscarFabricante, buscarMarcaEnNombre } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';

// Page Object de Kanu Pet (tienda Shopify): aquí están sus selectores y acciones
export class KanuPage extends BasePage {
  readonly nombrePlataforma = 'Kanu Pet';
  readonly urlPlataforma = 'https://kanu.pet/';

  // Un listado por mascota y tipo de alimento, ordenado por "Más vendidos" (seco = tradicional)
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://kanu.pet/collections/alimento-seco-tradicional-para-gatos?sort_by=best-selling',
    perro_seco: 'https://kanu.pet/collections/alimento-seco-tradicional-para-perros?sort_by=best-selling',
    gato_humedo: 'https://kanu.pet/collections/alimento-humedo-para-gato?sort_by=best-selling',
    perro_humedo: 'https://kanu.pet/collections/alimento-humedo-para-perro?sort_by=best-selling',
  };

  // Selectores
  readonly linksProductos = '.product-card-wrapper a[href*="/products/"]';
  readonly nombre = 'h1';
  // Cada presentación trae su peso (data-value) y su precio (data-variant-price)
  readonly opcionesPresentacion = '.kp-variants__pills label';
  readonly precio = '.kp-price__current';

  // El listado se divide en páginas (?page=2, ?page=3...)
  async obtenerLinksProductos(): Promise<string[]> {
    return this.obtenerLinksPorPaginas('page');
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
