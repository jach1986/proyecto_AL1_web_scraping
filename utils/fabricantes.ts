import { NO_DISPONIBLE } from './config';

// Los sitios casi nunca publican el fabricante, así que se deduce de la marca.
// Si la marca no está en esta lista, se escribe "No disponible".
const fabricantesPorMarca: { [marca: string]: string } = {
  'royal canin': 'Mars Petcare',
  'whiskas': 'Mars Petcare',
  'sheba': 'Mars Petcare',
  'pedigree': 'Mars Petcare',
  "hill's": "Hill's Pet Nutrition (Colgate-Palmolive)",
  'hills': "Hill's Pet Nutrition (Colgate-Palmolive)",
  'purina': 'Nestlé Purina PetCare',
  'cat chow': 'Nestlé Purina PetCare',
  'pro plan': 'Nestlé Purina PetCare',
  'purina one': 'Nestlé Purina PetCare',
  'friskies': 'Nestlé Purina PetCare',
  'felix': 'Nestlé Purina PetCare',
  'diamond': 'Diamond Pet Foods',
  'taste of the wild': 'Diamond Pet Foods',
  'acana': 'Champion Petfoods',
  'orijen': 'Champion Petfoods',
  'max': 'Total Alimentos',
  'total max': 'Total Alimentos',
};

// Busca el fabricante a partir de la marca (o del nombre si la marca viene vacía)
export function buscarFabricante(marca: string, nombre: string = ''): string {
  const marcaLimpia = marca.trim().toLowerCase();
  if (fabricantesPorMarca[marcaLimpia]) {
    return fabricantesPorMarca[marcaLimpia];
  }
  // Plan B: ver si el nombre del producto empieza por una marca conocida
  const nombreLimpio = nombre.trim().toLowerCase();
  for (const clave of Object.keys(fabricantesPorMarca)) {
    if (new RegExp(`\\b${clave}\\b`).test(nombreLimpio)) {
      return fabricantesPorMarca[clave];
    }
  }
  return NO_DISPONIBLE;
}

// Marcas de alimento para gatos que aparecen en los sitios (para sitios que no publican la marca)
const marcasConocidas = [
  'Royal Canin', 'Hills', "Hill's", 'Purina', 'Pro Plan', 'Cat Chow', 'Whiskas', 'Friskies', 'Felix',
  'Agility Gold', 'Agility', 'BR For Cat', 'BR4Cats', 'Max Cat', 'Taste of the Wild', 'Diamond Naturals', 'Diamond',
  'Acana', 'Orijen', 'Monello', 'Nutra Nuggets', 'Chunky', 'Grand Vita', 'Equilibrio', 'Besties', 'True Nature',
  'Bonnat', 'Excellent', 'Disugual', 'Evolve', 'Vet Life', 'Formula Natural', 'Total Max', 'Nutrecat', 'Catstages',
];

// Busca en el nombre del producto una marca conocida (devuelve "No disponible" si no encuentra)
export function buscarMarcaEnNombre(nombre: string): string {
  const nombreLimpio = nombre.toLowerCase();
  // Primero las marcas más largas, para que "Agility Gold" gane sobre "Agility"
  const ordenadas = [...marcasConocidas].sort((a, b) => b.length - a.length);
  for (const marca of ordenadas) {
    if (nombreLimpio.includes(marca.toLowerCase())) {
      return marca;
    }
  }
  return NO_DISPONIBLE;
}
