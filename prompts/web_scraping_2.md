## Rol
Actua como QA automation senior que escribe scripts de automatización simples, claros y fáciles de entender para alguien que está empezando a automatizar.

## Contexto
Quiero crear desde cero un "proyecto de web scraping" para extracción de datos y monitoreo de plataformas de venta de alimentos para mascotas **(gatos y perros)**, con el fin conocer cuales son los **productos más vendidos**, sus *nombres, fabricantes, marcas, presentación (tamaño o peso) y precios*. Esto con el fin de generar una base de conocimiento de esta información. Esta será la primera versión del proyecto y tiene que ser funcional y muy simple. El proyecto se construirá poco a poco, así que por lo pronto solo necesito el web scraping sobre las plataformas que se listan en [Lista de URL´s](/resources/list_of_url.md).

## Tarea
Crea el proyecto con la ó las siguientes funcionalidades:
1. Crea los scripts necesarios para extraer la siguiente información de alimentos secos para perros:
    - Fabricante.
    - Marca.
    - Nombre del producto.
    - Presentación.
    - Precio.
    - Más vendido: (Coloca "Si" para más vendido ó "No" para el resto). Adicionalmente, toma en cuenta solo los 10 productos más vendidos por plataforma, eCommerce o sitio web.    
2. Crear un archivo de salida bajo los siguientes criterios:
    - Formato: Debe ser: **.xlsx, .xls ó .csv**.
    - Características: Debe ser editable en Google Sheets o Excel. 
    - Nombre: output_*nn*_*ddmmAAAA*.*extensión*; donde nn= número del archivo (que aúmenta +1 cada que se genere uno nuevo), que inicia en "01"; ddmmAAAA = fecha generación archivo; extensión = **.xlsx, .xls, .csv o un .md**.
    - Ejmplo nombre archivo: *output_01_16102026.csv*.
    - Consideración para elección del formato: 
    Teniendo en cuenta los crietrios que debe tener el archivo, elige el formato que más se ajuste a estas necesidades e informame tú desición y explica el por que.
3. Contenido del archivo:
    - Debe contener una tabla con la siguiente estructura:
        | Nombre Plataforma | URL | Tipo mascota | Tipo Producto | Nombre Producto | Fabricante | Marca | Presentación | Precio | Más vendido |  
        | :-------------:   | :-: |  :--------:  |  :---------:  | :-------------: |  :-------: | :---: | :----------: |  :---: |  :-------:  | 
        | Animal's|www.animals.com| Gatos | Alimento seco | Catshow gatitos | Purina | Catshow | 1 Kg | $ 38.250,80 | Si ó No según corresponda |         
    - Cada producto ocupa un row. En caso de que un mismo producto posea diferentes presentaciones (tamaño o peso), cada presentación ocupa un row.
    - El tipo de dato para la columna "Precio" debe ser "*moneda - COP*" con dos decimales a la derecha. Miles se separa con "*.*" y los decimales con coma "*,*" asi: "*$ 125.250,58*".
    - Todas las demás columnas deben ser tipo texto.
    - En la columna URL, solo debe ir la URL del landing page de la plataforma, eCommerce o sitio web.
4. Condición:
Si en caso que el formato del archivo seleccionado sea **.xlsx ó xls**, cada plataforma ó eCommerce debe tener su propia hoja, con la estructura definifa en el punto 3.
## Restricciones y reglas
Técnicas:
- Playwright, TypeScript, usando el patrón de diseño POM.
- Los scripts deben ser fáciles de leer y bien estructurados como lo dice la metodologia POO (Programing Object Oriented)
- Genera un script por cada plataforma, ya que cada plataforma tiene sus propios selectors.
- El código debe ser reutilizable.
- No uses código extraño o poco usual en los scripts, recuerda que esto lo debe entender alguien que hasta ahora está empezando a automatizar en playwright.
- Instala dentro del directorio del proyecto, todas las dependencias necesarias para que funcione este proyecto.
- Genera un plan de implementación paso a paso antes de generar código.
- Si se presentan ambiguedades o tienes inquietudes, debes preguntarme primero antes de continuar.
- ⚠️ **Fundamental** Antes de iniciar codificando, debes:
    1. Revisar el prompt para detectar errores de typo, gramatica y ortografia. 
    2. Leer el archivo [MEMORY](/MEMORY.md), para determinar el estado actual del proyecto.
    3. Generar un plan de implementación, ya que es hiperativo que yo evalue si el plan es correcto y se ajusta a mi requerimiento.
## Formato de salida
1. El archivo que crees debe ser guardado en el directorio [outputs](/outputs/)
2. Al terminar, responde con:
    - Un resumen de no más de 15 lineas de lo que has creado.
    - Listado de los scripts creados y su ubicación dentro del proyecto.
    - Los pasos para probar los scripts que generaste.
    - Cualquier desición que hayas tomado por tu cuenta y que yo deba revisar.
    - Guarda los avances del proyecto en MEMORY.md
