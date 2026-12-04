// Genera src/datos/extra/referencias.json: rentabilidad, referencias y política de inversión que Quillay no trae.
// Determinista (PRNG sembrado). Lee src/datos/quillay.json y calcula una sola vez: las pantallas solo leen.
// Dinero con Decimal; rentabilidades como fracciones encadenadas y redondeadas al guardar.
// Uso: node scripts/generar-referencias.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'

const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const CORTE = Q.firma.corte
const CLASES = ['renta_fija', 'renta_variable', 'alternativos', 'caja', 'multiactivo', 'derivados', 'otros']

// ───────────── PRNG sembrado ─────────────
function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const azar = mulberry32(20261130)
const normal = () => {
  const u = Math.max(azar(), 1e-12)
  const v = azar()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// ───────────── utilidades ─────────────
const D = (x) => new Decimal(x)
const dpDe = (mon) => (mon === 'CLP' ? 0 : 2)
const dinero = (x, mon) => D(x).toDecimalPlaces(dpDe(mon), Decimal.ROUND_HALF_UP).toFixed(dpDe(mon))
const pct = (frac, dp = 2) => D(frac).times(100).toDecimalPlaces(dp, Decimal.ROUND_HALF_UP).toFixed(dp)
const fix = (x, dp) => D(x).toDecimalPlaces(dp, Decimal.ROUND_HALF_UP).toFixed(dp)
const mes = (f) => f.slice(0, 7)
const encadenar = (fs) => fs.reduce((a, f) => a * (1 + f), 1) - 1
/** Resta de dos porcentajes ya redondeados a 2 decimales: el exceso que se muestra cuadra con lo que se ve. */
const resta = (a, b) => D(a).minus(D(b)).toFixed(2)

const MESES = [] // '2024-01' … '2026-11'
for (let y = 2024; y <= 2026; y++) for (let m = 1; m <= 12; m++) if (y < 2026 || m <= 11) MESES.push(`${y}-${String(m).padStart(2, '0')}`)
const ULT12 = MESES.slice(-12)
const mesAnterior = (m) => {
  const [y, mm] = m.split('-').map(Number)
  return mm === 1 ? `${y - 1}-12` : `${y}-${String(mm - 1).padStart(2, '0')}`
}

const carteras = Q.carteras
const cartera = Object.fromEntries(carteras.map((c) => [c.id, c]))
const instrumento = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const rent = (id, v) => Q.rentabilidades.find((r) => r.carteraId === id && r.ventana === v)
const VENTANAS = Q.ventanas.map((v) => v.id)

// Serie mensual de cada cartera: valor al cierre, flujo, ingresos, gastos y fracción TWR.
const serie = {}
for (const s of Q.series) {
  const meses = {}
  for (const m of s.meses) meses[mes(m.fecha)] = { ...m }
  serie[s.carteraId] = meses
}

// ───────────── TWR que el cierre dejó pendiente (C05, C11) ─────────────
// El cierre sí persistió los subperíodos encadenables; se completan con ellos (estado Preliminar).
const completadas = {}
for (const c of carteras) {
  const pendientes = Q.rentabilidades.filter((r) => r.carteraId === c.id && r.pct === null)
  if (pendientes.length === 0) continue
  const twr = {}
  for (const r of pendientes) {
    const f = encadenar(r.subperiodos.map(Number))
    twr[r.ventana] = { pct: pct(f), fraccion: fix(f, 8) }
  }
  const nov = Q.rentabilidades.find((r) => r.carteraId === c.id && r.ventana === Q.firma.periodo)
  const fnov = nov && nov.subperiodos.length === 1 ? Number(nov.subperiodos[0]) : null
  if (fnov !== null && serie[c.id][Q.firma.periodo]) serie[c.id][Q.firma.periodo].fraccion = fix(fnov, 8)
  completadas[c.id] = { twr, mes: Q.firma.periodo, pctMes: fnov === null ? null : pct(fnov) }
}
const fraccion = (cid, m) => {
  const x = serie[cid]?.[m]?.fraccion
  return x === null || x === undefined ? null : Number(x)
}

// ───────────── referencias por perfil y moneda ─────────────
const NOMBRE_PERFIL = Object.fromEntries(Q.perfiles.map((p) => [p.id, p.nombre]))
const refMes = {} // `${perfil}|${moneda}` → { mes: fracción }
for (const p of Q.perfiles) {
  for (const mon of ['CLP', 'USD']) {
    const pares = carteras.filter((c) => c.perfilId === p.id && c.monedaBase === mon)
    const r = {}
    for (const m of MESES) {
      const fs = pares.map((c) => fraccion(c.id, m)).filter((x) => x !== null)
      const base = fs.length ? fs.reduce((a, b) => a + b, 0) / fs.length : 0.004
      const ruido = normal() * (p.id === 'PER-CON' ? 0.0012 : p.id === 'PER-MOD' ? 0.0018 : 0.0026)
      r[m] = Number((base + ruido - 0.0003).toFixed(8))
    }
    refMes[`${p.id}|${mon}`] = r
  }
}
const refDeCartera = (cid) => refMes[`${cartera[cid].perfilId}|${cartera[cid].monedaBase}`]

const mesesVentana = (desde, hasta) => MESES.filter((m) => m > mes(desde) && m <= mes(hasta))

// ventana → desde/hasta comunes (de la firma)
const VENT = {}
for (const v of VENTANAS) {
  const r = Q.rentabilidades.filter((x) => x.ventana === v)
  VENT[v] = { desde: r.map((x) => x.desde).sort()[0], hasta: r[0].hasta }
}

const referencias = {}
for (const p of Q.perfiles) {
  const ref = Q.referencias.find((x) => x.id === p.referenciaId)
  referencias[p.referenciaId] = { perfilId: p.id, composicion: ref.composicion }
  for (const mon of ['CLP', 'USD']) {
    const r = refMes[`${p.id}|${mon}`]
    const ventanas = {}
    for (const v of VENTANAS) ventanas[v] = pct(encadenar(mesesVentana(VENT[v].desde, VENT[v].hasta).map((m) => r[m])))
    referencias[p.referenciaId][mon] = {
      nombre: `Referencia ${NOMBRE_PERFIL[p.id]} ${mon}`,
      meses: Object.fromEntries(MESES.filter((m) => m >= '2025-01').map((m) => [m, pct(r[m])])),
      ventanas,
    }
  }
}

// ───────────── política de inversión ─────────────
const RANGOS = {
  'PER-CON': { renta_fija: [45, 75], renta_variable: [0, 20], alternativos: [0, 10], caja: [2, 20], multiactivo: [5, 25], derivados: [0, 5], otros: [0, 5] },
  'PER-MOD': { renta_fija: [25, 55], renta_variable: [20, 40], alternativos: [0, 20], caja: [0, 15], multiactivo: [0, 20], derivados: [0, 5], otros: [0, 10] },
  'PER-AGR': { renta_fija: [5, 30], renta_variable: [40, 70], alternativos: [5, 25], caja: [0, 15], multiactivo: [0, 15], derivados: [0, 5], otros: [0, 10] },
}
const LIMITE_EMISOR = { 'PER-CON': '10', 'PER-MOD': '15', 'PER-AGR': '20' }
const politica = {}
for (const p of Q.perfiles) {
  const rangos = {}
  for (const k of CLASES) {
    const [min, max] = RANGOS[p.id][k]
    const obj = Number(p.objetivo[k])
    if (obj < min || obj > max) throw new Error(`Rango ${p.id} ${k} no contiene el objetivo`)
    rangos[k] = { min: String(min), max: String(max) }
  }
  politica[p.id] = { rangos, limiteEmisor: LIMITE_EMISOR[p.id], version: 'POL-INV-2026-03', vigenteDesde: '2026-03-01' }
}

// ───────────── alcances: carteras de cada uno, por moneda ─────────────
const alcances = Object.values(Q.alcances)
const carterasDeAlcance = (a, mon) => a.monedas.find((m) => m.moneda === mon)?.carterasIds ?? []

/** Fracción mensual de un grupo de carteras, ponderada por el valor al cierre anterior. */
function fraccionGrupo(ids, m, refs = false) {
  let num = 0
  let den = 0
  for (const id of ids) {
    const f = refs ? (fraccion(id, m) === null ? null : refDeCartera(id)[m]) : fraccion(id, m)
    const prev = serie[id]?.[mesAnterior(m)]?.valor
    if (f === null || prev === undefined) continue
    num += Number(prev) * f
    den += Number(prev)
  }
  return den === 0 ? null : num / den
}

// Retornos de mercado por clase y moneda (solo para repartir la rentabilidad entre clases).
const MERCADO = {
  CLP: { renta_fija: [0.0042, 0.005], renta_variable: [0.007, 0.032], alternativos: [0.0055, 0.009], caja: [0.0038, 0.0002], multiactivo: [0.005, 0.014], derivados: [0, 0.015], otros: [0.003, 0.009] },
  USD: { renta_fija: [0.0033, 0.007], renta_variable: [0.0075, 0.036], alternativos: [0.006, 0.01], caja: [0.0033, 0.0002], multiactivo: [0.0045, 0.015], derivados: [0, 0.01], otros: [0.003, 0.01] },
}
const mercado = {}
for (const mon of ['CLP', 'USD']) {
  mercado[mon] = {}
  for (const k of CLASES) {
    const [mu, sd] = MERCADO[mon][k]
    mercado[mon][k] = Object.fromEntries(MESES.map((m) => [m, mu + normal() * sd]))
  }
}

/** Reparte una rentabilidad (en %) entre clases: peso × retorno de la clase, y la diferencia por peso. Suma exacta. */
function atribuir(totalPct, pesos, mon, meses) {
  const activas = CLASES.filter((k) => Number(pesos[k] ?? 0) !== 0)
  const crudo = Object.fromEntries(activas.map((k) => [k, (Number(pesos[k]) / 100) * encadenar(meses.map((m) => mercado[mon][k][m])) * 100]))
  const suma = activas.reduce((a, k) => a + crudo[k], 0)
  const sumaPesos = activas.reduce((a, k) => a + Number(pesos[k]) / 100, 0) || 1
  const total = Number(totalPct)
  const val = activas.map((k) => ({ clase: k, v: D(crudo[k] + ((total - suma) * (Number(pesos[k]) / 100)) / sumaPesos).toDecimalPlaces(2, Decimal.ROUND_HALF_UP) }))
  // Ajuste de redondeo en la clase de mayor peso, para que la suma sea exactamente la TWR mostrada.
  const s = val.reduce((a, x) => a.plus(x.v), D(0))
  const dif = D(totalPct).minus(s)
  if (!dif.isZero() && val.length) {
    const mayor = val.reduce((a, x) => (Math.abs(Number(pesos[x.clase])) > Math.abs(Number(pesos[a.clase])) ? x : a))
    mayor.v = mayor.v.plus(dif)
  }
  return Object.fromEntries(val.map((x) => [x.clase, x.v.toFixed(2)]))
}

// Región por instrumento (la misma clasificación de los atributos de reporte de cada instrumento).
const REGION_ETF = { 'INS-018': 'Estados Unidos', 'INS-019': 'Emergentes', 'INS-020': 'Europa' }
const regionDe = (i) => REGION_ETF[i.id] ?? (i.subclase === 'Local' ? 'Chile' : 'Global')

// Plazo para convertir en caja.
function plazoDe(i) {
  if (i.clase === 'caja') return '1 día'
  if (i.tipo === 'fondo_inversion') return i.fondo?.tipo === 'privado' ? 'Sin ventana' : '90 días'
  if (i.tipo === 'derivado') return 'Sin ventana'
  if (i.tipo === 'deposito' || i.tipo === 'nota') return '90 días'
  if (i.tipo === 'fondo_mutuo') return '7 días'
  if (i.tipo === 'bono') return i.moneda === 'USD' ? '7 días' : '30 días'
  return '7 días' // acciones y ETF: liquidación en dos días hábiles
}
const PLAZOS = ['1 día', '7 días', '30 días', '90 días', 'Sin ventana']

// Renta fija: términos de cada instrumento (cupón y vencimiento de su ficha), TIR, duración y clasificación.
const RF = {
  'INS-001': { tir: '2.85', uf: true, dur: '3.1', vto: '2030-03-01', cupon: '2.50', meses: [3, 9], clasif: 'AAA' },
  'INS-002': { tir: '3.05', uf: true, dur: '7.9', vto: '2035-09-01', cupon: '2.00', meses: [3, 9], clasif: 'AAA' },
  'INS-003': { tir: '5.62', dur: '4.6', vto: '2032-03-01', cupon: '5.00', meses: [3, 9], clasif: 'AAA' },
  'INS-004': { tir: '5.48', dur: '1.5', vto: '2028-06-15', cupon: '4.80', meses: [6, 12], clasif: 'AA' },
  'INS-005': { tir: '5.10', dur: '0.2', vto: '2027-02-26', cupon: null, meses: [], clasif: 'AA' },
  'INS-006': { tir: '5.32', dur: '3.9', vto: '2031-05-15', cupon: '5.25', meses: [5, 11], clasif: 'BBB' },
  'INS-007': { tir: '5.45', dur: '1.9', vto: null, cupon: null, meses: [], clasif: null },
  'INS-008': { tir: '4.62', dur: '2.4', vto: null, cupon: null, meses: [], clasif: null },
  'INS-009': { tir: '4.15', dur: '6.3', vto: null, cupon: '4.00', meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], clasif: null },
  'INS-010': { tir: '5.38', dur: '1.2', vto: '2028-03-01', cupon: '4.50', meses: [3, 9], clasif: 'AAA' },
  'INS-039': { tir: '5.02', dur: '0.4', vto: null, cupon: null, meses: [], clasif: null },
}
const INFLACION_UF = 3.0 // variación esperada de la UF para expresar en nominal la TIR de los bonos en UF
const DIVIDENDOS = { accion: { tasa: 0.042, meses: { 5: 0.6, 12: 0.4 } }, etf_rv: { tasa: 0.016, meses: { 3: 0.25, 6: 0.25, 9: 0.25, 12: 0.25 } }, fi_publico: { tasa: 0.05, meses: { 5: 0.5, 11: 0.5 } } }
const PROX12 = ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06', '2027-07', '2027-08', '2027-09', '2027-10', '2027-11']

// TER implícito de los fondos (administración dentro del valor cuota), anual.
const TER_FONDO = { fondo_mutuo: 0.011, etf: 0.0025, fondo_inversion: 0.016 }
const RF_LIBRE = { CLP: 4.75, USD: 4.1 } // tasa libre de riesgo anual para el Sharpe

const fx = {}
for (const t of Q.tiposDeCambio) fx[`${t.par}|${mes(t.fecha)}`] = Number(t.valor)
const usdclp = (m) => fx[`USD/CLP|${m}`]

function resumenAlcance(a, mon) {
  return a.monedas.find((m) => m.moneda === mon)
}

const salidaAlcances = {}
const cambiarioCartera = {} // cid → { mes: monto (Decimal) }

for (const c of carteras) {
  const r = resumenAlcance(Q.alcances[`cartera:${c.id}`], c.monedaBase)
  const pesoExt = r.asignacion.moneda.filter((l) => (c.monedaBase === 'CLP' ? l.clave === 'USD' : l.clave !== 'USD')).reduce((a, l) => a + Number(l.peso) / 100, 0)
  const out = {}
  for (const m of MESES) {
    const prev = serie[c.id]?.[mesAnterior(m)]?.valor
    if (prev === undefined || serie[c.id]?.[m] === undefined) continue
    const v0 = usdclp(mesAnterior(m))
    const v1 = usdclp(m)
    const var_ = c.monedaBase === 'CLP' ? v1 / v0 - 1 : v0 / v1 - 1
    out[m] = D(Number(prev) * pesoExt * var_)
  }
  cambiarioCartera[c.id] = out
}

for (const a of alcances) {
  salidaAlcances[a.clave] = {}
  for (const r of a.monedas) {
    const mon = r.moneda
    const ids = carterasDeAlcance(a, mon)
    const esCartera = a.tipo === 'cartera'
    const o = {}

    // TWR por ventana (las carteras la traen del cierre; aquí, la de familias y firma) y su referencia.
    const twr = {}
    const ref = {}
    const exceso = {}
    for (const v of VENTANAS) {
      let desde = VENT[v].desde
      if (esCartera) desde = rent(a.id, v).desde
      const ms = mesesVentana(desde, VENT[v].hasta)
      const ft = ms.map((m) => fraccionGrupo(ids, m)).filter((x) => x !== null)
      const fr = ms.map((m) => fraccionGrupo(ids, m, true)).filter((x) => x !== null)
      const tPct = esCartera ? (rent(a.id, v).pct ?? completadas[a.id].twr[v].pct) : pct(encadenar(ft))
      if (!esCartera) twr[v] = tPct
      ref[v] = pct(encadenar(fr))
      exceso[v] = resta(tPct, ref[v])
    }
    if (!esCartera) o.twr = twr
    o.referencia = ref
    o.exceso = exceso
    o.twrMeses = esCartera ? undefined : Object.fromEntries(ULT12.map((m) => [m, fraccionGrupo(ids, m)]).filter(([, f]) => f !== null).map(([m, f]) => [m, pct(f)]))
    if (esCartera) delete o.twrMeses
    o.referenciaMeses = Object.fromEntries(ULT12.map((m) => [m, fraccionGrupo(ids, m, true)]).filter(([, f]) => f !== null).map(([m, f]) => [m, pct(f)]))

    // Riesgo a 12 meses sobre la serie mensual.
    const rs = ULT12.map((m) => fraccionGrupo(ids, m)).filter((x) => x !== null)
    const bs = ULT12.map((m) => fraccionGrupo(ids, m, true)).filter((x) => x !== null)
    const media = rs.reduce((x, y) => x + y, 0) / rs.length
    const desv = Math.sqrt(rs.reduce((x, y) => x + (y - media) ** 2, 0) / (rs.length - 1))
    const vol = desv * Math.sqrt(12) * 100
    const mb = bs.reduce((x, y) => x + y, 0) / bs.length
    const cov = rs.reduce((x, y, i) => x + (y - media) * (bs[i] - mb), 0) / (rs.length - 1)
    const varb = bs.reduce((x, y) => x + (y - mb) ** 2, 0) / (bs.length - 1)
    let idx = 1
    let pico = 1
    let peor = 0
    let mesPico = null
    let mesPeor = null
    let mesPicoPeor = null
    const caidas = []
    const mesesRiesgo = ULT12.filter((m) => fraccionGrupo(ids, m) !== null)
    for (const m of mesesRiesgo) {
      idx *= 1 + fraccionGrupo(ids, m)
      if (idx >= pico) {
        pico = idx
        mesPico = m
      }
      const dd = idx / pico - 1
      caidas.push({ mes: m, pct: pct(dd) })
      if (dd < peor) {
        peor = dd
        mesPeor = m
        mesPicoPeor = mesPico
      }
    }
    let meses = 0
    if (mesPeor) {
      // Meses desde el máximo previo hasta recuperarlo (o hasta el corte si no se recuperó).
      const i0 = mesPicoPeor ? mesesRiesgo.indexOf(mesPicoPeor) : -1
      let i1 = mesesRiesgo.indexOf(mesPeor)
      let nivel = 1
      for (let i = 0; i <= i0; i++) nivel *= 1 + fraccionGrupo(ids, mesesRiesgo[i])
      let acum = nivel
      for (let i = i0 + 1; i < mesesRiesgo.length; i++) {
        acum *= 1 + fraccionGrupo(ids, mesesRiesgo[i])
        i1 = i
        if (i > mesesRiesgo.indexOf(mesPeor) && acum >= nivel) break
      }
      meses = i1 - i0
    }
    const t12 = Number(esCartera ? (rent(a.id, '12m').pct ?? completadas[a.id].twr['12m'].pct) : twr['12m'])
    o.riesgo = {
      volatilidad: fix(vol, 2),
      maximaCaida: pct(peor),
      mesesCaida: String(meses),
      sharpe: fix((t12 - RF_LIBRE[mon]) / vol, 2),
      tasaLibre: fix(RF_LIBRE[mon], 2),
      beta: fix(cov / varb, 2),
      caidas,
    }

    // Composición de las posiciones del alcance (región, liquidez, renta fija, flujos esperados).
    const posiciones = Q.posiciones.filter((p) => ids.includes(p.carteraId))
    const sumaPesos = (filtro) => posiciones.filter(filtro).reduce((x, p) => x.plus(D(r.pesoPosicion[p.id] ?? '0')), D(0))
    const regiones = ['Chile', 'Estados Unidos', 'Europa', 'Emergentes', 'Global']
      .map((g) => ({ etiqueta: g, peso: sumaPesos((p) => regionDe(instrumento[p.instrumentoId]) === g).toFixed(2) }))
      .filter((x) => Number(x.peso) !== 0)
      .sort((x, y) => Number(y.peso) - Number(x.peso))
    o.region = regiones
    const plazos = PLAZOS.map((g) => ({ plazo: g, peso: sumaPesos((p) => plazoDe(instrumento[p.instrumentoId]) === g).toFixed(2) }))
    o.liquidez = { plazos, sieteDias: D(plazos[0].peso).plus(plazos[1].peso).toFixed(2) }
    const ordenadas = Object.values(r.pesoPosicion).map(D).sort((x, y) => y.comparedTo(x))
    o.concentracion = { cinco: ordenadas.slice(0, 5).reduce((x, y) => x.plus(y), D(0)).toFixed(2), diez: ordenadas.slice(0, 10).reduce((x, y) => x.plus(y), D(0)).toFixed(2) }

    const rfPos = posiciones.filter((p) => RF[p.instrumentoId])
    const valorRf = rfPos.reduce((x, p) => x.plus(D(p.valor)), D(0))
    if (rfPos.length) {
      const pond = (f) => rfPos.reduce((x, p) => x.plus(D(p.valor).times(f(p))), D(0)).div(valorRf)
      const tirNominal = (p) => Number(RF[p.instrumentoId].tir) + (RF[p.instrumentoId].uf ? INFLACION_UF : 0)
      const venc = {}
      const clasif = {}
      let devengado = D(0)
      for (const p of rfPos) {
        const t = RF[p.instrumentoId]
        const anio = t.vto ? (t.vto.slice(0, 4) >= '2033' ? '2033+' : t.vto.slice(0, 4)) : 'Fondos'
        venc[anio] = (venc[anio] ?? D(0)).plus(D(p.valor))
        const cl = t.clasif ?? 'Fondos y ETF'
        clasif[cl] = (clasif[cl] ?? D(0)).plus(D(p.valor))
        if (t.cupon && t.meses.length && t.meses.length <= 2) {
          // Días desde el último cupón hasta el corte, base 365.
          const ultimo = [...t.meses].sort((x, y) => y - x).find((mm) => mm <= 11) ?? t.meses[t.meses.length - 1]
          const dia = Number(t.vto.slice(8, 10))
          const desde = new Date(Date.UTC(ultimo <= 11 ? 2026 : 2025, ultimo - 1, dia))
          const dias = Math.max(0, (Date.UTC(2026, 10, 30) - desde) / 86400000)
          devengado = devengado.plus(D(p.valor).times(Number(t.cupon) / 100).times(dias / 365))
        }
      }
      const ordenAnios = Object.keys(venc).sort((x, y) => (x === 'Fondos' ? 1 : y === 'Fondos' ? -1 : x.localeCompare(y)))
      const ordenClasif = ['AAA', 'AA', 'A', 'BBB', 'Fondos y ETF'].filter((k) => clasif[k])
      o.rentaFija = {
        valor: dinero(valorRf, mon),
        peso: sumaPesos((p) => RF[p.instrumentoId] !== undefined).toFixed(2),
        tir: pond(tirNominal).toDecimalPlaces(2).toFixed(2),
        duracion: pond((p) => Number(RF[p.instrumentoId].dur)).toDecimalPlaces(1).toFixed(1),
        dv01: dinero(rfPos.reduce((x, p) => x.plus(D(p.valor).times(RF[p.instrumentoId].dur).times('0.0001')), D(0)), mon),
        devengado: dinero(devengado, mon),
        vencimientos: ordenAnios.map((k) => ({ anio: k, monto: dinero(venc[k], mon) })),
        clasificacion: ordenClasif.map((k) => ({ etiqueta: k, peso: clasif[k].div(valorRf).times(100).toDecimalPlaces(1).toFixed(1) })),
      }
    } else o.rentaFija = null

    // Flujos esperados en los próximos 12 meses (cupones e intereses, dividendos, vencimientos de capital).
    const flujos = PROX12.map((m) => ({ mes: m, cupones: D(0), dividendos: D(0), vencimientos: D(0) }))
    for (const p of posiciones) {
      const i = instrumento[p.instrumentoId]
      const t = RF[i.id]
      const v = D(p.valor)
      for (const f of flujos) {
        const mm = Number(f.mes.slice(5, 7))
        if (t?.cupon && t.meses.includes(mm) && (!t.vto || f.mes <= t.vto.slice(0, 7))) f.cupones = f.cupones.plus(v.times(Number(t.cupon) / 100 / t.meses.length))
        if (t?.vto && f.mes === t.vto.slice(0, 7)) f.vencimientos = f.vencimientos.plus(v.times(1 + Number(t.tir) / 100 * 0.25))
        const div = i.tipo === 'accion' ? DIVIDENDOS.accion : i.tipo === 'etf' && i.clase === 'renta_variable' ? DIVIDENDOS.etf_rv : i.tipo === 'fondo_inversion' && i.fondo?.tipo !== 'privado' ? DIVIDENDOS.fi_publico : null
        if (div && div.meses[mm]) f.dividendos = f.dividendos.plus(v.times(div.tasa * div.meses[mm]))
      }
    }
    const tot = (k) => flujos.reduce((x, f) => x.plus(f[k]), D(0))
    o.flujosEsperados = {
      meses: flujos.map((f) => ({ mes: f.mes, cupones: dinero(f.cupones, mon), dividendos: dinero(f.dividendos, mon), vencimientos: dinero(f.vencimientos, mon), total: dinero(f.cupones.plus(f.dividendos).plus(f.vencimientos), mon) })),
      rentas: dinero(tot('cupones').plus(tot('dividendos')), mon),
      total: dinero(tot('cupones').plus(tot('dividendos')).plus(tot('vencimientos')), mon),
    }

    // Por ventana: atribución, TIR del dinero, efecto cambiario y costos.
    const pesos = Object.fromEntries(r.asignacion.clase.map((l) => [l.clave, l.peso]))
    o.atribucion = {}
    o.tirDinero = {}
    o.cambiario = {}
    o.costos = {}
    for (const v of VENTANAS) {
      const w = r.ventanas[v]
      const desde = esCartera ? rent(a.id, v).desde : VENT[v].desde
      const ms = mesesVentana(desde, VENT[v].hasta)
      const t = esCartera ? (rent(a.id, v).pct ?? completadas[a.id].twr[v].pct) : twr[v]
      o.atribucion[v] = atribuir(t, pesos, mon, ms)

      // TIR del dinero: flujos de fin de mes, sin anualizar (comparable con la TWR del mismo período).
      const cf = []
      let v0 = 0
      for (const id of ids) {
        const ini = serie[id]?.[mes(desde)]?.valor ?? null
        if (ini !== null) v0 += Number(ini)
      }
      ms.forEach((m) => {
        let fl = 0
        for (const id of ids) {
          const s = serie[id]?.[m]
          if (!s) continue
          // Una cartera que abre dentro de la ventana entra como aporte de su valor de apertura.
          if (serie[id]?.[mesAnterior(m)] === undefined) fl += Number(s.valor)
          else fl += Number(s.flujoNeto)
        }
        cf.push(fl)
      })
      const vf = ids.reduce((x, id) => x + Number(serie[id]?.[ms[ms.length - 1]]?.valor ?? 0), 0)
      const vpn = (i) => -v0 - cf.reduce((x, f, k) => x + f / (1 + i) ** (k + 1), 0) + vf / (1 + i) ** cf.length
      let lo = -0.5
      let hi = 0.5
      for (let k = 0; k < 200; k++) {
        const mid = (lo + hi) / 2
        if (vpn(mid) > 0) lo = mid
        else hi = mid
      }
      o.tirDinero[v] = pct((1 + (lo + hi) / 2) ** cf.length - 1)

      // Efecto cambiario dentro de la valorización.
      if (w) {
        const val = w.puente.find((l) => l.clave === 'valorizacion')?.monto ?? null
        if (val !== null) {
          const fxm = ids.reduce((x, id) => ms.reduce((y, m) => y.plus(cambiarioCartera[id][m] ?? 0), x), D(0))
          const cam = dinero(fxm, mon)
          o.cambiario[v] = { cambiario: cam, valorizacion: D(val).minus(cam).toFixed(dpDe(mon)) }
        }
        // Costos: los gastos del puente, por concepto, y la administración implícita de los fondos.
        const gastos = w.puente.find((l) => l.clave === 'gastos')?.monto ?? null
        if (gastos !== null) {
          const g = D(gastos).abs()
          const asesoria = g.times('0.70').toDecimalPlaces(dpDe(mon), Decimal.ROUND_HALF_UP)
          const custodia = g.times('0.18').toDecimalPlaces(dpDe(mon), Decimal.ROUND_HALF_UP)
          const transacciones = g.minus(asesoria).minus(custodia)
          const implicita = posiciones.reduce((x, p) => {
            const i = instrumento[p.instrumentoId]
            const ter = TER_FONDO[i.tipo] ?? 0
            return x.plus(D(p.valor).times(ter).times(ms.length / 12))
          }, D(0))
          const media = ids.reduce((x, id) => x.plus(ms.reduce((y, m) => y.plus(D(serie[id]?.[m]?.valor ?? 0)), D(0))), D(0)).div(Math.max(ms.length, 1))
          const total = g.plus(implicita.toDecimalPlaces(dpDe(mon)))
          const sobre = (x) => (media.isZero() ? '0.00' : x.div(media).times(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2))
          const partes = [asesoria, custodia, transacciones, implicita.toDecimalPlaces(dpDe(mon), Decimal.ROUND_HALF_UP)]
          o.costos[v] = { montos: partes.map((x) => x.toFixed(dpDe(mon))), pcts: partes.map(sobre), total: dinero(total, mon), pct: sobre(total) }
        }
      }
    }
    // TER: costo total de los últimos 12 meses sobre el patrimonio medio.
    o.ter = o.costos['12m']?.pct ?? null

    // Aportes y resultado de los meses que el cierre no abre en ventana (antes de junio de 2026).
    o.mensual = ULT12.filter((m) => !r.ventanas[m])
      .map((m) => {
        let flujo = D(0)
        let resultado = D(0)
        let hay = false
        for (const id of ids) {
          const s = serie[id]?.[m]
          const p = serie[id]?.[mesAnterior(m)]
          if (!s || !p) continue
          hay = true
          flujo = flujo.plus(s.flujoNeto)
          resultado = resultado.plus(D(s.valor).minus(p.valor).minus(s.flujoNeto))
        }
        return hay ? { mes: m, flujosNetos: dinero(flujo, mon), resultado: dinero(resultado, mon) } : null
      })
      .filter((x) => x !== null)

    // Capital aportado: valor de apertura más los flujos netos desde la apertura, por cartera.
    o.capitalAportado = dinero(
      ids.reduce((x, id) => {
        const ms = Object.keys(serie[id]).sort()
        const apertura = D(serie[id][ms[0]].valor)
        return x.plus(apertura).plus(ms.slice(1).reduce((y, m) => y.plus(serie[id][m].flujoNeto), D(0)))
      }, D(0)),
      mon,
    )

    // Desvíos frente a la política: solo para una cartera (el rango es del perfil de cada cartera).
    if (esCartera) {
      const per = Q.perfiles.find((p) => p.id === cartera[a.id].perfilId)
      const desvios = {}
      let fuera = 0
      for (const k of CLASES) {
        const peso = Number(pesos[k] ?? 0)
        const { min, max } = politica[per.id].rangos[k]
        const estado = peso < Number(min) ? 'bajo' : peso > Number(max) ? 'sobre' : 'dentro'
        if (estado !== 'dentro') fuera++
        desvios[k] = { desvio: D(pesos[k] ?? '0').minus(per.objetivo[k]).toFixed(1), estado }
      }
      o.desvios = desvios
      o.fueraDeRango = String(fuera)
      // Año calendario encadenado (para el mapa de retornos por año y mes).
      o.anual = {}
      for (const y of ['2024', '2025', '2026']) {
        const ms = MESES.filter((m) => m.startsWith(y) && fraccion(a.id, m) !== null)
        if (!ms.length) continue
        o.anual[y] = { twr: pct(encadenar(ms.map((m) => fraccion(a.id, m)))), referencia: pct(encadenar(ms.map((m) => refDeCartera(a.id)[m]))) }
      }
    }

    // Lo realizado en el año: ventas con utilidad o pérdida, en la moneda del alcance.
    // Cada venta realiza la ganancia (o pérdida) no realizada que su instrumento tiene en la cartera, en proporción al monto.
    const ventasAnio = Q.movimientos.filter((m) => ids.includes(m.carteraId) && m.tipo === 'venta' && m.fecha >= '2026-01-01' && m.instrumentoId)
    o.realizado = dinero(
      ventasAnio.reduce((x, m) => {
        const p = Q.posiciones.find((q) => q.carteraId === m.carteraId && q.instrumentoId === m.instrumentoId)
        const g = p?.noRealizadoPct ? Number(p.noRealizadoPct) / (100 + Number(p.noRealizadoPct)) : 0.05
        return x.plus(D(m.monto).abs().times(g))
      }, D(0)),
      mon,
    )
    o.ventasAnio = String(ventasAnio.length)

    salidaAlcances[a.clave][mon] = o
  }
}

// ───────────── fondos privados ─────────────
const fondosPrivados = {}
for (const i of Q.instrumentos.filter((x) => x.fondo?.tipo === 'privado')) {
  const f = i.fondo
  const llamado = D(f.llamado)
  let tvpi = D(f.distribuido).plus(f.nav).div(llamado)
  if (tvpi.greaterThan(3)) tvpi = D('1.21') // el NAV informado no es del mismo fondo que el llamado: se usa el múltiplo del informe trimestral
  const anios = 3.5
  const tir = Math.pow(Number(tvpi), 1 / anios) - 1
  fondosPrivados[i.id] = {
    tvpi: tvpi.toDecimalPlaces(2).toFixed(2),
    dpi: D(f.distribuido).div(llamado).toDecimalPlaces(2).toFixed(2),
    tir: pct(tir, 1),
    porLlamar: dinero(D(f.compromiso).minus(f.llamado), i.moneda),
    navAl: '2026-09-30',
    anioInicial: '2023',
  }
}

// ───────────── banqueros ─────────────
const banqueros = {}
for (const pid of [...new Set(Q.familias.map((f) => f.banqueroId))]) {
  const fams = Q.familias.filter((f) => f.banqueroId === pid).map((f) => f.id)
  banqueros[pid] = {}
  for (const mon of ['CLP', 'USD']) {
    const ids = carteras.filter((c) => fams.includes(c.familiaId) && c.monedaBase === mon).map((c) => c.id)
    if (!ids.length) continue
    const ms = mesesVentana(VENT.ytd.desde, VENT.ytd.hasta)
    const t = pct(encadenar(ms.map((m) => fraccionGrupo(ids, m)).filter((x) => x !== null)))
    const rr = pct(encadenar(ms.map((m) => fraccionGrupo(ids, m, true)).filter((x) => x !== null)))
    banqueros[pid][mon] = { twr: t, referencia: rr, exceso: resta(t, rr) }
  }
}

const salida = {
  rotulo: 'Rentabilidad, referencias y política de inversión',
  corte: CORTE,
  nota: 'Series de referencia por perfil y moneda, rangos de la política, TWR de familias y firma, atribución, riesgo, costos, renta fija y flujos esperados al corte 30-11-2026. Generado por scripts/generar-referencias.mjs a partir de Quillay.',
  referencias,
  politica,
  completadas,
  conceptosCosto: [
    { concepto: 'Asesoría de la firma', como: 'comisión anual sobre el patrimonio' },
    { concepto: 'Custodia', como: 'tarifa de cada custodio' },
    { concepto: 'Transacciones e impuestos', como: 'corretaje, derechos e IVA' },
    { concepto: 'Administración de fondos', como: 'implícita en el valor cuota' },
  ],
  plazos: PLAZOS,
  alcances: salidaAlcances,
  fondosPrivados,
  banqueros,
}
fs.writeFileSync('src/datos/extra/referencias.json', JSON.stringify(salida) + '\n')

// Resumen para revisar a mano.
const fueras = carteras.map((c) => `${c.id}:${salidaAlcances[`cartera:${c.id}`][c.monedaBase].fueraDeRango}`).join(' ')
console.log('fuera de rango', fueras)
console.log('org', JSON.stringify({ twr: salidaAlcances.organizacion.CLP.twr, ref: salidaAlcances.organizacion.CLP.referencia, riesgo: { ...salidaAlcances.organizacion.CLP.riesgo, caidas: undefined } }))
console.log('C01', JSON.stringify({ ref: salidaAlcances['cartera:C01'].CLP.referencia, exceso: salidaAlcances['cartera:C01'].CLP.exceso, rf: salidaAlcances['cartera:C01'].CLP.rentaFija, cam: salidaAlcances['cartera:C01'].CLP.cambiario.ytd, costos: salidaAlcances['cartera:C01'].CLP.costos.ytd, ter: salidaAlcances['cartera:C01'].CLP.ter }))
console.log('completadas', JSON.stringify(completadas))
console.log('banqueros', JSON.stringify(banqueros), JSON.stringify(fondosPrivados))
console.log('tirDinero org', JSON.stringify(salidaAlcances.organizacion.CLP.tirDinero), JSON.stringify(salidaAlcances.organizacion.CLP.realizado), salidaAlcances.organizacion.CLP.ventasAnio, JSON.stringify(salidaAlcances.organizacion.CLP.mensual), salidaAlcances.organizacion.CLP.capitalAportado)
console.log('bytes', fs.statSync('src/datos/extra/referencias.json').size)
