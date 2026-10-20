import { VtexBasePage } from './VtexBasePage';
import { UrlsListado } from '../models/Consulta';

// Page Object de Puppis Colombia (tienda VTEX): aquí están sus selectores
export class PuppisPage extends VtexBasePage {
  readonly nombrePlataforma = 'Puppis Colombia';
  readonly urlPlataforma = 'https://www.puppis.com.co/';

  // Un listado por mascota y tipo de alimento, ordenado por ventas (parámetro de VTEX)
  readonly urlsListado: UrlsListado = {
    gato_seco: 'https://www.puppis.com.co/gatos/alimentos/alimento-seco?order=OrderByTopSaleDESC',
    perro_seco: 'https://www.puppis.com.co/perros/alimentos/alimento-seco?order=OrderByTopSaleDESC',
    gato_humedo: 'https://www.puppis.com.co/gatos/alimentos/alimento-humedo?order=OrderByTopSaleDESC',
    perro_humedo: 'https://www.puppis.com.co/perros/alimentos/alimento-humedo?order=OrderByTopSaleDESC',
  };

  // Selectores
  // Solo los links que terminan en "/p" (productos); se evitan los links de marca
  readonly linksProductos = '[class*="galleryItem"] a[href*="/p"]';
  readonly botonMostrarMas = '.vtex-search-result-3-x-buttonShowMore button';
  readonly presentaciones =
    '.vtex-store-components-3-x-skuSelectorOptionsList >> nth=0 >> .vtex-store-components-3-x-skuSelectorItemTextValue';
  readonly precio = '[class*="theme-4-x-sellingPrice"]';

  // Ventana de promoción y ventana de ciudad (Puppis pide elegir ciudad para mostrar precios)
  readonly botonCerrarPopup = '.puppiscolombia-store-theme-4-x-popupCloseButton';
  readonly campoCiudad = 'text=Seleccione';
  readonly opcionCiudad = '.puppiscolombia-header-ft-2-x-deliveryModalSelectMenuItem:has-text("Bogotá")';
  readonly botonGuardarCiudad = '.puppiscolombia-header-ft-2-x-deliveryModalSelectButton';

  // Cierra la promoción y elige la ciudad si Puppis la pide
  async cerrarPopup() {
    await super.cerrarPopup();
    if (await this.aparece(this.campoCiudad, 5)) {
      await this.page.locator(this.campoCiudad).last().click();
      await this.page.locator(this.opcionCiudad).click();
      await this.page.locator(this.botonGuardarCiudad).click();
      await this.page.waitForTimeout(5000);
    }
  }
}
