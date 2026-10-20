import { Page } from 'playwright';
import { BasePage } from '../pages/BasePage';
import { AnimalsPage } from '../pages/AnimalsPage';
import { PuppisPage } from '../pages/PuppisPage';
import { DidopetPage } from '../pages/DidopetPage';
import { KanuPage } from '../pages/KanuPage';
import { LaikaPage } from '../pages/LaikaPage';
import { AmiscotPage } from '../pages/AmiscotPage';
import { AnimalCenterPage } from '../pages/AnimalCenterPage';
import { AgrocampoPage } from '../pages/AgrocampoPage';
import { KeikoPage } from '../pages/KeikoPage';

// Lista de plataformas disponibles.
// requiereNavegadorVisible = true cuando el sitio (Cloudflare) bloquea el navegador en segundo plano.
export type Plataforma = {
  clave: string;
  requiereNavegadorVisible: boolean;
  crearPagina: (page: Page) => BasePage;
};

export const plataformas: Plataforma[] = [
  { clave: 'animals', requiereNavegadorVisible: false, crearPagina: (page) => new AnimalsPage(page) },
  { clave: 'puppis', requiereNavegadorVisible: false, crearPagina: (page) => new PuppisPage(page) },
  { clave: 'didopet', requiereNavegadorVisible: false, crearPagina: (page) => new DidopetPage(page) },
  { clave: 'kanu', requiereNavegadorVisible: false, crearPagina: (page) => new KanuPage(page) },
  { clave: 'laika', requiereNavegadorVisible: false, crearPagina: (page) => new LaikaPage(page) },
  // Amiscot no muestra productos al navegador en segundo plano
  { clave: 'amiscot', requiereNavegadorVisible: true, crearPagina: (page) => new AmiscotPage(page) },
  // Animal Center usa Cloudflare: bloquea el navegador en segundo plano
  { clave: 'animalcenter', requiereNavegadorVisible: true, crearPagina: (page) => new AnimalCenterPage(page) },
  { clave: 'agrocampo', requiereNavegadorVisible: true, crearPagina: (page) => new AgrocampoPage(page) },
  { clave: 'keiko', requiereNavegadorVisible: true, crearPagina: (page) => new KeikoPage(page) },
];
