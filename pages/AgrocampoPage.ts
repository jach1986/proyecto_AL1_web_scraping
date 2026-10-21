import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { NO_DISPONIBLE } from '../utils/config';
import { buscarFabricante } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';

// Page Object de Agrocampo (tienda Magento): aquí están sus selectores y acciones.
// En Agrocampo cada producto es una sola presentación; el peso viene en el nombre.
export class AgrocampoPage extends BasePage {
  readonly nombrePlataforma = 'Agrocampo';
  readonly urlPlataforma = 'https://www.agrocampo.com.co/';

  // Listados de comida por mascota y tipo, ordenados por "Los más vendidos" (seco = concentrados, húmedo = trozos húmedos)
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://www.agrocampo.com.co/gatos/comida/concentrados?product_list_order=bestsellers',
    perro_seco: 'https://www.agrocampo.com.co/perros/comida/concentrados?product_list_order=bestsellers',
    gato_humedo: 'https://www.agrocampo.com.co/gatos/comida/trozos-humedos?product_list_order=bestsellers',
    perro_humedo: 'https://www.agrocampo.com.co/perros/comida/trozos-humedos?product_list_order=bestsellers',
  };

  // Selectores del listado
  readonly linksProductos = 'ol.products a.product-item-link';

  // Selectores de la página del producto
  readonly nombre = 'h1';
  readonly precio = '.product-info-main .price-wrapper .price';
  readonly filasEspecificaciones = '#product-attribute-specs-table tr';

  // El listado se divide en páginas (?p=2, ?p=3...)
  async obtenerLinksProductos(): Promise<string[]> {
    return this.obtenerLinksPorPaginas('p');
  }

  // Lee un dato de la tabla de especificaciones (por ejemplo "Marca")
  async leerEspecificacion(titulo: string): Promise<string> {
    const fila = this.page.locator(this.filasEspecificaciones).filter({ hasText: new RegExp(`^\s*${titulo}`) });
    if ((await fila.count()) === 0) {
      return NO_DISPONIBLE;
    }
    return (await fila.first().locator('td').innerText()).trim();
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.precio);

    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    const marca = await this.leerEspecificacion('Marca');
    const fabricante = buscarFabricante(marca, nombre);
    const presentacion = this.extraerPresentacion(nombre);
    const precio = this.convertirPrecio(await this.page.locator(this.precio).first().innerText());

    return [{ nombre, marca, fabricante, presentacion, precio, masVendido }];
  }
}
