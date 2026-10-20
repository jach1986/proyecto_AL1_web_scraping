import { Page } from 'playwright';
import { Producto } from '../models/Producto';
import { CANTIDAD_MAS_VENDIDOS, NO_DISPONIBLE, TOTAL_PRODUCTOS_A_LEER } from '../utils/config';

// Clase base de todas las plataformas.
// Aquí va lo que se repite (leer precios, abrir páginas, recorrer productos).
// Cada plataforma hereda de esta clase y agrega sus propios selectores.
export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Datos que cada plataforma debe definir
  abstract readonly nombrePlataforma: string;
  abstract readonly urlPlataforma: string; // solo el landing page

  // Iguales para todas las plataformas de esta versión
  readonly tipoMascota = 'Gatos';
  readonly tipoProducto = 'Alimento seco';

  // Selector del botón para cerrar ventanas emergentes (cada sitio lo define si las tiene)
  readonly botonCerrarPopup: string = '';

  // Acciones que cada plataforma debe programar con sus selectores
  abstract obtenerLinksProductos(): Promise<string[]>;
  abstract leerProducto(link: string, masVendido: string): Promise<Producto[]>;

  // Recorre los productos del listado y arma la lista final.
  // Las plataformas que leen todo desde el listado pueden reemplazar este método.
  async obtenerProductos(): Promise<Producto[]> {
    const links = (await this.obtenerLinksProductos()).slice(0, TOTAL_PRODUCTOS_A_LEER);
    console.log(`[${this.nombrePlataforma}] Productos a leer: ${links.length}`);

    const productos: Producto[] = [];
    for (let i = 0; i < links.length; i++) {
      const masVendido = i < CANTIDAD_MAS_VENDIDOS ? 'Si' : 'No';
      console.log(`[${this.nombrePlataforma}] (${i + 1}/${links.length}) ${links[i]}`);
      // Si falla, se reintenta una vez (a veces la página carga lento)
      for (let intento = 1; intento <= 2; intento++) {
        try {
          const filas = await this.leerProducto(links[i], masVendido);
          productos.push(...filas);
          break;
        } catch (error) {
          if (intento === 2) {
            console.log(`[${this.nombrePlataforma}] No se pudo leer: ${links[i]}`);
            console.log(`    Motivo: ${String(error).slice(0, 200)}`);
          }
        }
      }
    }
    return productos;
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
    const coincidencias = texto.match(/\d+(?:[.,]\d+)?\s*(?:kg|kilos?|lbs?|libras?|gr|g|oz)\b/gi);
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
