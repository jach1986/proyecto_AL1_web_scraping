# MEMORY.md - Bitácora del proyecto Web Scraping
Memoria del proyecto entre sesiones. Máximo ~50 lineas: Resume o elimina lo que ya no aporte.

## Estado Actual
- v1 (2026-10-19): 9 plataformas funcionando (Jumbo excluida por petición del usuario). Salida: `outputs/output_nn_ddmmAAAA.xlsx`, una hoja por plataforma. Comandos: `npm run all` o `npm run <animals|animalcenter|puppis|laika|agrocampo|kanu|didopet|amiscot|keiko>`; `npm run typecheck`.
- Estructura:
  - `models/Producto.ts` (tipo de fila) · `utils/config.ts` (10 "Si", 20 productos leídos por plataforma) · `utils/fabricantes.ts` (fabricante/marca deducidos) · `utils/excelWriter.ts` (xlsx, nn=máximo+1) · `utils/plataformas.ts` (registro; `requiereNavegadorVisible`) · `utils/scraper.ts` (ejecutor).
  - `pages/BasePage.ts` (común) → `VtexBasePage.ts` (Animals, Puppis) y Page Objects: Animals, AnimalCenter, Puppis, Laika, Agrocampo, Kanu, Didopet, Amiscot, Keiko. `scripts/<plataforma>.ts` + `scripts/all.ts`.
- Navegador visible obligatorio (Cloudflare/bloqueo headless): Animal Center, Agrocampo, Keiko, Amiscot. `HEADED=1` fuerza visible en todas.
- "Más vendido": orden por ventas del sitio en Animals, Puppis (`OrderByTopSaleDESC`), Didopet, Kanu, Animal Center (`sort=5`), Agrocampo (`bestsellers`); "Más populares" en Amiscot; SIN orden de ventas (orden por defecto) en Laika y Keiko.
- Puppis: se elige "Bogotá DC" en el modal de ciudad (precios pueden variar por ciudad).
- Registro de cambios: Jumbo omitida (19-oct-2026). Pendiente: validar mapa de fabricantes y decidir si se leen 20 o solo 10 productos.

## Decisiones (y por qué)
- Patrón de diseño: POM, todo el proyecto debe crearse bajo este patrón, no deben generarse clases sueltas, cada clase debe tener sus propios locators de acuerdo a la plataforma en donde se ejecutara el web scraping.
- La estructura del proyecto, debe basarse en los estandares usados cuando se trabaja con Playwright.
```
mi-proyecto-playwright/
│
├── .github/                      # Workflows de Integración Continua (CI/CD)
│   └── workflows/
│       └── playwright.yml
│
├── node_modules/                 # Dependencias de Node.js
│
├── src/ o tests/                 # Archivos de pruebas E2E
│   ├── auth.setup.ts             # Configuración de autenticación global (opcional)
│   ├── login.spec.ts             # Casos de prueba
│   └── dashboard.spec.ts
│
├── pages/                        # Page Object Model (POM) - Localizadores y acciones
│   ├── base.page.ts              # Página base con métodos comunes
│   ├── login.page.ts
│   └── dashboard.page.ts
│
├── fixtures/                     # Datos de prueba o fixtures personalizados de Playwright
│   └── test-fixtures.ts
│
├── utils/ o helpers/             # Funciones de apoyo, generación de datos, APIs
│   ├── api-helpers.ts
│   └── data-generator.ts
│
├── .gitignore
├── package.json                  # Dependencias del proyecto y scripts
├── package-lock.json
├── playwright.config.ts          # Configuración principal de Playwright
└── tsconfig.json                 # Configuración del compilador de TypeScript
```