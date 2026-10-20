import ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';
import { Producto } from '../models/Producto';

// Resultado de una plataforma: se convierte en una hoja del Excel
export type ResultadoPlataforma = {
  nombrePlataforma: string;
  urlPlataforma: string;
  tipoMascota: string;
  tipoProducto: string;
  productos: Producto[];
};

const carpetaSalida = path.join(__dirname, '..', 'outputs');

// Calcula el nombre: output_nn_ddmmAAAA.xlsx
// nn = (número más alto que exista en outputs) + 1
function crearNombreArchivo(): string {
  const hoy = new Date();
  const dd = String(hoy.getDate()).padStart(2, '0');
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const fecha = `${dd}${mm}${hoy.getFullYear()}`;

  fs.mkdirSync(carpetaSalida, { recursive: true });
  let numeroMasAlto = 0;
  for (const archivo of fs.readdirSync(carpetaSalida)) {
    const coincidencia = archivo.match(/^output_(\d+)_\d{8}\.(xlsx|xls|csv|md)$/);
    if (coincidencia) {
      numeroMasAlto = Math.max(numeroMasAlto, Number(coincidencia[1]));
    }
  }
  const numero = String(numeroMasAlto + 1).padStart(2, '0');
  return `output_${numero}_${fecha}.xlsx`;
}

// Agrega una hoja con la tabla de una plataforma
function agregarHoja(libro: ExcelJS.Workbook, resultado: ResultadoPlataforma) {
  const hoja = libro.addWorksheet(resultado.nombrePlataforma);

  hoja.columns = [
    { header: 'Nombre Plataforma', key: 'plataforma', width: 20 },
    { header: 'URL', key: 'url', width: 40 },
    { header: 'Tipo mascota', key: 'tipoMascota', width: 14 },
    { header: 'Tipo Producto', key: 'tipoProducto', width: 16 },
    { header: 'Nombre Producto', key: 'nombre', width: 50 },
    { header: 'Fabricante', key: 'fabricante', width: 30 },
    { header: 'Marca', key: 'marca', width: 20 },
    { header: 'Presentación', key: 'presentacion', width: 16 },
    { header: 'Precio', key: 'precio', width: 18 },
    { header: 'Más vendido', key: 'masVendido', width: 14 },
  ];

  // Todas las columnas son texto, menos Precio
  const columnasTexto = ['plataforma', 'url', 'tipoMascota', 'tipoProducto', 'nombre', 'fabricante', 'marca', 'presentacion', 'masVendido'];
  for (const clave of columnasTexto) {
    hoja.getColumn(clave).numFmt = '@';
  }
  // Moneda con dos decimales. Excel/Sheets en configuración regional de Colombia
  // lo muestran como "$ 125.250,58"
  hoja.getColumn('precio').numFmt = '"$" #,##0.00';

  for (const producto of resultado.productos) {
    hoja.addRow({
      plataforma: resultado.nombrePlataforma,
      url: resultado.urlPlataforma,
      tipoMascota: resultado.tipoMascota,
      tipoProducto: resultado.tipoProducto,
      nombre: producto.nombre,
      fabricante: producto.fabricante,
      marca: producto.marca,
      presentacion: producto.presentacion,
      precio: producto.precio,
      masVendido: producto.masVendido,
    });
  }
  hoja.getRow(1).font = { bold: true };
}

// Crea el Excel (una hoja por plataforma) y devuelve la ruta del archivo
export async function guardarExcel(resultados: ResultadoPlataforma[]): Promise<string> {
  const libro = new ExcelJS.Workbook();
  for (const resultado of resultados) {
    agregarHoja(libro, resultado);
  }
  const ruta = path.join(carpetaSalida, crearNombreArchivo());
  await libro.xlsx.writeFile(ruta);
  return ruta;
}
