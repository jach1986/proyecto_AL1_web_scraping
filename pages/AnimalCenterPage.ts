import { BasePage } from './BasePage';
import { Producto } from '../models/Producto';
import { NO_DISPONIBLE } from '../utils/config';
import { buscarFabricante, buscarMarcaEnNombre } from '../utils/fabricantes';
import { UrlsListado } from '../models/Consulta';

// Page Object de Animal Center Colombia: aquí están sus selectores y acciones
export class AnimalCenterPage extends BasePage {
  readonly nombrePlataforma = 'Animal Center Colombia';
  readonly urlPlataforma = 'https://www.animalcenter.pet/';

  // Un listado por mascota y tipo de alimento; sort=5 es la opción "Más Vendidos"
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://www.animalcenter.pet/g/boutique-del-gato/alimento-seco-gato/?sort=5',
    perro_seco: 'https://www.animalcenter.pet/g/alimento-seco-perro/?sort=5',
    gato_humedo: 'https://www.animalcenter.pet/g/boutique-del-gato/alimento-humedo-gato/?sort=5',
    perro_humedo: 'https://www.animalcenter.pet/g/alimento-humedo-perro/?sort=5',
  };

  // Selectores del listado
  readonly linksProductos = 'a[href*="/p/"]';

  // Selectores de la página del producto
  readonly nombre = 'h1';
  readonly opcionesPresentacion = '.div_imagenes_specs >> nth=0 >> div[id^="div_imagen_"]:not(.variant_out_of_stock)';
  readonly nombreOpcion = '.sp_opt_name'; // texto oculto con el peso de cada opción
  readonly precio = '#itempropprice';
  readonly filasEspecificaciones = 'tr';

  // El listado se divide en páginas (?p=2, ?p=3...)
  async obtenerLinksProductos(): Promise<string[]> {
    return this.obtenerLinksPorPaginas('p');
  }

  // Lee un dato de la tabla de especificaciones (por ejemplo "Marca" o "Peso")
  async leerEspecificacion(titulo: string): Promise<string> {
    const fila = this.page.locator(this.filasEspecificaciones).filter({ hasText: new RegExp(`^\s*${titulo}\b`) });
    if ((await fila.count()) === 0) {
      return NO_DISPONIBLE;
    }
    return (await fila.first().locator('td').nth(1).innerText()).trim();
  }

  async leerPrecio(): Promise<number> {
    return this.convertirPrecio(await this.page.locator(this.precio).first().innerText());
  }

  async leerProducto(link: string, masVendido: string): Promise<Producto[]> {
    await this.page.goto(link, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.precio);

    const nombre = (await this.page.locator(this.nombre).first().innerText()).trim();
    let marca = await this.leerEspecificacion('Marca');
    if (marca === NO_DISPONIBLE) {
      marca = buscarMarcaEnNombre(nombre); // plan B: buscar la marca en el nombre
    }
    const fabricante = buscarFabricante(marca, nombre);
    const filas: Producto[] = [];

    const opciones = this.page.locator(this.opcionesPresentacion);
    const cantidad = await opciones.count();

    // Producto con una sola presentación: se usa el "Peso" de la tabla
    if (cantidad <= 1) {
      let presentacion = await this.leerEspecificacion('Peso');
      if (presentacion === NO_DISPONIBLE) {
        presentacion = this.extraerPresentacion(nombre); // plan B: sacar el peso del nombre
      }
      filas.push({ nombre, marca, fabricante, presentacion, precio: await this.leerPrecio(), masVendido });
      return filas;
    }

    for (let i = 0; i < cantidad; i++) {
      const presentacion = ((await opciones.nth(i).locator(this.nombreOpcion).textContent()) || '').trim();
      await opciones.nth(i).click();
      await this.page.waitForTimeout(2000);
      filas.push({ nombre, marca, fabricante, presentacion, precio: await this.leerPrecio(), masVendido });
    }
    return filas;
  }
}
