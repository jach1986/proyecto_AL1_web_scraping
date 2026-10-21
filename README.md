# proyecto_AL1
This repo contains info about our first entrepeneurship

## Web scraping de alimento para mascotas

Lee precios de alimento para gatos y perros en las plataformas de `resources/list_of_url.md` (las líneas tachadas con `~~` se ignoran) y genera un Excel en `outputs/`.
Hecho con Playwright + TypeScript y el patrón Page Object Model (un Page Object por plataforma).

### Requisitos
```
npm install
npx playwright install chromium
```

### Uso

Desde Claude Code, con el skill `web_scraping_alimento` (pregunta mascota, alimento y plataformas), o directamente:

```
npm run scrape -- --mascota=perro --alimento=humedo --plataformas=todas
npm run scrape -- --mascota=gato --alimento=seco --plataformas=1,3,6
npm run scrape -- --mascota=gato --alimento=seco --excluir=2
```

| Parámetro | Valores |
|---|---|
| `--mascota` | `gato`, `perro` |
| `--alimento` | `seco`, `humedo` |
| `--plataformas` / `--excluir` | números de `resources/list_of_url.md` o claves: `animals`, `animalcenter`, `puppis`, `laika`, `agrocampo`, `kanu`, `didopet`, `amiscot`, `keiko` (no usar ambos a la vez) |

Otros comandos: `npm run cobertura` (porcentaje de productos con fabricante), `npm run typecheck`.

### Resultado
- Un archivo por ejecución: `outputs/output_nn_ddmmAAAA.xlsx`, con una hoja por plataforma.
- Se leen hasta 30 productos por plataforma; una fila por presentación.
- **Más vendido:** "Si" a los 10 primeros y "No" al resto en las plataformas que ordenan por ventas. Laika y KeikoPets no ordenan por ventas, así que esa columna es `(N/A)`.
- **Presentación:** peso si el sitio lo publica; si no, sabor (solo alimento húmedo); si no hay ninguno, `N/A`.
- **Fabricante:** se deduce de la marca; si no se encuentra con facilidad, queda "No disponible".
- No se mezclan productos de gatos con los de perros.
- Si una combinación no existe en una plataforma, se omite con un aviso.

### Notas
- Animal Center, Agrocampo, Keiko y Amiscot abren una ventana de Chrome visible (Cloudflare bloquea el modo oculto); no la cierres mientras corre. `HEADED=1` fuerza ventana visible en todas.
- Cada ejecución completa tarda varios minutos.
- Bitácora y decisiones del proyecto: `MEMORY.md`.
