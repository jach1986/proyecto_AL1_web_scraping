import { NO_DISPONIBLE } from './config';

// Los sitios casi nunca publican el fabricante, así que se deduce de la marca.
// Si la marca no está en esta lista, se escribe "No disponible".
// Solo se agregan marcas cuyo fabricante se pudo verificar; las dudosas quedan en "No disponible".
const fabricantesPorMarca: { [marca: string]: string } = {
  // Mars Petcare
  'royal canin': 'Mars Petcare',
  'whiskas': 'Mars Petcare',
  'sheba': 'Mars Petcare',
  'pedigree': 'Mars Petcare',
  // Hill's
  "hill's": "Hill's Pet Nutrition (Colgate-Palmolive)",
  'hills': "Hill's Pet Nutrition (Colgate-Palmolive)",
  // Nestlé Purina
  'purina': 'Nestlé Purina PetCare',
  'cat chow': 'Nestlé Purina PetCare',
  'dog chow': 'Nestlé Purina PetCare',
  'pro plan': 'Nestlé Purina PetCare',
  'proplan': 'Nestlé Purina PetCare',
  'purina one': 'Nestlé Purina PetCare',
  'friskies': 'Nestlé Purina PetCare',
  'felix': 'Nestlé Purina PetCare',
  'fancy feast': 'Nestlé Purina PetCare',
  // Diamond Pet Foods
  'diamond': 'Diamond Pet Foods',
  'taste of the wild': 'Diamond Pet Foods',
  'nutra nuggets': 'Diamond Pet Foods',
  // Champion Petfoods
  'acana': 'Champion Petfoods',
  'orijen': 'Champion Petfoods',
  // Total Alimentos
  'max': 'Total Alimentos',
  'total max': 'Total Alimentos',
  // Italcol (Colombia)
  'italcol': 'Italcol',
  'agility gold': 'Italcol',
  'agility': 'Italcol',
  'chunky': 'Italcol',
  // Grupo Bios (Colombia)
  'ringo': 'Grupo Bios',
  'nutriss': 'Grupo Bios',
  'filpo': 'Grupo Bios',
  'mirringo': 'Grupo Bios',
  // Solla (Colombia)
  'nutre can': 'Solla',
  'nutre cat': 'Solla',
  // Wow Can S.A.S. (Colombia): la marca y la empresa se llaman igual
  'wow can': 'Wow Can S.A.S.',
  'wowcan': 'Wow Can S.A.S.',
  // NANUT S.A.S. (Colombia): produce los alimentos húmedos Reeld's
  'reeld': 'NANUT S.A.S.',
  'ronik': 'NANUT S.A.S.',
  'medical pet': 'NANUT S.A.S.',
  // Gestoagro (Colombia): solo BR For Cat tiene respaldo (ficha de tienda)
  'br for cat': 'Gestoagro',
  // Marcas propias de Laika (el fabricante físico no se publica)
  'true nature': 'Laika (marca propia)',
  'besties': 'Laika (marca propia)',
  // Otros
  'disugual': 'N.P. Industries S.p.A.',
  'evolve': 'Sunshine Mills',
  'tiki cat': 'Whitebridge Pet Brands',
  'churu': 'Inaba Foods',
  'inaba': 'Inaba Foods',
  'dr. clauder': "Dr. Clauder's Solutions for Pets",
  'dr clauder': "Dr. Clauder's Solutions for Pets",
  'dr clauders': "Dr. Clauder's Solutions for Pets",
  'dr. clauders': "Dr. Clauder's Solutions for Pets",
  'pixie': 'Pixie',
};

// Pone una \ delante de los símbolos especiales (como el punto de "Dr.") para usarlos en una búsqueda
function escaparTexto(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Indica si un texto contiene una marca como palabra completa ("max" sí está en "Max Cat", no en "Maxi")
function contieneMarca(texto: string, marca: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${escaparTexto(marca.toLowerCase())}([^a-z0-9]|$)`).test(texto.toLowerCase());
}

// Busca el fabricante a partir de la marca (o del nombre si la marca viene vacía)
export function buscarFabricante(marca: string, nombre: string = ''): string {
  const marcaLimpia = marca.trim().toLowerCase();
  if (fabricantesPorMarca[marcaLimpia]) {
    return fabricantesPorMarca[marcaLimpia];
  }
  // Plan B: ver si la marca o el nombre del producto contienen una marca conocida
  const textoCompleto = `${marcaLimpia} ${nombre.trim().toLowerCase()}`.replace(/&apos;|&#39;/g, "'");
  for (const clave of Object.keys(fabricantesPorMarca)) {
    if (contieneMarca(textoCompleto, clave)) {
      return fabricantesPorMarca[clave];
    }
  }
  return NO_DISPONIBLE;
}

// Marcas de alimento para gatos y perros que aparecen en los sitios (para sitios que no publican la marca)
const marcasConocidas = [
  'Royal Canin', 'Hills', "Hill's", 'Purina', 'Pro Plan', 'Cat Chow', 'Whiskas', 'Friskies', 'Felix',
  'Agility Gold', 'Agility', 'BR For Cat', 'BR4Cats', 'Max Cat', 'Taste of the Wild', 'Diamond Naturals', 'Diamond',
  'Acana', 'Orijen', 'Monello', 'Nutra Nuggets', 'Chunky', 'Grand Vita', 'Equilibrio', 'Besties', 'True Nature',
  'Bonnat', 'Excellent', 'Disugual', 'Evolve', 'Vet Life', 'Formula Natural', 'Total Max', 'Nutrecat', 'Catstages',
  // Perros y alimento húmedo
  'Pedigree', 'Dog Chow', 'Ringo', 'Nutriss', 'Filpo', 'Mirringo', 'Nutre Can', 'Nutre Cat', 'Pixie', 'Wow Can',
  'Ronik', "Reeld's", 'Reeld´s', 'Dogo', 'Churu', 'Tiki Cat', 'Fancy Feast', 'Sheba', 'Proplan', 'Dr. Clauder',
  'Dr Clauder', 'Little Big Paw', 'BR For Dog', 'Kanu Pet', 'Medical Pet', 'Max',
];

// Busca en el nombre del producto una marca conocida (devuelve "No disponible" si no encuentra)
export function buscarMarcaEnNombre(nombre: string): string {
  // Primero las marcas más largas, para que "Agility Gold" gane sobre "Agility"
  const ordenadas = [...marcasConocidas].sort((a, b) => b.length - a.length);
  for (const marca of ordenadas) {
    if (contieneMarca(nombre, marca)) {
      return marca;
    }
  }
  return NO_DISPONIBLE;
}
