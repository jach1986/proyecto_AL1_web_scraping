import { Mascota } from '../models/Consulta';

// Palabras que identifican a cada mascota en el nombre de un producto (en minúscula y sin tildes)
const PALABRAS_GATO = ['gato', 'gatos', 'gatito', 'gatitos', 'felino', 'felinos', 'feline', 'cat', 'cats', 'kitten'];
const PALABRAS_PERRO = ['perro', 'perros', 'perrito', 'perritos', 'canino', 'caninos', 'canine', 'dog', 'dogs', 'puppy'];

// Devuelve las palabras del texto, en minúscula y sin tildes
function separarPalabras(texto: string): string[] {
  const sinTildes = texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return sinTildes.split(/[^a-z]+/).filter((palabra) => palabra !== '');
}

function tieneAlguna(palabras: string[], lista: string[]): boolean {
  return palabras.some((palabra) => lista.includes(palabra));
}

// Indica si un producto es de la otra mascota (por ejemplo, un producto "Cat" en un listado de perros).
// Si el nombre menciona a las dos mascotas ("para perros y gatos") o a ninguna, NO se descarta.
export function esDeOtraMascota(nombreProducto: string, mascota: Mascota): boolean {
  const palabras = separarPalabras(nombreProducto);
  const mencionaGato = tieneAlguna(palabras, PALABRAS_GATO);
  const mencionaPerro = tieneAlguna(palabras, PALABRAS_PERRO);

  if (mascota === 'perro') {
    return mencionaGato && !mencionaPerro;
  }
  return mencionaPerro && !mencionaGato;
}
