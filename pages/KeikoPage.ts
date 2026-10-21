import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { buscarFabricante } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';

// Page Object de KeikoPets: aquí están sus selectores y acciones.
// KeikoPets no tiene orden por "más vendidos": se usa el orden en que muestra los productos.
export class KeikoPage extends BasePage {
  readonly nombrePlataforma = 'KeikoPets';
  readonly urlPlataforma = 'https://www.keikopets.com/';

  // No ordena por ventas: se leen los primeros productos del listado y "Más vendido" queda en "(N/A)"
  readonly ordenaPorVentas = false;

  // Seco = categoría "Concentrado"; húmedo = "Comida Húmeda"
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://www.keikopets.com/c/gatos/alimentos-gatos/concentrado-gatos',
    perro_seco: 'https://www.keikopets.com/c/perros/alimentos-perros/concentrado',
    gato_humedo: 'https://www.keikopets.com/c/gatos/alimentos-gatos/comida-humeda-gatos',
    perro_humedo: 'https://www.keikopets.com/c/perros/alimentos-perros/comida-humeda-perros',
  };

  // Selectores del listado
  readonly linksProductos = 'a[href^="/product/"]';

  // Selectores de la página del producto
  readonly nombre = 'h1';
  readonly botonesPresentacion = 'button[class*="px-4"][class*="border-2"]';
  readonly precio = 'span[class*="text-[36px]"]';

  // El listado se divide en páginas (?page=2, ?page=3...)
  async obtenerLinksProductos(): Promise<string[]> {
    return this.obtenerLinksPorPaginas('page');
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
