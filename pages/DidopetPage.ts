import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { TOTAL_PRODUCTOS_A_LEER } from '../utils/config';
import { buscarFabricante } from '../utils/fabricantes';

// Page Object de Didopet: aquí están sus selectores y acciones.
// En Didopet cada presentación (peso) es una página de producto distinta.
export class DidopetPage extends BasePage {
  readonly nombrePlataforma = 'Didopet';
  readonly urlPlataforma = 'https://didopet.com/';

  // Alimento seco de gatos, ordenado por "Más vendidos"
  readonly urlListado = 'https://www.didopet.com/gato/alimento/alimento-seco?sort=orders_desc';

  // Selectores del listado
  readonly linksProductos = 'article a[href$="/p"]';
  readonly botonVerMas = 'a:has-text("Ver más productos")';

  // Selectores de la página del producto
  readonly nombre = 'h1';
  readonly marca = '[class*="product-details_brand"]';
  readonly precio = '[class*="product-details_price__"]';
  readonly presentacionSeleccionada = '[class*="product-details_selectors"] label strong';
  readonly linksOtrasPresentaciones = '[class*="product-details_selectors"] li a';

  // Páginas ya leídas, para no repetir presentaciones que también salen en el listado
  paginasLeidas: string[] = [];

  async obtenerLinksProductos(): Promise<string[]> {
    await this.page.goto(this.urlListado, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.linksProductos);
    await this.page.waitForTimeout(2000);

    // Pulsa "Ver más productos" hasta tener suficientes
    while ((await this.page.locator(this.linksProductos).count()) < TOTAL_PRODUCTOS_A_LEER) {
      if (!(await this.aparece(this.botonVerMas, 3))) {
        break;
      }
      await this.page.locator(this.botonVerMas).first().click();
      await this.page.waitForTimeout(3000);
    }

    const links = await this.page
      .locator(this.linksProductos)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    return this.quitarRepetidos(links);
  }

  // Lee la presentación que se está mostrando en la página
  async leerPresentacionActual(masVendido: string): Promise<Producto> {
    await this.page.waitForSelector(this.precio);
    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = (await this.page.locator(this.marca).first().innerText()).trim();
    const presentacion = (await this.page.locator(this.presentacionSeleccionada).first().innerText()).trim();
    const precio = this.convertirPrecio(await this.page.locator(this.precio).first().innerText());
    return { nombre, marca, fabricante: buscarFabricante(marca, nombre), presentacion, precio, masVendido };
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    const filas: Producto[] = [];
    if (this.paginasLeidas.includes(link)) {
      return filas;
    }

    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    this.paginasLeidas.push(link);
    filas.push(await this.leerPresentacionActual(masVendido));

    // Las demás presentaciones del mismo producto son otras páginas
    const otros = await this.page
      .locator(this.linksOtrasPresentaciones)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    for (const otro of this.quitarRepetidos(otros)) {
      if (this.paginasLeidas.includes(otro)) {
        continue;
      }
      await this.page.goto(otro, { waitUntil: 'domcontentloaded' });
      this.paginasLeidas.push(otro);
      filas.push(await this.leerPresentacionActual(masVendido));
    }
    return filas;
  }
}
