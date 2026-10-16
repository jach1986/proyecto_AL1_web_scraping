import { Page } from 'playwright';

// Datos de una presentación de un producto (una fila del Excel)
export type Producto = {
  nombre: string;
  marca: string;
  fabricante: string;
  presentacion: string;
  precio: number;
  masVendido: string;
  url: string;
};

// Page Object de Animal's: aquí están los selectores y las acciones de la página
export class AnimalsPage {
  readonly page: Page;

  // Alimento seco de gatos, ordenado por "Ventas" (más vendidos)
  readonly urlListado =
    'https://www.animalsveterinaria.com/gatos/secos?map=mascota,contexto&order=OrderByTopSaleDESC';

  // Selectores
  readonly tarjetasProducto = '[class*="galleryItem"] a';
  readonly botonMostrarMas = 'a:has-text("Mostrar más")';
  // Solo las presentaciones del producto principal (la primera lista de la página)
  readonly presentaciones = '.vtex-store-components-3-x-skuSelectorOptionsList >> nth=0 >> .vtex-store-components-3-x-skuSelectorItemTextValue';
  readonly precio = '.vtex-product-price-1-x-sellingPriceValue';
  readonly datosProducto = 'script[type="application/ld+json"]';

  constructor(page: Page) {
    this.page = page;
  }

  // Abre el listado de alimento seco para gatos
  async abrirListado() {
    await this.page.goto(this.urlListado, { waitUntil: 'networkidle' });
    await this.page.waitForSelector(this.tarjetasProducto);
  }

  // Pulsa "Mostrar más" hasta que ya no haya más productos
  async cargarTodosLosProductos() {
    while (await this.page.locator(this.botonMostrarMas).isVisible()) {
      const cantidadAntes = await this.page.locator(this.tarjetasProducto).count();
      await this.page.locator(this.botonMostrarMas).click();
      await this.page.waitForTimeout(2000);
      const cantidadDespues = await this.page.locator(this.tarjetasProducto).count();
      if (cantidadDespues === cantidadAntes) {
        break;
      }
    }
  }

  // Devuelve los links de los productos en el orden del listado (sin repetidos)
  async obtenerLinksProductos(): Promise<string[]> {
    const links = await this.page
      .locator(this.tarjetasProducto)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    const sinRepetir: string[] = [];
    for (const link of links) {
      const limpio = link.split('?')[0];
      if (!sinRepetir.includes(limpio)) {
        sinRepetir.push(limpio);
      }
    }
    return sinRepetir;
  }

  // Abre un producto y devuelve una fila por cada presentación
  async obtenerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'networkidle' });
    await this.page.waitForSelector(this.precio);

    const nombre = (await this.page.locator('h1').first().innerText()).trim();
    const marca = await this.leerMarca();
    const filas: Producto[] = [];

    const cantidad = await this.page.locator(this.presentaciones).count();

    if (cantidad === 0) {
      // Producto con una sola presentación
      filas.push({
        nombre,
        marca,
        fabricante: 'No disponible',
        presentacion: 'Única',
        precio: await this.leerPrecio(),
        masVendido,
        url: link,
      });
      return filas;
    }

    for (let i = 0; i < cantidad; i++) {
      const opcion = this.page.locator(this.presentaciones).nth(i);
      const presentacion = (await opcion.innerText()).trim();
      await opcion.click();
      await this.page.waitForTimeout(1000);
      filas.push({
        nombre,
        marca,
        fabricante: 'No disponible',
        presentacion,
        precio: await this.leerPrecio(),
        masVendido,
        url: link,
      });
    }
    return filas;
  }

  // Lee la marca desde los datos estructurados de la página
  async leerMarca(): Promise<string> {
    const textos = await this.page
      .locator(this.datosProducto)
      .evaluateAll((elementos) => elementos.map((e) => e.textContent || ''));
    for (const texto of textos) {
      const datos = JSON.parse(texto);
      if (datos['@type'] === 'Product' && datos.brand) {
        return datos.brand.name;
      }
    }
    return 'No disponible';
  }

  // Convierte "$ 31.200" en el número 31200
  async leerPrecio(): Promise<number> {
    const texto = await this.page.locator(this.precio).first().innerText();
    const soloNumero = texto.replace(/[^0-9,]/g, '').replace(',', '.');
    return Number(soloNumero);
  }
}
