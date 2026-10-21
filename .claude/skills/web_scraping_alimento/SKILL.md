---
name: web_scraping_alimento
description: Ejecuta el web scraping de alimento para mascotas (productos más vendidos) en las plataformas de resources/list_of_url.md. Pregunta al usuario el tipo de mascota (gato o perro), el tipo de alimento (seco o húmedo) y las plataformas (todas, elegir algunas o excluir algunas), y genera el Excel en outputs/. Úsalo cuando el usuario pida hacer scraping, actualizar precios o la base de productos de alimento para gatos o perros.
argument-hint: "[gato|perro] [seco|humedo] [todas | numeros de plataformas]"
---

# Web scraping de alimento para mascotas

Este skill ejecuta el proyecto de la raíz del repositorio (Playwright + TypeScript, patrón POM).
El punto de entrada es `npm run scrape`; este skill solo se encarga de **preguntar los parámetros**, **validarlos**, **ejecutar** y **resumir** el resultado.

## Parámetros permitidos (alcance cerrado)

| Parámetro | Valores |
|---|---|
| Tipo de mascota | `gato`, `perro` |
| Tipo de alimento | `seco`, `humedo` |
| Plataformas | las líneas **no tachadas** de `resources/list_of_url.md` |

Las 4 combinaciones (gato seco, gato húmedo, perro seco, perro húmedo) están soportadas en todas las plataformas.
No aceptes otros valores (otras mascotas o tipos de alimento): explica que están fuera del alcance.

## Paso 1: Recoger los parámetros

Si el usuario ya indicó alguno al invocar el skill (por ejemplo "perro seco todas"), úsalo y **solo pregunta lo que falte**.

### 1.1 Mascota, alimento y modo de plataformas

Usa una sola llamada a `AskUserQuestion` con 3 preguntas (una selección cada una):

1. **Tipo de mascota**: Gato / Perro.
2. **Tipo de alimento**: Seco / Húmedo.
3. **Plataformas**:
   - "Todas (Recomendado)": ejecuta todas las plataformas disponibles.
   - "Elegir algunas": el usuario selecciona cuáles.
   - "Excluir algunas": se ejecutan todas menos las que el usuario indique.

### 1.2 Cuáles plataformas (solo si eligió "Elegir" o "Excluir")

1. Lee `resources/list_of_url.md`. Ignora las líneas tachadas con `~~` (están excluidas). Cada línea válida tiene un número y un nombre.
2. `AskUserQuestion` permite máximo 4 opciones por pregunta. Reparte las plataformas en **grupos de hasta 4** y haz una pregunta de **selección múltiple por grupo** (todas en la misma llamada, máximo 4 preguntas por llamada).
   - Pregunta para "Elegir": "¿En cuáles plataformas ejecutar el scraping?"
   - Pregunta para "Excluir": "¿Cuáles plataformas quieres excluir?"
3. Une las selecciones de todos los grupos. Si el resultado es vacío (nada elegido, o todas excluidas), avisa y vuelve a preguntar.

## Paso 2: Confirmar antes de ejecutar

Muestra un resumen corto y pide confirmación con `AskUserQuestion` (Ejecutar / Cambiar parámetros / Cancelar):

- Mascota y alimento elegidos.
- Plataformas que se ejecutarán (nombres).
- Aviso de tiempos: el scraping lee hasta 30 productos por plataforma y abre cada uno, así que tarda varios minutos por plataforma.
- Aviso de navegador: **Animal Center, Agrocampo, Keiko y Amiscot abren una ventana de Chrome visible** (Cloudflare bloquea el modo oculto). El usuario no debe cerrarla mientras corre.

## Paso 3: Ejecutar

Desde la raíz del repositorio:

```
npm run scrape -- --mascota=<gato|perro> --alimento=<seco|humedo> --plataformas=todas
npm run scrape -- --mascota=<...> --alimento=<...> --plataformas=<n1,n2,...>
npm run scrape -- --mascota=<...> --alimento=<...> --excluir=<n1,n2,...>
```

- En `--plataformas` y `--excluir` usa los **números** de la lista de `resources/list_of_url.md` (por ejemplo `1,3,6`) o las claves (`animals`, `animalcenter`, `puppis`, `laika`, `agrocampo`, `kanu`, `didopet`, `amiscot`, `keiko`).
- Nunca uses `--plataformas` y `--excluir` a la vez.
- Ejecuta el comando en segundo plano (`run_in_background`), porque puede superar el límite de tiempo de un comando normal, y avisa al usuario que está corriendo. No hagas polling: espera la notificación de finalización.
- Si el comando termina con `Error: ...`, muestra el mensaje tal cual (los errores de validación ya traen las opciones válidas) y vuelve al Paso 1 con lo que corresponda.

## Paso 4: Reportar el resultado

Cuando termine, informa:

1. **Archivo generado**: ruta `outputs/output_nn_ddmmAAAA.xlsx` (nn y fecha los asigna el proyecto; no los inventes, léelos de la última línea `Archivo creado:`).
2. **Filas por plataforma** (líneas `Plataforma: N filas`).
3. **Plataformas omitidas o con fallos**: líneas con `Omitida:` o `La plataforma falló:`. Una plataforma con 0 filas debe mencionarse explícitamente.
4. **Advertencias de calidad** que apliquen a lo ejecutado. Consulta `MEMORY.md` (sección "Estado Actual") para las limitaciones vigentes. Reglas del Excel que conviene recordar:
   - Se leen hasta 30 productos por plataforma y hay una fila por presentación (por eso puede haber más de 30 filas).
   - "Más vendido": "Si" a los 10 primeros y "No" al resto. **Laika y KeikoPets no ordenan por ventas**, así que esa columna es `(N/A)`.
   - Presentación: peso; si no hay, sabor (solo húmedo); si no hay ninguno, `N/A`.
   - Fabricante: se deduce de la marca; si no se conoce, "No disponible" (es lo esperado, no un error).
   - No se mezclan productos de gatos con perros.
   - Algunos productos pueden omitirse por timeout; no es un fallo de la plataforma.

Si el Excel salió con 0 filas en todas las plataformas, dilo claramente y no lo presentes como un resultado exitoso.

## Reglas

- No modifiques código del proyecto desde este skill: solo ejecuta `npm run scrape`.
- No cambies `resources/list_of_url.md` a menos que el usuario lo pida.
- No reutilices ni sobrescribas archivos de `outputs/`; el proyecto numera cada archivo nuevo.
- Si el usuario pide una mascota o alimento fuera de alcance, o una plataforma que no está en la lista, explica el alcance actual (gato/perro, seco/húmedo, plataformas no tachadas) en lugar de intentarlo.
