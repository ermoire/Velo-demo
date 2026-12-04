// Genera src/rutas.ts a partir de scripts/.rutas-<lado>.json (que escribe convertir-dc.mjs desde canvas.json).
import fs from 'node:fs'
const todas = ['cliente', 'bpo'].flatMap((l) => JSON.parse(fs.readFileSync(`scripts/.rutas-${l}.json`, 'utf8')).rutas)
let out = `// Generado por scripts/generar-rutas.mjs a partir de canvas.json (título y orden de cada pantalla).
import { lazy, type ComponentType } from 'react'

export interface Pantalla {
  lado: 'cliente' | 'bpo'
  nombre: string
  slug: string
  titulo: string
  ruta: string
  Componente: ComponentType<any>
}

`
for (const l of ['cliente', 'bpo']) {
  out += `export const pantallas${l === 'cliente' ? 'Cliente' : 'Bpo'}: Pantalla[] = [\n`
  for (const r of todas.filter((r) => r.lado === l).sort((a, b) => a.orden - b.orden))
    out += `  { lado: '${l}', nombre: '${r.nombre}', slug: '${r.slug}', titulo: ${JSON.stringify(r.titulo)}, ruta: '/${l}/${r.slug}', Componente: lazy(() => import('./pantallas/${l}/${r.nombre}')) },\n`
  out += ']\n\n'
}
fs.writeFileSync('src/rutas.ts', out)
