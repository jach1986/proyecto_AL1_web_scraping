# MEMORY.md - Bitácora del proyecto Web Scraping
Memoria del proyecto entre sesiones. Máximo ~80 lineas: Resume o elimina lo que ya no aporte.

## Estado Actual
- v3 (2026-10-21, rama `feature/web_scrapingV3`): scraping parametrizado por mascota (`gato|perro`) y alimento (`seco|humedo`) en 9 plataformas (Jumbo excluida, tachada en `resources/list_of_url.md`, que es la fuente de verdad). Skill: `.claude/skills/web_scraping_alimento/SKILL.md`.
- Comandos: `npm run scrape -- --mascota=gato --alimento=seco --plataformas=todas` (o `--plataformas=1,3` / `--excluir=2`; acepta números o claves), `npm run all` (gato seco), `npm run <plataforma>`, `npm run cobertura`, `npm run typecheck`.
- Salida: un Excel por ejecución `outputs/output_nn_ddmmAAAA.xlsx`, una hoja por plataforma. Prueba final (21-oct-2026): las 4 combinaciones corrieron en las 9 plataformas sin plataformas vacías; hubo algunos timeouts de producto (se omiten y se repone desde el listado).
- Estructura: `models/` (Producto, Consulta) · `utils/` (config, fabricantes, excelWriter, plataformas, scraper, listaUrls, seleccion, mascotas) · `pages/BasePage.ts` → `VtexBasePage.ts` (Animals, Puppis) y un Page Object por plataforma (cada uno con `urlsListado` de 4 URLs) · `scripts/` (run, all, cobertura, uno por plataforma).
- Navegador visible obligatorio (Cloudflare): Animal Center, Agrocampo, Keiko, Amiscot. `HEADED=1` fuerza visible en todas.
- Puppis: se elige "Bogotá DC" en el modal de ciudad (precios pueden variar por ciudad).
- Pendientes: marcas sin fabricante verificado; Keiko "(Agotado)" en presentaciones; migrar Amiscot a la paginación común; no crear Excel si todas las plataformas salen vacías (sin confirmar); revisar timeouts en gato seco.

## Decisiones (y por qué)
- POM obligatorio: sin clases sueltas; cada Page Object con sus propios locators. Código simple para principiantes. Si hay ambigüedad, consultar antes.
- Cada cambio de código en rama nueva `feature/web_scrapingVxx` (acumulativa). Commits solo cuando el usuario los pida.
- Se leen 30 productos por plataforma (`TOTAL_PRODUCTOS_A_LEER`). "Más vendido": "Si" a los 10 primeros y "No" al resto en plataformas con orden por ventas (Animals, Puppis, Didopet, Kanu, Animal Center, Agrocampo; Amiscot cuenta con "Más populares"). Laika y Keiko no ordenan por ventas: se leen los 30 primeros del listado filtrado y la columna es `(N/A)`.
- Si una combinación no existe en una plataforma: se omite con aviso y se sigue.
- No mezclar mascotas: se descartan productos cuyo nombre indica la otra mascota ("perros y gatos" o sin palabras se conservan) y se reponen hasta 30.
- Presentación: peso si el sitio lo publica; si no, sabor (solo húmedo); si no hay ninguno, `N/A` (reemplaza "Única", "No disponible", etc.).
- Fabricante: se deduce de la marca (`utils/fabricantes.ts`). Solo se agregan fabricantes fáciles de confirmar; si es difícil de encontrar, queda "No disponible" (sin más rondas de búsqueda). Quitados por falta de respaldo: Monge y BR For Dog. Con respaldo débil (directorios): NANUT (Reeld's, Ronik, Medical Pet), Wow Can, BR For Cat (Gestoagro); "Laika (marca propia)" = dueño de la marca. Sin dato: Grand Vita, Equilibrio, Monello, Bonnat, Excellent, Tommy, Optimum, Kanu Chef's Recipe. Cobertura ≈ 82 % de 1.318 nombres.
- Estructura estándar de Playwright como guía (`pages/`, `utils/`, `scripts/`, `models/`, `package.json`, `tsconfig.json`); este proyecto no usa `tests/` ni `playwright.config.ts` porque es scraping, no pruebas E2E.

## Informe proceso carga de archivos google drive
Ejecución 21-oct-2026 (método: copia a la carpeta sincronizada por Drive para escritorio, `npm run subir-drive`):
- Conexión OK: carpeta remota con el ID del `.env`; carpeta local en `RUTA_LOCAL_DRIVE`. Los 7 archivos de outputs eran válidos.
- Cargados y verificados en Drive (nombre y tamaño iguales): `output_03` a `output_06` (20/10) y `output_07` (21/10).
- Eliminados de outputs: `output_01` y `output_02` (decisión del usuario; en Drive quedan sus versiones, que difieren de las locales) y `output_03` a `output_06` (ya en Drive). Queda `output_07` (de hoy).
- Errores: ninguno en el método final. Antes falló subir por el MCP de Drive (base64 inline, riesgo de corrupción) y se descartó la API de Google (OAuth en Google Cloud).
