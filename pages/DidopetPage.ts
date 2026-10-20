import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { NO_DISPONIBLE, TOTAL_PRODUCTOS_A_LEER } from '../utils/config';
import { buscarFabricante } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';

// Page Object de Didopet: aquí están sus selectores y acciones.
// En Didopet cada presentación (peso) es una página de producto distinta.
export class DidopetPage extends BasePage {
  readonly nombrePlataforma = 'Didopet';
  readonly urlPlataforma = 'https://didopet.com/';

  // Un listado por mascota y tipo de alimento, ordenado por "Más vendidos"
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://www.didopet.com/gato/alimento/alimento-seco?sort=orders_desc',
    perro_seco: 'https://www.didopet.com/perro/alimento/alimento-seco?sort=orders_desc',
    gato_humedo: 'https://www.didopet.com/gato/alimento/alimento-humedo?sort=orders_desc',
    perro_humedo: 'https://www.didopet.com/perro/alimento/alimento-humedo?sort=orders_desc',
  };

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
  // Si la presentación no tiene precio publicado (agotada), devuelve null y se omite.
  async leerPresentacionActual(masVendido: string): Promise<Producto | null> {
    if (!(await this.aparece(this.precio, 10))) {
      console.log(`[${this.nombrePlataforma}] Sin precio, se omite: ${this.page.url()}`);
      return null;
    }
    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = (await this.page.locator(this.marca).first().innerText()).trim();
    // Los productos con una sola presentación no tienen selector de peso: se busca en el nombre
    let presentacion = this.extraerPresentacion(nombre);
    if (presentacion === NO_DISPONIBLE) {
      presentacion = 'Única';
    }
    if ((await this.page.locator(this.presentacionSeleccionada).count()) > 0) {
      presentacion = (await this.page.locator(this.presentacionSeleccionada).first().textContent())!.trim();
    }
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
    const primera = await this.leerPresentacionActual(masVendido);
    if (primera) {
      filas.push(primera);
    }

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
      const presentacion = await this.leerPresentacionActual(masVendido);
      if (presentacion) {
        filas.push(presentacion);
      }
    }
    return filas;
  }
}
