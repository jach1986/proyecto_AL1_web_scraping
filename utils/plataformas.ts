import { Page } from 'playwright';
import { Consulta } from '../models/Consulta';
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
  dominio: string; // para relacionarla con su línea en resources/list_of_url.md
  requiereNavegadorVisible: boolean;
  crearPagina: (page: Page, consulta: Consulta) => BasePage;
};

export const plataformas: Plataforma[] = [
  { clave: 'animals', dominio: 'animalsveterinaria.com', requiereNavegadorVisible: false, crearPagina: (page, consulta) => new AnimalsPage(page, consulta) },
  { clave: 'puppis', dominio: 'puppis.com.co', requiereNavegadorVisible: false, crearPagina: (page, consulta) => new PuppisPage(page, consulta) },
  { clave: 'didopet', dominio: 'didopet.com', requiereNavegadorVisible: false, crearPagina: (page, consulta) => new DidopetPage(page, consulta) },
  { clave: 'kanu', dominio: 'kanu.pet', requiereNavegadorVisible: false, crearPagina: (page, consulta) => new KanuPage(page, consulta) },
  { clave: 'laika', dominio: 'laika.com.co', requiereNavegadorVisible: false, crearPagina: (page, consulta) => new LaikaPage(page, consulta) },
  // Amiscot no muestra productos al navegador en segundo plano
  { clave: 'amiscot', dominio: 'amiscot.com', requiereNavegadorVisible: true, crearPagina: (page, consulta) => new AmiscotPage(page, consulta) },
  // Animal Center usa Cloudflare: bloquea el navegador en segundo plano
  { clave: 'animalcenter', dominio: 'animalcenter.pet', requiereNavegadorVisible: true, crearPagina: (page, consulta) => new AnimalCenterPage(page, consulta) },
  { clave: 'agrocampo', dominio: 'agrocampo.com.co', requiereNavegadorVisible: true, crearPagina: (page, consulta) => new AgrocampoPage(page, consulta) },
  { clave: 'keiko', dominio: 'keikopets.com', requiereNavegadorVisible: true, crearPagina: (page, consulta) => new KeikoPage(page, consulta) },
];
