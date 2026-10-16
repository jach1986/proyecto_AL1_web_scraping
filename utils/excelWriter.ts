import ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

// Una fila del archivo de salida
export type Fila = {
  plataforma: string;
  url: string;
  tipoMascota: string;
  tipoProducto: string;
  nombre: string;
  fabricante: string;
  marca: string;
  presentacion: string;
  precio: number;
  masVendido: string;
};

const carpetaSalida = path.join(__dirname, '..', 'outputs');

// Calcula el nombre: output_nn_ddmmAAAA.xlsx (nn = siguiente número disponible)
function crearNombreArchivo(): string {
  const hoy = new Date();
  const dd = String(hoy.getDate()).padStart(2, '0');
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const fecha = `${dd}${mm}${hoy.getFullYear()}`;

  const existentes = fs.readdirSync(carpetaSalida).filter((f) => /^output_\d+_\d{8}\.xlsx$/.test(f));
  const numero = String(existentes.length + 1).padStart(2, '0');
  return `output_${numero}_${fecha}.xlsx`;
}

// Crea el Excel y devuelve la ruta del archivo
export async function guardarExcel(filas: Fila[]): Promise<string> {
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet('Productos');

  hoja.columns = [
    { header: 'Nombre Plataforma', key: 'plataforma', width: 20 },
    { header: 'URL', key: 'url', width: 50 },
    { header: 'Tipo mascota', key: 'tipoMascota', width: 14 },
    { header: 'Tipo Producto', key: 'tipoProducto', width: 16 },
    { header: 'Nombre Producto', key: 'nombre', width: 50 },
    { header: 'Fabricante', key: 'fabricante', width: 18 },
    { header: 'Marca', key: 'marca', width: 18 },
    { header: 'Presentación', key: 'presentacion', width: 14 },
    { header: 'Precio', key: 'precio', width: 16 },
    { header: 'Más vendido', key: 'masVendido', width: 14 },
  ];

  // Columnas de texto (todas menos Precio)
  const columnasTexto = ['plataforma', 'url', 'tipoMascota', 'tipoProducto', 'nombre', 'fabricante', 'marca', 'presentacion', 'masVendido'];
  for (const clave of columnasTexto) {
    hoja.getColumn(clave).numFmt = '@';
  }
  // Precio como moneda con dos decimales
  hoja.getColumn('precio').numFmt = '"$" #,##0.00';

  for (const fila of filas) {
    hoja.addRow(fila);
  }
  hoja.getRow(1).font = { bold: true };

  const ruta = path.join(carpetaSalida, crearNombreArchivo());
  await libro.xlsx.writeFile(ruta);
  return ruta;
}
