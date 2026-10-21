import * as fs from 'fs';
import * as path from 'path';

// Lee el archivo .env (líneas CLAVE="valor") y devuelve un objeto
export function leerEnv(): Record<string, string> {
  const valores: Record<string, string> = {};
  const archivo = path.join(process.cwd(), '.env');
  if (!fs.existsSync(archivo)) {
    return valores;
  }
  for (const linea of fs.readFileSync(archivo, 'utf8').split(/\r?\n/)) {
    const coincidencia = linea.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (coincidencia) {
      valores[coincidencia[1]] = coincidencia[2];
    }
  }
  return valores;
}
