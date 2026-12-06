// Regenera todos los datos derivados, en orden, para las 4 firmas que atiende el BPO.
//
//   node scripts/generar-todo.mjs                 todas las firmas
//   node scripts/generar-todo.mjs --firma ORG-EJ-03   una sola (más las firmas y la estructura, que son comunes)
//
// Quillay (ORG-EJ-01) conserva src/datos/quillay.json y sus JSON hechos a mano; para ella solo corren los
// generadores, y su salida es idéntica byte a byte a la versionada (verificable con `git diff --stat`).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { FIRMAS, QUILLAY } from './lib/firma.mjs'

const i = process.argv.indexOf('--firma')
const firmas = i > 0 ? [process.argv[i + 1]] : FIRMAS

/** Orden: cada generador lee lo que escribieron los anteriores. */
const PASOS = [
  'referencias', // quillay → referencias
  'precios-extra', // quillay → precios-extra
  'activos-mercado', // + precios-extra
  'operacion', // + ventanas
  'linaje', // + referencias, precios-extra
  'posiciones',
  'ingesta', // + precios-extra, ventanas
  'qa', // + referencias, linaje
  'equivalencias', // + operacion, activos-altas
  'operacion-cliente', // + cierresla
  'riesgos-tendencias',
  'cubo-metricas', // + linaje, cubo
  'cuboops', // + linaje, cubo, cuboops
  'insights', // + referencias, insights
]
const correr = (script, args = []) => {
  if (!fs.existsSync(`scripts/${script}.mjs`)) return console.log(`· ${script}: no existe, se omite`)
  execFileSync('node', [`scripts/${script}.mjs`, ...args], { stdio: ['ignore', 'ignore', 'inherit'] })
  console.log(`✓ ${script} ${args.join(' ')}`)
}

correr('generar-firmas')
for (const f of firmas) {
  const args = f === QUILLAY ? [] : ['--firma', f]
  if (f !== QUILLAY) correr('generar-manuales', args)
  for (const p of PASOS) correr(`generar-${p}`, args)
}
correr('generar-estructura')
correr('generar-cubo-bpo') // las 4 firmas juntas (lee cubo de Quillay y linaje de cada firma)
correr('generar-jornada-ingesta') // las 4 firmas a la vez: lee entregas, ingesta y equivalencias de cada una
