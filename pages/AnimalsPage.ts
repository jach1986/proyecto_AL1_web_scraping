import { VtexBasePage } from './VtexBasePage';

// Page Object de Animal's (tienda VTEX): aquí están sus selectores
export class AnimalsPage extends VtexBasePage {
  readonly nombrePlataforma = "Animal's";
  readonly urlPlataforma = 'https://www.animalsveterinaria.com/';

  // Alimento seco de gatos, ordenado por "Ventas" (más vendidos)
  readonly urlListado =
    'https://www.animalsveterinaria.com/gatos/secos?map=mascota,contexto&order=OrderByTopSaleDESC';

  // Selectores
  readonly linksProductos = '[class*="galleryItem"] a';
  readonly botonMostrarMas = 'a:has-text("Mostrar más")';
  // Solo las presentaciones del producto principal (la primera lista de la página)
  readonly presentaciones =
    '.vtex-store-components-3-x-skuSelectorOptionsList >> nth=0 >> .vtex-store-components-3-x-skuSelectorItemTextValue';
  readonly precio = '.vtex-product-price-1-x-sellingPriceValue';
}
