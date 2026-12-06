// Firma de trabajo de los generadores scripts/generar-*.mjs.
//
//   node scripts/generar-x.mjs                    → Quillay Patrimonial (ORG-EJ-01): lee src/datos/quillay.json
//                                                   y escribe src/datos/extra/<nombre>.json (salida histórica)
//   node scripts/generar-x.mjs --firma ORG-EJ-02  → lee src/datos/extra/firmas/ORG-EJ-02.json
//                                                   y escribe src/datos/extra/firmas/ORG-EJ-02/<nombre>.json
import fs from 'node:fs'
import path from 'node:path'

export const QUILLAY = 'ORG-EJ-01'
export const FIRMAS = ['ORG-EJ-01', 'ORG-EJ-02', 'ORG-EJ-03', 'ORG-EJ-04']

export function firmaArg(argv = process.argv) {
  const i = argv.indexOf('--firma')
  const id = i > 0 ? argv[i + 1] : QUILLAY
  if (!FIRMAS.includes(id)) throw new Error(`Firma desconocida: ${id}. Usa una de ${FIRMAS.join(', ')}`)
  return id
}
export const FIRMA = firmaArg()

export const rutaDatos = (id = FIRMA) => (id === QUILLAY ? 'src/datos/quillay.json' : `src/datos/extra/firmas/${id}.json`)
export const rutaExtra = (nombre, id = FIRMA) => (id === QUILLAY ? `src/datos/extra/${nombre}.json` : `src/datos/extra/firmas/${id}/${nombre}.json`)
export const leerDatos = (id = FIRMA) => JSON.parse(fs.readFileSync(rutaDatos(id), 'utf8'))
export const leerExtra = (nombre, id = FIRMA) => JSON.parse(fs.readFileSync(rutaExtra(nombre, id), 'utf8'))
export function escribirExtra(nombre, contenido, id = FIRMA) {
  const ruta = rutaExtra(nombre, id)
  fs.mkdirSync(path.dirname(ruta), { recursive: true })
  // Los textos de los generadores nombran a Quillay; en otra firma se nombra a esa firma.
  if (id !== QUILLAY) {
    const nombre = leerDatos(id).firma.nombre
    contenido = contenido.replaceAll('Quillay Patrimonial', nombre).replaceAll('Quillay', nombre.split(' ')[0])
  }
  fs.writeFileSync(ruta, contenido)
  return ruta
}
