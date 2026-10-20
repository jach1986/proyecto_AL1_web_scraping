import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { buscarFabricante } from '../utils/fabricantes';

// Page Object de Laika: aquí están sus selectores y acciones.
// Laika no tiene orden por "más vendidos": se usa el orden en que muestra los productos.
export class LaikaPage extends BasePage {
  readonly nombrePlataforma = 'Laika';
  readonly urlPlataforma = 'https://laika.com.co/';

  // Alimento concentrado (seco) para gatos
  readonly urlListado = 'https://laika.com.co/gatos/alimento/concentrado';

  // Selectores del listado
  readonly linksProductos = 'a[href*="from=subcategory"]';

  // Selectores de la página del producto
  readonly nombre = 'div[data-type] h1';
  readonly marca = 'div[data-type] h3 a';
  readonly precio = 'div[data-type] span.text-gray-900';
  readonly presentaciones = 'div[data-type] div.py-4 a';

  async obtenerLinksProductos(): Promise<string[]> {
    await this.page.goto(this.urlListado, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.linksProductos, { state: 'attached' });
    await this.page.waitForTimeout(3000);
    const links = await this.page
      .locator(this.linksProductos)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    return this.quitarRepetidos(links);
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.precio);

    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = (await this.page.locator(this.marca).first().innerText()).trim();
    const fabricante = buscarFabricante(marca, nombre);

    // Cada presentación es un link a la misma página con otro "selectedReferenceId"
    const opciones = await this.page.locator(this.presentaciones).evaluateAll((elementos) =>
      elementos.map((e) => ({
        presentacion: (e as HTMLElement).innerText.trim(),
        link: (e as HTMLAnchorElement).href,
      }))
    );

    if (opciones.length === 0) {
      return [{ nombre, marca, fabricante, presentacion: 'Única', precio: await this.leerPrecio(), masVendido }];
    }

    const filas: Producto[] = [];
    for (const opcion of opciones) {
      await this.page.goto(opcion.link, { waitUntil: 'domcontentloaded' });
      await this.page.waitForSelector(this.precio);
      filas.push({ nombre, marca, fabricante, presentacion: opcion.presentacion, precio: await this.leerPrecio(), masVendido });
    }
    return filas;
  }

  async leerPrecio(): Promise<number> {
    const texto = await this.page.locator(this.precio).first().innerText();
    return this.convertirPrecio(texto);
  }
}
