import { Page } from 'playwright';
import { Producto } from '../models/Producto';
import {
  CANTIDAD_MAS_VENDIDOS,
  LINKS_A_CARGAR,
  MAS_VENDIDO_NO_APLICA,
  NO_APLICA,
  NO_DISPONIBLE,
  TOTAL_PRODUCTOS_A_LEER,
} from '../utils/config';
import { esDeOtraMascota } from '../utils/mascotas';
import {
  Consulta,
  CONSULTA_POR_DEFECTO,
  UrlsListado,
  crearClave,
  textoAlimento,
  textoMascota,
} from '../models/Consulta';

// Textos que algunos sitios ponen como "presentación" pero que no son ni peso ni sabor
const PRESENTACIONES_SIN_DATO = ['', 'única', 'unica', 'unidad', 'lata', 'paquete', 'no disponible'];

// Sabores que se reconocen en el nombre de un producto (en minúscula y sin tildes)
const SABORES = [
  'atun', 'salmon', 'pollo', 'res', 'carne', 'cerdo', 'pavo', 'pescado', 'cordero', 'pato',
  'conejo', 'codorniz', 'trucha', 'ternera', 'higado', 'camaron', 'mariscos', 'jamon',
];

// Clase base de todas las plataformas.
// Aquí va lo que se repite (leer precios, abrir páginas, recorrer productos).
// Cada plataforma hereda de esta clase y agrega sus propios selectores.
export abstract class BasePage {
  readonly page: Page;
  readonly consulta: Consulta;

  constructor(page: Page, consulta: Consulta = CONSULTA_POR_DEFECTO) {
    this.page = page;
    this.consulta = consulta;
  }

  // Datos que cada plataforma debe definir
  abstract readonly nombrePlataforma: string;
  abstract readonly urlPlataforma: string; // solo el landing page
  abstract readonly urlsListado: UrlsListado; // una URL por combinación mascota + alimento

  // Textos de las columnas "Tipo mascota" y "Tipo Producto", según lo que eligió el usuario
  get tipoMascota(): string {
    return textoMascota(this.consulta.mascota);
  }

  get tipoProducto(): string {
    return textoAlimento(this.consulta.alimento);
  }

  // URL del listado para la combinación elegida (vacía si el sitio no la tiene)
  get urlListado(): string {
    return this.urlsListado[crearClave(this.consulta)] ?? '';
  }

  // Indica si la plataforma tiene la combinación elegida
  soportaConsulta(): boolean {
    return this.urlListado !== '';
  }

  // true si el listado de la plataforma está ordenado por ventas (o popularidad).
  // Si es false, "Más vendido" se llena con "(N/A)" y se toman los primeros productos que muestra el sitio.
  readonly ordenaPorVentas: boolean = true;

  // Selector del botón para cerrar ventanas emergentes (cada sitio lo define si las tiene)
  readonly botonCerrarPopup: string = '';

  // Selector de los links de producto en el listado (cada plataforma define el suyo)
  abstract readonly linksProductos: string;

  // Acciones que cada plataforma debe programar con sus selectores
  abstract obtenerLinksProductos(): Promise<string[]>;
  abstract leerProducto(link: string, masVendido: string): Promise<Producto[]>;

  // Recorre los productos del listado y arma la lista final.
  // Las plataformas que leen todo desde el listado pueden reemplazar este método.
  async obtenerProductos(): Promise<Producto[]> {
    const links = await this.obtenerLinksProductos();
    console.log(`[${this.nombrePlataforma}] Links en el listado: ${links.length}`);

    const productos: Producto[] = [];
    let productosLeidos = 0;

    for (const link of links) {
      if (productosLeidos >= TOTAL_PRODUCTOS_A_LEER) {
        break;
      }

      // "Más vendido" depende de la posición entre los productos que sí se aceptan
      let masVendido = MAS_VENDIDO_NO_APLICA;
      if (this.ordenaPorVentas) {
        masVendido = productosLeidos < CANTIDAD_MAS_VENDIDOS ? 'Si' : 'No';
      }
      console.log(`[${this.nombrePlataforma}] (${productosLeidos + 1}/${TOTAL_PRODUCTOS_A_LEER}) ${link}`);

      const filas = await this.leerProductoConReintento(link, masVendido);
      if (filas.length === 0) {
        continue; // no se pudo leer o no tiene precio: se sigue con el siguiente
      }
      if (esDeOtraMascota(filas[0].nombre, this.consulta.mascota)) {
        console.log(`[${this.nombrePlataforma}] Descartado (otra mascota): ${filas[0].nombre}`);
        continue; // se reemplaza por el siguiente del listado
      }
      productos.push(...filas);
      productosLeidos++;
    }
    return productos;
  }

  // Lee un producto y limpia sus textos. Si falla, se reintenta una vez (a veces la página carga lento).
  // Devuelve una lista vacía si no se pudo leer.
  async leerProductoConReintento(link: string, masVendido: string): Promise<Producto[]> {
    for (let intento = 1; intento <= 2; intento++) {
      try {
        const filas = await this.leerProducto(link, masVendido);
        for (const fila of filas) {
          fila.nombre = this.limpiarTexto(fila.nombre);
          fila.presentacion = this.limpiarPresentacion(fila.presentacion, fila.nombre);
        }
        return filas;
      } catch (error) {
        if (intento === 2) {
          console.log(`[${this.nombrePlataforma}] No se pudo leer: ${link}`);
          console.log(`    Motivo: ${String(error).slice(0, 200)}`);
        }
      }
    }
    return [];
  }

  // Cambia los códigos HTML que algunos sitios dejan en los textos ("&apos;" -> "'")
  limpiarTexto(texto: string): string {
    return texto
      .replace(/&apos;|&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .trim();
  }

  // La presentación es el peso ("85 gr"). Si el sitio no publica peso, en alimento húmedo se usa el sabor ("Atún").
  // Si no hay ni peso ni sabor, se escribe "N/A" para que la celda no quede vacía.
  limpiarPresentacion(presentacion: string, nombreProducto: string): string {
    const texto = presentacion.trim();
    if (!PRESENTACIONES_SIN_DATO.includes(texto.toLowerCase())) {
      return texto; // ya es un peso o un sabor
    }

    // Plan B: buscar el peso en el nombre del producto
    const pesoEnNombre = this.extraerPresentacion(nombreProducto);
    if (pesoEnNombre !== NO_DISPONIBLE) {
      return pesoEnNombre;
    }

    // Plan C (solo alimento húmedo): buscar el sabor en el nombre
    if (this.consulta.alimento === 'humedo') {
      const sabor = this.extraerSabor(nombreProducto);
      if (sabor !== '') {
        return sabor;
      }
    }
    return NO_APLICA;
  }

  // Busca sabores conocidos en un texto y los devuelve separados por coma: "Pollo, Atún"
  extraerSabor(texto: string): string {
    const encontrados: string[] = [];
    for (const palabra of texto.split(/[^a-záéíóúñ]+/i)) {
      const sinTildes = palabra.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const bonita = palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase();
      if (SABORES.includes(sinTildes) && !encontrados.includes(bonita)) {
        encontrados.push(bonita);
      }
    }
    return encontrados.join(', ');
  }

  // ---------- Ayudas comunes ----------

  async abrir(url: string) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.page.waitForTimeout(3000);
  }

  // Espera un elemento hasta 'segundos' y devuelve si apareció (no falla si no aparece)
  async aparece(selector: string, segundos: number): Promise<boolean> {
    try {
      await this.page.locator(selector).first().waitFor({ state: 'visible', timeout: segundos * 1000 });
      return true;
    } catch (error) {
      return false;
    }
  }

  // La primera vez se espera más, porque las ventanas emergentes tardan en salir
  private segundosEsperaPopup = 8;

  // Cierra la ventana emergente si aparece (promociones, cookies, etc.)
  async cerrarPopup() {
    if (this.botonCerrarPopup === '') {
      return;
    }
    const segundos = this.segundosEsperaPopup;
    this.segundosEsperaPopup = 2;
    if (await this.aparece(this.botonCerrarPopup, segundos)) {
      await this.page.locator(this.botonCerrarPopup).first().click();
      await this.page.waitForTimeout(500);
    }
  }

  // Arma la URL de una página del listado agregando "?p=2" o "&p=2" según corresponda
  urlDePagina(parametro: string, pagina: number): string {
    const separador = this.urlListado.includes('?') ? '&' : '?';
    return `${this.urlListado}${separador}${parametro}=${pagina}`;
  }

  // Recorre las páginas del listado (p=1, p=2...) hasta reunir los productos necesarios.
  // 'parametro' es el nombre que usa cada sitio en la URL para la página ("p" o "page").
  async obtenerLinksPorPaginas(parametro: string): Promise<string[]> {
    const links: string[] = [];
    for (let pagina = 1; pagina <= 10 && links.length < LINKS_A_CARGAR; pagina++) {
      const url = pagina === 1 ? this.urlListado : this.urlDePagina(parametro, pagina);
      await this.page.goto(url, { waitUntil: 'domcontentloaded' });
      try {
        await this.page.waitForSelector(this.linksProductos, { state: 'attached' });
      } catch (error) {
        break; // la página no tiene productos: se terminó el listado
      }
      await this.page.waitForTimeout(3000);
      await this.cerrarPopup();

      const enPagina = await this.page
        .locator(this.linksProductos)
        .evaluateAll((elementos) => elementos.map((e) => (e as HTMLAnchorElement).href));
      let nuevos = 0;
      for (const link of this.quitarRepetidos(enPagina)) {
        if (!links.includes(link)) {
          links.push(link);
          nuevos++;
        }
      }
      if (nuevos === 0) {
        break; // la página repite lo anterior: se terminó el listado
      }
    }
    return links;
  }

  // Quita los links repetidos y los parámetros (?algo=1) conservando el orden
  quitarRepetidos(links: string[]): string[] {
    const resultado: string[] = [];
    for (const link of links) {
      const limpio = link.split('?')[0];
      if (!resultado.includes(limpio)) {
        resultado.push(limpio);
      }
    }
    return resultado;
  }

  // Saca la presentación (peso) de un texto como "Hills Gatos 4 lb" o "Max Cat 10.1 Kg".
  // Si hay varias medidas en el texto, devuelve la última.
  extraerPresentacion(texto: string): string {
    const coincidencias = texto.match(/\d+(?:[.,]\d+)?\s*(?:kg|kilos?|lbs?|libras?|grs?|gms?|g|oz|onz|onzas?)\b/gi);
    if (!coincidencias) {
      return NO_DISPONIBLE;
    }
    return coincidencias[coincidencias.length - 1].trim();
  }

  // Convierte textos como "$ 31.200", "$88,800" o "$ 30.066,67" en número.
  // Regla: si el último separador tiene 1 o 2 dígitos después, es decimal.
  convertirPrecio(texto: string): number {
    const limpio = texto.replace(/[^0-9.,]/g, '');
    const ultimoSeparador = Math.max(limpio.lastIndexOf('.'), limpio.lastIndexOf(','));
    if (ultimoSeparador === -1) {
      return Number(limpio);
    }
    const digitosDespues = limpio.length - ultimoSeparador - 1;
    if (digitosDespues === 1 || digitosDespues === 2) {
      const entero = limpio.slice(0, ultimoSeparador).replace(/[.,]/g, '');
      const decimales = limpio.slice(ultimoSeparador + 1);
      return Number(`${entero}.${decimales}`);
    }
    return Number(limpio.replace(/[.,]/g, ''));
  }

  // Lee los datos estructurados (JSON-LD) del producto, si la página los tiene
  async leerDatosProducto(): Promise<any> {
    const textos = await this.page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((elementos) => elementos.map((e) => e.textContent || ''));
    for (const texto of textos) {
      try {
        const datos = JSON.parse(texto);
        const lista = datos['@graph'] ? datos['@graph'] : [datos];
        for (const dato of lista) {
          if (dato['@type'] === 'Product') {
            return dato;
          }
        }
      } catch (error) {
        // Si un bloque no se puede leer, se sigue con el siguiente
      }
    }
    return null;
  }

  // Lee la marca desde el JSON-LD (o "No disponible")
  async leerMarcaDesdeDatos(): Promise<string> {
    const datos = await this.leerDatosProducto();
    if (datos && datos.brand) {
      return typeof datos.brand === 'string' ? datos.brand : datos.brand.name;
    }
    return NO_DISPONIBLE;
  }
}
