import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { buscarFabricante } from '../utils/fabricantes';

// Page Object de KeikoPets: aquí están sus selectores y acciones.
// KeikoPets no tiene orden por "más vendidos": se usa el orden en que muestra los productos.
export class KeikoPage extends BasePage {
  readonly nombrePlataforma = 'KeikoPets';
  readonly urlPlataforma = 'https://www.keikopets.com/';

  // Concentrado (alimento seco) para gatos
  readonly urlListado = 'https://www.keikopets.com/c/gatos/alimentos-gatos/concentrado-gatos';

  // Selectores del listado
  readonly linksProductos = 'a[href^="/product/"]';

  // Selectores de la página del producto
  readonly nombre = 'h1';
  readonly botonesPresentacion = 'button[class*="px-4"][class*="border-2"]';
  readonly precio = 'span[class*="text-[36px]"]';

  async obtenerLinksProductos(): Promise<string[]> {
    await this.page.goto(this.urlListado, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.linksProductos);
    await this.page.waitForTimeout(3000);
    const links = await this.page
      .locator(this.linksProductos)
      .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
    return this.quitarRepetidos(links);
  }

  async leerPrecio(): Promise<number> {
    return this.convertirPrecio(await this.page.locator(this.precio).first().innerText());
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.precio);

    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = (await this.leerMarcaDesdeDatos()).trim();
    const fabricante = buscarFabricante(marca, nombre);
    const filas: Producto[] = [];

    const botones = this.page.locator(this.botonesPresentacion);
    const cantidad = await botones.count();

    // Producto sin selector de presentación: el peso está en el nombre del link (ej: "...-15kg")
    if (cantidad === 0) {
      const presentacion = this.extraerPresentacion(link.split('/').pop() || '');
      filas.push({ nombre, marca, fabricante, presentacion, precio: await this.leerPrecio(), masVendido });
      return filas;
    }

    for (let i = 0; i < cantidad; i++) {
      const presentacion = (await botones.nth(i).innerText()).trim();
      await botones.nth(i).click();
      await this.page.waitForTimeout(1000);
      filas.push({ nombre, marca, fabricante, presentacion, precio: await this.leerPrecio(), masVendido });
    }
    return filas;
  }
}
