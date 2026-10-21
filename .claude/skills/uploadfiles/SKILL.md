---
name: uploadfiles
description: Se conecta a Google Drive, usando parámetros de conexión especificados en este skill y sube todos los documentos o ficheros que se generan en el directorio [outputs](/outputs/) al path remoto en Google Drive.
---

# Carga los archivos del directorio outputs a Google Drive

Este skill revisa todos los archivos que se encuentran dentro del directorio **/outputs/** una vez que el proceso de web scraping haya finalizado. Finalmente, carga estos archivos a Google Drive (haciendo uso del MCP de Google Drive), no sin antes efectuar una serie de validaciones que se especifican a continuación.

## Parámetros generales Google Drive
Los valores están en el archivo `.env` de la raíz del proyecto. Nada lo carga en el entorno: **lee el archivo directamente** (no uses `${env.X}` como si estuviera definido). Nunca muestres ni copies su contenido en el informe.
1. Usuario: `GOOGLE_DRIVE_USER` (solo informativo; el MCP de Google Drive usa la sesión de claude.ai y no necesita contraseña).
2. Carpeta remota: `PATH_GOOGLE_DRIVE`. Es una URL del tipo `https://drive.google.com/drive/folders/<ID>`; el **ID** de la carpeta es el texto después de `/folders/`, y es lo que se usa con el MCP.

## Paso 0: Plan y confirmación
- Antes de hacer cualquier cosa, muestra el plan de ejecución (qué archivos hay en outputs y qué se hará con cada uno) y **espera la confirmación del usuario**. Este skill sube y borra archivos.

## Paso 1: Validar la conexión a Google Drive
- Comprueba que el MCP de Google Drive responde y que la carpeta del ID existe y es accesible (por ejemplo, listándola). El MCP se usa solo para **consultar** (duplicados y verificación); la carga la hace el script del paso 7.
- Comprueba también que `RUTA_LOCAL_DRIVE` del `.env` tiene valor y que esa carpeta existe.
- Si falla, detente, informa el error (paso 8) y no sigas con las demás validaciones.

## Validaciones sobre todos los archivos del directorio outputs

### Paso 2: Integridad de los archivos
- Todos los archivos generados deben poder ser abiertos por cualquier software de hoja de cálculo como Excel o Google Sheets (por ejemplo, abrirlos con exceljs).
- El archivo corrupto debe ser eliminado y se informa al usuario. Para generar uno nuevo se llama al skill [web_scraping_alimento](/.claude/skills/web_scraping_alimento/SKILL.md), que necesita mascota, alimento y plataformas: **pregúntaselos al usuario**, no los asumas.

### Paso 3: Estructura del nombre
- Estructura del nombre: `output_nn_ddmmAAAA.xlsx`; donde nn = número del archivo (que aumenta +1 cada que se genere uno nuevo) y ddmmAAAA = fecha de generación.
- La extensión debe ser `.xlsx`.
- Un archivo con nombre inválido **se omite** (no se sube ni se borra) y se reporta.

### Paso 4: Fecha de creación y clasificación
- Obtener la fecha de creación: `(Get-Item "outputs/nombre_archivo").CreationTime`.
- Formato: dd/mm/aaaa; la hora es irrelevante.
- Clasifica cada archivo válido en:
  - **De hoy**: la fecha de creación es la del día de la ejecución.
  - **Antiguo**: cualquier otra fecha (se tratan en el paso 6).

### Paso 5: Evitar duplicidad
- Compara por **nombre exacto** los archivos de outputs con los que hay en la carpeta de Google Drive.
- Si el archivo no existe en Drive, es candidato a cargarse. Si ya existe, no se carga.
- **No se deben cargar archivos duplicados a Google Drive.**

### Paso 6: Archivos antiguos
- Si un archivo antiguo ya está en Drive, no se vuelve a cargar.
- Si no está, se carga a Drive como cualquier candidato.
- Un archivo antiguo **solo se elimina del directorio local outputs después de confirmar en Drive que existe con el mismo nombre y tamaño**. Si la carga falla o no se puede confirmar, no se borra.
- Los archivos de hoy no se borran.

## Paso 7: Carga de archivos
- Los archivos **no se pasan por la conversación** (el MCP de Drive solo acepta base64 dentro de la llamada y puede corromperlos). La carga la hace el script del proyecto, que **copia los archivos a la carpeta local que Google Drive para escritorio sincroniza** (`RUTA_LOCAL_DRIVE` en el `.env`); Drive los sube solo en segundo plano:
  - `npm run subir-drive -- --solo-revisar`: no copia ni borra, solo muestra qué haría (útil para armar el plan del paso 0).
  - `npm run subir-drive`: copia lo que falte, por orden ascendente, y verifica el tamaño.
  - `npm run subir-drive -- --borrar-antiguos`: además borra de outputs los archivos antiguos ya copiados (paso 6). Úsalo solo con la confirmación del usuario.
- Si el script termina con `Error: ...` (por ejemplo, `RUTA_LOCAL_DRIVE` vacía o la carpeta no existe), muestra el mensaje tal cual, no sigas y repórtalo (Paso 8).
- Como la subida real la hace Drive en segundo plano, después de copiar confirma con el MCP de Google Drive (`search_files` con `parentId = <ID>`) que cada archivo aparece en la carpeta remota con el mismo tamaño; si aún no aparece, dilo en el informe como "pendiente de sincronizar".

## Paso 8: Informe de ejecución
Se retorna un informe de **no más de 15 líneas** en donde se mencionan:
- Ficheros cargados a Google Drive.
- Ficheros omitidos (duplicados o con nombre inválido) y ficheros eliminados (corruptos o antiguos ya cargados).
- Errores de cualquier tipo relacionados con la carga de archivos.

El informe se guarda en [MEMORY.md](/MEMORY.md), en la sección "Informe proceso carga de archivos Google Drive". **Reemplaza el informe anterior** (no se acumulan) e incluye la fecha de ejecución.

## Reglas
- Informar siempre el plan de ejecución y esperar confirmación antes de cualquier tarea.
- Nunca cargar archivos duplicados a Google Drive.
- Nunca borrar un archivo local sin haber confirmado antes que está en Drive (salvo los corruptos, que no se suben).
- Los archivos corruptos no se tienen en cuenta y se eliminan; esto debe aparecer en el informe.
- Generar el informe de ejecución siempre, incluso si hubo errores.
- No mostrar datos del `.env` en el informe ni en la conversación.
