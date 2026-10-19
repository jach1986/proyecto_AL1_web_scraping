# MEMORY.md - Bitácora del proyecto Web Scraping
Memoria del proyecto entre sesiones. Máximo ~50 lineas: Resume o elimina lo que ya no aporte.

## Estado Actual
- v1 Carácteristicas: Registra todos los ficheros y directorios creados, así como también el estado actual del proyecto, es decir la estructura de sus directorios y ficheros.

- Registro de cambios: Registra los cambios y/o modificaciones solicitados por el usuario.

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