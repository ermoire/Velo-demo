// Completa src/datos/extra/cuboops.json con las métricas que el cubo de operación agrega a pedido:
// «Posiciones» (total de líneas) y «Duración, años» (promedio de la duración de cada posición, ponderado por su
// valor al corte). Lee src/datos/quillay.json (posiciones, cuentas, instrumentos), src/datos/extra/linaje.json
// (duración por posición) y src/datos/extra/cubo.json (filas del cubo y valor de cada posición por corte).
// Determinista y con Decimal: la pantalla solo lee. Uso: node scripts/generar-cuboops.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra, rutaExtra } from './lib/firma.mjs'

const leer = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const Q = leerDatos()
const L = leerExtra('linaje')
const C = leerExtra('cubo')
const SALIDA = rutaExtra('cuboops')
const previo = fs.existsSync(SALIDA) ? leer(SALIDA) : {}

const cuenta = Object.fromEntries(Q.cuentas.map((c) => [c.id, c]))
const instrumento = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const posicion = Object.fromEntries(Q.posiciones.map((p) => [p.id, p]))

// Clave de cada posición en cada dimensión de filas (la misma que usa cubo.json en sus filas).
const claveDe = {
  clase: (p) => instrumento[p.instrumentoId].tipo,
  cliente: (p) => cuenta[p.cuentaId].familiaId,
  cuenta: (p) => p.cuentaId,
  instrumento: (p) => p.instrumentoId,
}

/** Promedio ponderado por valor, redondeado a 1 decimal; null si no hay valor. */
function durPonderada(ids, corte, cur) {
  let num = new Decimal(0)
  let den = new Decimal(0)
  for (const id of ids) {
    const dur = L.posiciones[id]?.duracion
    const v = C.posiciones[cur][id]?.v?.[corte]
    if (dur == null || v == null) throw new Error(`Falta duración o valor de ${id} al ${corte}`)
    num = num.plus(new Decimal(dur).times(v))
    den = den.plus(v)
  }
  return den.isZero() ? null : num.div(den).toDecimalPlaces(1, Decimal.ROUND_HALF_UP).toFixed(1)
}

const metricas = {}
for (const cur of Object.keys(C.monedas)) {
  const ids = Object.keys(C.posiciones[cur])
  metricas[cur] = {}
  for (const rd of Object.keys(claveDe)) {
    // Las filas no dependen de la dimensión de columnas: se toman del cubo «rd|custodio».
    const filas = C.monedas[cur].cubos[`${rd}|custodio`].filas
    const propias = new Set(filas.filter((f) => f.k !== 'otros').map((f) => f.k))
    const miembros = (k) =>
      ids.filter((id) => {
        const kk = claveDe[rd](posicion[id])
        return k === 'otros' ? !propias.has(kk) : kk === k
      })
    const porCorte = {}
    for (const corte of C.cortes) {
      const T = C.monedas[cur].cubos[`${rd}|custodio`].porCorte[corte]
      const dur = Object.fromEntries(
        filas.map((f) => [f.k, durPonderada(miembros(f.k), corte, cur)]),
      )
      const n = filas.map((f) => miembros(f.k).length)
      n.forEach((x, i) => {
        if (x !== T.filas[i].n)
          throw new Error(`Posiciones distintas en ${cur} ${rd} ${filas[i].k}`)
      })
      porCorte[corte] = {
        dur,
        durTotal: durPonderada(ids, corte, cur),
        nTotal: n.reduce((a, x) => a + x, 0),
      }
    }
    metricas[cur][rd] = porCorte
  }
}

const salida = {
  rotulo: previo.rotulo ?? 'Referencia interna de la pantalla',
  usaCubo: previo.usaCubo ?? 'cubo.json',
  fuente: previo.fuente,
  metricas: {
    nota: 'Generado por scripts/generar-cuboops.mjs: duración ponderada por valor (linaje.json × cubo.json) y total de posiciones, por moneda, dimensión de filas y corte.',
    ...metricas,
  },
}
fs.writeFileSync(SALIDA, JSON.stringify(salida, null, 2) + '\n')
console.log('cuboops.json listo')
