// Genera src/datos/extra/cubo-metricas.json: métricas que el cubo de renta fija ofrece en «Agregar métrica»
// (posiciones del total y duración ponderada por valor de cada fila). Determinista, sin azar.
// Lee src/datos/quillay.json (posiciones, valor al cierre de cada mes), src/datos/extra/linaje.json (duración de
// cada posición) y src/datos/extra/cubo.json (filas de cada cubo). Calcula una sola vez: las pantallas solo leen.
// Uso: node scripts/generar-cubo-metricas.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'

const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const L = JSON.parse(fs.readFileSync('src/datos/extra/linaje.json', 'utf8'))
const C = JSON.parse(fs.readFileSync('src/datos/extra/cubo.json', 'utf8'))
const D = (x) => new Decimal(x)
const fix = (x, dp) => D(x).toDecimalPlaces(dp, Decimal.ROUND_HALF_UP).toFixed(dp)

const instr = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const cartera = Object.fromEntries(Q.carteras.map((c) => [c.id, c]))
const rf = Q.posiciones.filter((p) => p.clase === 'renta_fija')
const valorEn = (p, corte) => p.porMes.find((m) => m.fecha === corte)?.valor ?? null

// Clave de fila de una posición según la dimensión puesta en filas.
const claveDe = {
  clase: (p) => instr[p.instrumentoId].tipo,
  cliente: (p) => cartera[p.carteraId].familiaId,
  cuenta: (p) => p.cuentaId,
  instrumento: (p) => p.instrumentoId,
}

/** Duración ponderada por valor (años, 1 decimal) de un grupo de posiciones a un corte. */
function duracion(ps, corte) {
  let peso = D(0)
  let suma = D(0)
  for (const p of ps) {
    const v = valorEn(p, corte)
    const dur = L.posiciones[p.id]?.duracion
    if (v === null || dur === null || dur === undefined || D(v).lte(0)) continue
    peso = peso.plus(v)
    suma = suma.plus(D(v).times(dur))
  }
  return peso.isZero() ? null : fix(suma.div(peso), 1)
}

const salida = { rotulo: 'Métricas agregables del cubo de renta fija', corte: C.corte, monedas: {} }
for (const cur of Object.keys(C.monedas)) {
  const ps = rf.filter((p) => p.monedaBase === cur)
  const porCorte = {}
  for (const corte of C.cortes) {
    const vivas = ps.filter((p) => {
      const v = valorEn(p, corte)
      return v !== null && D(v).gt(0)
    })
    const filas = {}
    for (const rd of Object.keys(claveDe)) {
      // Las filas son las mismas para cualquier dimensión en columnas: se toman del cubo con columnas por custodio.
      const cubo = C.monedas[cur].cubos[`${rd}|custodio`]
      const nombradas = new Set(cubo.filas.map((f) => f.k).filter((k) => k !== 'otros'))
      filas[rd] = cubo.filas.map((f) => {
        const grupo = vivas.filter((p) => {
          const k = claveDe[rd](p)
          return f.k === 'otros' ? !nombradas.has(k) : k === f.k
        })
        return duracion(grupo, corte)
      })
    }
    porCorte[corte] = { n: vivas.length, dur: duracion(vivas, corte), filas }
  }
  salida.monedas[cur] = porCorte
}

fs.writeFileSync('src/datos/extra/cubo-metricas.json', JSON.stringify(salida) + '\n')
for (const cur of Object.keys(salida.monedas))
  console.log(cur, JSON.stringify(salida.monedas[cur][C.corte]))
