import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { buscarFabricante } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';
import { LINKS_A_CARGAR } from '../utils/config';

// Page Object de Laika: aquí están sus selectores y acciones.
// Laika no tiene orden por "más vendidos": se usa el orden en que muestra los productos.
export class LaikaPage extends BasePage {
  readonly nombrePlataforma = 'Laika';
  readonly urlPlataforma = 'https://laika.com.co/';

  // No ordena por ventas: se leen los primeros productos del listado y "Más vendido" queda en "(N/A)"
  readonly ordenaPorVentas = false;

  // Seco = categoría "Concentrado"; húmedo = categoría "Húmedo"
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://laika.com.co/gatos/alimento/concentrado',
    perro_seco: 'https://laika.com.co/perros/alimento/concentrado',
    gato_humedo: 'https://laika.com.co/gatos/alimento/humedo',
    perro_humedo: 'https://laika.com.co/perros/alimento/humedo',
  };

  // Selectores del listado
  readonly linksProductos = 'a[href*="from=subcategory"]';
  readonly botonVerMas = 'button:has-text("Ver más (")';

  // Selectores de la página del producto
  readonly nombre = 'div[data-type] h1';
  readonly marca = 'div[data-type] h3 a';
  readonly precio = 'div[data-type] span.text-gray-900';
  readonly presentaciones = 'div[data-type] div.py-4 a';

  // Los productos aparecen al hacer scroll; el botón "Ver más (n más)" activa la carga de los siguientes
  async obtenerLinksProductos(): Promise<string[]> {
    await this.page.goto(this.urlListado, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.linksProductos, { state: 'attached' });
    await this.page.waitForTimeout(3000);

    for (let intento = 0; intento < 10; intento++) {
      if ((await this.leerLinks()).length >= LINKS_A_CARGAR) {
        break;
      }
      if (await this.aparece(this.botonVerMas, 1)) {
        await this.page.locator(this.botonVerMas).first().click();
      }
      await this.page.mouse.wheel(0, 3000);
      await this.page.waitForTimeout(2500);
    }
    return this.leerLinks();
  }

  // Links de producto que hay en pantalla en este momento (sin repetidos)
  async leerLinks(): Promise<string[]> {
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
