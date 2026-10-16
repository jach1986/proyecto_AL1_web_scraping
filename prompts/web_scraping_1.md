## Rol
Actua como QA automation senior que escribe scripts de automatización simples, claros y fáciles de entender para alguien que está empezando a automatizar.

## Contexto
Quiero crear desde cero un "proyecto de web scraping" para extracción de datos y monitoreo de plataformas de venta de alimentos para mascotas **(gatos y perros)**, con el fin conocer cuales son los **productos más vendidos**, sus *nombres, fabricantes, marcas, presentación (tamaño o peso) y precios*. Esto con el fin de generar una base de conocimiento de esta información. Esta será la primera versión del proyecto y tiene que ser funcional y muy simple. El proyecto se construirá poco a poco, así que por lo pronto solo necesito el web scraping sobre las plataformas que se listan en [Lista de URL´s](/resources/list_of_url.md).

## Tarea
Crea el proyecto con la ó las siguientes funcionalidades:
1. Crea los scripts necesarios para extraer la siguiente información de alimentos secos para gatos:
    - Fabricante.
    - Marca.
    - Nombre del producto.
    - Presentación.
    - Precio.
    - Más vendido: Si/No
2. Crear un archivo de salida bajo los siguientes criterios:
    - Formato: Debe ser: **.xlsx, .xls ó .csv**.
    - Características: Debe ser editable en Google Sheets o Excel. 
    - Nombre: output_*nn*_*ddmmAAAA*.*extensión*; donde nn= número del archivo, que inicia en "01"; ddmmAAAA = fecha generación archivo; extensión = **.xlsx, .xls, .csv o un .md**.
    - Ejmplo nombre archivo: *output_01_16102026.csv*.
    - Consideración para elección del formato: 
    Teniendo en cuenta los crietrios que debe tener el archivo, elige el formato que más se ajuste a estas necesidades.
3. Contenido del archivo:
    - Debe contener una tabla con la siguiente estructura:
        | Nombre Plataforma | URL | Tipo mascota | Tipo Producto | Nombre Producto | Fabricante | Marca | Presentación | Precio | Más vendido |  
        | :-------------:   | :-: |  :--------:  |  :---------:  | :-------------: |  :-------: | :---: | :----------: |  :---: |  :-------:  | 
        | Animal's|www.animals.com| Gatos | Alimento seco | Catshow gatitos | Purina | Catshow | 1 Kg | $ 38.250,80 | [x] Si [] No | 
        |-------------------|-----|--------------|---------------|-----------------|------------|-------|--------------|--------|-------------|  
    - Cada producto ocupa un row. En caso de que un mismo producto posea diferentes presentaciones (tamaño o peso), cada presentación ocupa un row.
    - El tipo de dato para la columna "Precio" debe ser "*moneda - COP*" con dos decimales a la derecha. Miles se separa con "*.*" y los decimales con coma "*,*" asi: "*$ 125.250,58*".
    - Todas las demás columnas deben ser tipo texto.
4. Condición:
Si en caso que el formato del archivo seleccionado sea **.xlsx ó xls**, cada plataforma ó eCommerce debe tener su propia hoja, con la estructura definifa en el punto 3.
## Restricciones y reglas
Técnicas:
- TypeScript, Playwright, usando el patrón de diseño POM.
- Genera un script por cada plataforma.
- El código debe ser reutilizable.
- No añadas nada que no se haya definido en este mensaje.
- No uses código extraño o poco usual en los scripts, recuerda que esto lo debe entender alguien que hasta ahora está empezando a automatizar en playwright.
- Instala dentro del directorio del proyecto, todas las dependencias necesarias para que funcione este proyecto.
- 
- Si hay ambiguedades o tienes inquietudes, debes preguntarme primero antes de continuar.
## Formato de salida
1. El archivo que crees debe ser guardado en el directorio [outputs](/outputs/)
2. Al terminar, responde con:
    - Un resumen de 3 a 4 lineas de lo que has creado (si lo ves necesario usa 3 lienas más).
    - Listado de los scripts creados y su ubicación dentro del proyecto.
    - Los pasos para probar los scripts que generaste.
    - Cualquier desición que hayas tomado por tu cuenta y que yo deba revisar.