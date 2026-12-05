// Genera src/datos/extra/qa.json: resultados de los controles de QA que necesitan una cuenta y que la pantalla
// /bpo/qa no debe hacer (brecha con la referencia, salto de valor sin movimiento, retorno extremo, TWR vs. MWR,
// rollforward de posiciones y concentración por emisor). Lee Quillay y los datos sintéticos ya generados
// (referencias.json y linaje.json); no inventa cifras: solo las compara contra umbrales fijos de la política de QA.
// Determinista: sin azar. Todo número se calcula con decimal.js y se guarda como string.
// Uso: node scripts/generar-qa.mjs (después de generar-referencias y generar-linaje)
import fs from 'node:fs'
import Decimal from 'decimal.js'

const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const REF = JSON.parse(fs.readFileSync('src/datos/extra/referencias.json', 'utf8'))
const LIN = JSON.parse(fs.readFileSync('src/datos/extra/linaje.json', 'utf8'))
const CORTE = Q.firma.corte
const PERIODO = Q.firma.periodo
const D = (x) => new Decimal(x)
const fix = (d, n = 2) => D(d).toFixed(n)

// ───────── umbrales de la política de QA (mensuales: el cierre es mensual) ─────────
const UMBRALES = {
  R01: { 'PER-CON': '1.0', 'PER-MOD': '2.0', 'PER-AGR': '3.0' },
  R02: '1.5',
  R03: '2.5',
  R04: '0.8',
}

// ───────── rentabilidades: una fila por cartera ─────────
const rentabilidades = Q.carteras.map((c) => {
  const r = Q.rentabilidades.find((x) => x.carteraId === c.id && x.ventana === PERIODO)
  const twr = r?.pct ?? REF.completadas[c.id]?.pctMes ?? null
  const a = REF.alcances[`cartera:${c.id}`]?.[c.monedaBase]
  const ref = a?.referencia?.[PERIODO] ?? null
  const mwr = a?.tirDinero?.[PERIODO] ?? null
  const meses = Q.series.find((s) => s.carteraId === c.id)?.meses ?? []
  const fin = meses.find((m) => m.fecha === CORTE)
  const ini = meses[meses.indexOf(fin) - 1]
  const hist = meses.filter((m) => m.fecha < CORTE && m.pct !== null).map((m) => D(m.pct))
  const out = {
    carteraId: c.id,
    perfilId: c.perfilId,
    moneda: c.monedaBase,
    twr,
    referencia: ref,
    mwr,
    flujo: fin?.flujoNeto ?? '0',
    meses: hist.length,
  }
  if (twr === null)
    return {
      ...out,
      brecha: null,
      difMwr: null,
      implicita: null,
      difImplicita: null,
      media: null,
      desvio: null,
      z: null,
      fuera: [],
    }
  const brecha = ref === null ? null : D(twr).minus(ref)
  const difMwr = mwr === null ? null : D(mwr).minus(twr)
  const implicita =
    fin && ini ? D(fin.valor).minus(ini.valor).minus(fin.flujoNeto).div(ini.valor).times(100) : null
  const difImplicita = implicita === null ? null : implicita.minus(twr)
  let media = null
  let desvio = null
  let z = null
  if (hist.length >= 3) {
    media = hist.reduce((s, x) => s.plus(x), D(0)).div(hist.length)
    desvio = hist
      .reduce((s, x) => s.plus(x.minus(media).pow(2)), D(0))
      .div(hist.length - 1)
      .sqrt()
    z = desvio.isZero() ? null : D(twr).minus(media).div(desvio)
  }
  const fuera = []
  if (brecha !== null && brecha.abs().gt(UMBRALES.R01[c.perfilId])) fuera.push('QA-R01')
  if (difImplicita !== null && difImplicita.abs().gt(UMBRALES.R02)) fuera.push('QA-R02')
  if (z !== null && z.abs().gt(UMBRALES.R03)) fuera.push('QA-R03')
  if (difMwr !== null && difMwr.abs().gt(UMBRALES.R04)) fuera.push('QA-R04')
  return {
    ...out,
    brecha: brecha && fix(brecha),
    difMwr: difMwr && fix(difMwr),
    implicita: implicita && fix(implicita),
    difImplicita: difImplicita && fix(difImplicita),
    media: media && fix(media),
    desvio: desvio && fix(desvio),
    z: z && fix(z, 1),
    fuera,
  }
})

// ───────── rollforward: inicial (cierre anterior) + movimientos del período = final ─────────
const ins = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const anterior = Q.firma.cierres[1]
const enPeriodo = (m) => m.fecha > anterior && m.fecha <= CORTE
const rollforward = []
for (const p of Q.posiciones) {
  const i = ins[p.instrumentoId]
  const prev = p.porMes.find((m) => m.fecha === anterior)
  const inicial = D(prev?.cantidad ?? '0')
  let movs
  if (i.tipo === 'caja') {
    // Caja: todo movimiento de la cartera en la moneda de la caja mueve el saldo.
    movs = Q.movimientos.filter(
      (m) => m.carteraId === p.carteraId && m.moneda === i.moneda && enPeriodo(m),
    )
    movs = movs.reduce((s, m) => s.plus(m.monto), D(0))
  } else {
    movs = Q.movimientos
      .filter(
        (m) =>
          m.carteraId === p.carteraId &&
          m.instrumentoId === p.instrumentoId &&
          m.cantidad !== null &&
          enPeriodo(m),
      )
      .reduce(
        (s, m) => (m.tipo === 'venta' ? s.minus(D(m.cantidad).abs()) : s.plus(m.cantidad)),
        D(0),
      )
  }
  const dif = D(p.cantidad).minus(inicial).minus(movs)
  if (!dif.isZero())
    rollforward.push({
      posicionId: p.id,
      inicial: inicial.toString(),
      movimientos: movs.toString(),
      final: p.cantidad,
      diferencia: dif.toString(),
    })
}

// ───────── concentración por emisor (pesos del linaje, límite de la política del perfil) ─────────
const pares = new Map()
for (const p of Q.posiciones) {
  const e = LIN.posiciones[p.id]?.emisor
  if (!e) continue
  const k = `${p.carteraId}|${e.nombre}`
  if (!pares.has(k))
    pares.set(k, { carteraId: p.carteraId, emisor: e.nombre, peso: e.peso, posicionIds: [] })
  pares.get(k).posicionIds.push(p.id)
}
const carteraDe = Object.fromEntries(Q.carteras.map((c) => [c.id, c]))
const concentracion = [...pares.values()]
  .map((x) => {
    const limite = REF.politica[carteraDe[x.carteraId].perfilId].limiteEmisor
    return { ...x, limite, exceso: fix(D(x.peso).minus(limite)) }
  })
  .filter((x) => D(x.exceso).gt(0))
  .sort((a, b) => D(b.exceso).cmp(a.exceso))

const out = {
  rotulo: 'Controles de QA',
  corte: CORTE,
  periodo: PERIODO,
  nota: 'Resultados de los controles de QA de rentabilidades y posiciones al corte. Generado por scripts/generar-qa.mjs a partir de Quillay, referencias.json y linaje.json.',
  umbrales: UMBRALES,
  rentabilidades,
  rollforward: { revisados: Q.posiciones.length, anterior, excepciones: rollforward },
  concentracion: { revisados: pares.size, excepciones: concentracion },
}
fs.writeFileSync('src/datos/extra/qa.json', JSON.stringify(out, null, 1) + '\n')
console.log(
  `qa.json: ${rentabilidades.length} carteras · fuera ${rentabilidades.filter((r) => r.fuera.length).length} · rollforward ${rollforward.length} · concentración ${concentracion.length} de ${pares.size}`,
)
