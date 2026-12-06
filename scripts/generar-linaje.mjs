// Genera src/datos/extra/linaje.json: lo que la auditoría de una cartera necesita y Quillay no trae.
//   node scripts/generar-linaje.mjs
// · Linaje de cada posición: artefacto del archivo del custodio (ART-…), número de fila e id de la fila (SR-…),
//   reglas de conversión y versiones de los procesos (lectura, mapeo, valorización, conciliación) y los horarios en
//   que cada paso dejó la cifra lista.
// · Rentabilidad y contribución por posición en cada ventana: peso promedio × rentabilidad = contribución; las
//   contribuciones de una clase suman su atribución (referencias.json) y las de la cartera suman su TWR del período.
//   La rentabilidad se abre en efecto precio (series de precio de Quillay), ingresos y moneda (tipos de cambio de Quillay).
// · Datos de la posición que la tabla muestra: TIR, DV01, devengado, próximo evento, lotes, porción en garantía y peso
//   del emisor dentro de la cartera.
// Determinista: sin aleatoriedad no sembrada (un generador por clave). Importes con decimal.js y guardados listos:
// las pantallas no calculan. Lee quillay.json, referencias.json y precios-extra.json sin modificarlos.
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra } from './lib/firma.mjs'

const Q = leerDatos()
const REF = leerExtra('referencias')
const PX = leerExtra('precios-extra')
const CORTE = Q.firma.corte

// ───────────────────────── utilidades ─────────────────────────
function semilla(txt) {
  let h = 2166136261
  for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
function prng(txt) {
  let a = semilla(txt)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1))
const D = (x) => new Decimal(x)
const dpBase = (m) => (m === 'CLP' ? 0 : 2)
const fix = (x, dp) => {
  const s = D(x).toDecimalPlaces(dp, Decimal.ROUND_HALF_UP).toFixed(dp)
  return /^-0(\.0+)?$/.test(s) ? s.slice(1) : s
}
const pad = (n, k) => String(n).padStart(k, '0')
/** ISO con zona de Santiago (-03:00 en diciembre) sumando minutos a otro ISO. */
function masMinutos(iso, min) {
  const t = new Date(new Date(iso).getTime() + min * 60000 - 3 * 3600000)
  return `${t.toISOString().slice(0, 16)}:00-03:00`
}
const decsDe = (s) => (s.split('.')[1] ?? '').length

const instr = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const cartera = Object.fromEntries(Q.carteras.map((c) => [c.id, c]))
const cuenta = Object.fromEntries(Q.cuentas.map((c) => [c.id, c]))
const fichaDe = (id) => PX.instrumentos[id]?.activo
const VENTANAS = Q.ventanas.map((v) => v.id)
const rentaDe = (cid, v) => Q.rentabilidades.find((r) => r.carteraId === cid && r.ventana === v)
const twr = (cid, v) => rentaDe(cid, v)?.pct ?? REF.completadas[cid]?.twr[v]?.pct
const fxEn = (par, fecha) => Q.tiposDeCambio.find((t) => t.par === par && t.fecha === fecha)?.valor
const precioEn = (id, fecha) => Q.seriesPrecio[id]?.find((p) => p.fecha === fecha)?.valor
const valorCarteraEn = (cid, fecha) =>
  Q.series.find((s) => s.carteraId === cid)?.meses.find((m) => m.fecha === fecha)?.valor
const meses = (desde, hasta) =>
  (Number(hasta.slice(0, 4)) - Number(desde.slice(0, 4))) * 12 +
  Number(hasta.slice(5, 7)) -
  Number(desde.slice(5, 7))

// ───────────────────────── procesos y reglas ─────────────────────────
const CUSTODIOS = {
  'CUS-AND': {
    corto: 'AND',
    via: 'SFTP',
    lector: 'lector-andes@2.3',
    regla: 'v4',
    vigente: '2026-08-27',
  },
  'CUS-PUE': {
    corto: 'PUE',
    via: 'API',
    lector: 'lector-puerto@1.8',
    regla: 'v3',
    vigente: '2026-05-12',
  },
  'CUS-ATL': {
    corto: 'ATL',
    via: 'correo seguro',
    lector: 'lector-atlas@3.1',
    regla: 'v5',
    vigente: '2026-10-06',
  },
}
const CUSTODIOS_OTRAS_FIRMAS = {
  'CUS-MAU': { corto: 'MAU', via: 'SFTP', lector: 'lector-maule@1.4', regla: 'v2', vigente: '2026-06-15' },
  'CUS-BRI': { corto: 'BRI', via: 'API', lector: 'lector-brisa@2.0', regla: 'v3', vigente: '2026-09-01' },
}
const PROCESOS = {
  ingesta: 'ingesta@v2',
  mapeo: 'mapeo@v4',
  precios: 'control-precios@v3',
  valorizacion: 'valorizacion@v3',
  conciliacion: 'conciliacion@v2',
}
const reglas = Object.fromEntries(
  Object.entries({ ...CUSTODIOS, ...CUSTODIOS_OTRAS_FIRMAS })
    .filter(([id]) => Q.custodios.some((x) => x.id === id))
    .map(([id, c]) => [
    id,
    {
      id: `MAP-${c.corto}-POS@${c.regla}`,
      version: c.regla,
      vigenteDesde: c.vigente,
      aprobadaPor: 'P-02',
      via: c.via,
      lector: c.lector,
    },
  ]),
)

// Artefacto de cada archivo recibido (entregas de Quillay).
const archivos = {}
for (const e of Q.entregas) {
  if (!e.archivo) continue
  const n = 40000 + (semilla(`${e.id}|${e.archivo.sha256}`) % 9000)
  archivos[e.id] = { artefacto: `ART-${n}` }
}

// ───────────────────────── renta fija e ingresos ─────────────────────────
// Los mismos términos que usa generar-referencias.mjs para la renta fija del alcance (TIR y duración por instrumento).
const RF = {
  'INS-001': { tir: '2.85', dur: '3.1' },
  'INS-002': { tir: '3.05', dur: '7.9' },
  'INS-003': { tir: '5.62', dur: '4.6' },
  'INS-004': { tir: '5.48', dur: '1.5' },
  'INS-005': { tir: '5.10', dur: '0.2' },
  'INS-006': { tir: '5.32', dur: '3.9' },
  'INS-007': { tir: '5.45', dur: '1.9' },
  'INS-008': { tir: '4.62', dur: '2.4' },
  'INS-009': { tir: '4.15', dur: '6.3' },
  'INS-010': { tir: '5.38', dur: '1.2' },
  'INS-039': { tir: '5.02', dur: '0.4' },
  'INS-041': { tir: '5.41', dur: '2.6' },
  'INS-043': { tir: '4.21', dur: '6.1' },
}
const TASA_CAJA = { CLP: 4.75, USD: 4.1 }
/** Ingreso anual en % del valor: cupones, dividendos, distribuciones o intereses. Los fondos mutuos capitalizan. */
function ingresoAnual(i) {
  if (i.tipo === 'caja') return TASA_CAJA[i.moneda === 'USD' ? 'USD' : 'CLP']
  if (i.tipo === 'bono' || i.tipo === 'deposito')
    return Number(fichaDe(i.id)?.terminos?.cupon ?? RF[i.id]?.tir ?? 0)
  if (i.id === 'INS-009') return 4.0
  if (i.tipo === 'accion') return 4.2
  if (i.tipo === 'etf' && i.clase === 'renta_variable') return 1.6
  if (i.tipo === 'fondo_inversion' && i.fondo?.tipo !== 'privado') return 5.0
  return 0
}
const MES_DIVIDENDO = { accion: [5, 12], etf: [3, 6, 9, 12], fondo_inversion: [5, 11] }

/** Próximo evento del instrumento después del corte. */
function proximoEvento(i) {
  const t = fichaDe(i.id)?.terminos
  if (i.tipo === 'deposito' || i.tipo === 'derivado')
    return t?.vencimiento ? { tipo: 'vencimiento', fecha: t.vencimiento } : null
  if (i.tipo === 'bono' && t?.vencimiento) {
    const paso = t.periodicidad === 'anual' ? 12 : 6
    let [y, m] = [Number(t.vencimiento.slice(0, 4)), Number(t.vencimiento.slice(5, 7))]
    const dia = t.vencimiento.slice(8, 10)
    let f = t.vencimiento
    while (true) {
      m -= paso
      while (m <= 0) {
        m += 12
        y -= 1
      }
      const g = `${y}-${pad(m, 2)}-${dia}`
      if (g <= CORTE) break
      f = g
    }
    return { tipo: f === t.vencimiento ? 'vencimiento' : 'cupon', fecha: f }
  }
  if (i.tipo === 'nota' && t?.vencimiento) return { tipo: 'vencimiento', fecha: t.vencimiento }
  if (i.fondo?.tipo === 'privado') return { tipo: 'llamado', fecha: '2026-12-15' }
  const ms =
    i.tipo === 'accion'
      ? MES_DIVIDENDO.accion
      : i.tipo === 'etf' && i.clase !== 'otros'
        ? MES_DIVIDENDO.etf
        : i.tipo === 'fondo_inversion'
          ? MES_DIVIDENDO.fondo_inversion
          : null
  if (!ms) return null
  const m = ms.find((x) => x === 12) ?? ms[0]
  return {
    tipo: i.tipo === 'accion' ? 'dividendo' : 'distribucion',
    fecha: m === 12 ? '2026-12-18' : `2027-${pad(ms[0], 2)}-15`,
  }
}

// Emisores sujetos al límite por emisor: exposición directa (no fondos administrados ni la Tesorería).
const conLimite = (i) =>
  i.emisor !== null &&
  i.emisor !== 'Tesorería' &&
  ['bono', 'deposito', 'accion', 'nota', 'derivado'].includes(i.tipo)

// ───────────────────────── posiciones ─────────────────────────
const posiciones = {}
const carterasOut = {}

for (const c of Q.carteras) {
  const ps = Q.posiciones.filter((p) => p.carteraId === c.id)
  const mon = c.monedaBase
  const ref = REF.alcances[`cartera:${c.id}`][mon]

  // Peso de cada emisor con límite dentro de la cartera.
  const pesoEmisor = {}
  for (const p of ps) {
    const i = instr[p.instrumentoId]
    if (conLimite(i)) pesoEmisor[i.emisor] = (pesoEmisor[i.emisor] ?? D(0)).plus(p.peso)
  }

  // Filas: cada cuenta numera sus posiciones dentro del archivo de saldos (las filas restantes son caja y totales).
  const filaDe = {}
  for (const ctaId of c.cuentaIds) {
    const ent = Q.entregas.find(
      (e) => e.cuentaId === ctaId && e.tipoArchivo === 'saldos' && e.archivo,
    )
    const deCta = ps.filter((p) => p.cuentaId === ctaId)
    const libres = Array.from({ length: ent.archivo.filas }, (_, k) => k + 1)
    const r = prng(`filas|${ctaId}`)
    for (let k = libres.length - 1; k > 0; k--) {
      const j = Math.floor(r() * (k + 1))
      ;[libres[k], libres[j]] = [libres[j], libres[k]]
    }
    const elegidas = libres.slice(0, deCta.length).sort((a, b) => a - b)
    deCta.forEach(
      (p, k) =>
        (filaDe[p.id] = { fila: elegidas[k], entregaId: ent.id, recibidoEn: ent.recibidoEn }),
    )
  }

  for (const p of ps) {
    const i = instr[p.instrumentoId]
    const r = prng(`pos|${p.id}`)
    const f = filaDe[p.id]
    const art = archivos[f.entregaId].artefacto
    const leida = masMinutos(f.recibidoEn, entre(r, 4, 14))
    const clasificada = masMinutos(leida, entre(r, 2, 6))
    const precioOk = masMinutos(clasificada, entre(r, 8, 25))
    const valorizada = masMinutos(precioOk, entre(r, 3, 9))
    const conciliada = masMinutos(valorizada, entre(r, 6, 18))
    const rf = RF[p.instrumentoId]
    const dur =
      rf?.dur ?? (i.clase === 'renta_fija' ? fichaDe(i.id)?.terminos?.duracion : null) ?? null
    const lotes =
      i.tipo === 'caja'
        ? null
        : { n: entre(r, 1, 4), desde: `${entre(r, 2024, 2026)}-${pad(entre(r, 1, 12), 2)}` }
    if (lotes && lotes.desde > '2026-10') lotes.desde = '2026-03'
    if (lotes && lotes.desde < c.apertura.slice(0, 7)) lotes.desde = c.apertura.slice(0, 7)
    const garantia =
      i.tipo !== 'caja' && i.tipo !== 'derivado' && p.categoriaPrecio === 'OK' && r() < 1 / 14
        ? '40'
        : null
    const nemo = i.nemotecnico ?? fichaDe(i.id)?.nemotecnico ?? i.isin ?? p.instrumentoId
    const tirTxt = rf?.tir ?? null
    posiciones[p.id] = {
      fila: f.fila,
      entregaId: f.entregaId,
      filaId: `SR-${art.slice(4)}-${pad(f.fila, 4)}`,
      nemotecnico: nemo,
      hecho: `FACT-${c.codigo.slice(4)}-${nemo
        .replace(/[^A-Z0-9]/gi, '')
        .slice(0, 10)
        .toUpperCase()}-${CORTE.slice(2, 4)}${CORTE.slice(5, 7)}@v1`,
      tiempos: { leida, clasificada, precio: precioOk, valorizada, conciliada },
      tir: tirTxt,
      duracion: dur,
      // DV01 en miles de CLP (cartera en pesos) o en USD: cambio de valor por un punto básico de tasa.
      dv01:
        dur === null
          ? null
          : mon === 'CLP'
            ? fix(D(p.valor).times(dur).times('0.0001').div(1000), 1)
            : fix(D(p.valor).times(dur).times('0.0001'), 2),
      devengado:
        tirTxt === null || i.tipo === 'fondo_mutuo' || i.tipo === 'etf'
          ? null
          : fix(
              D(p.valor)
                .times(tirTxt)
                .div(100)
                .times(entre(r, 12, 170))
                .div(365),
              dpBase(mon),
            ),
      evento: proximoEvento(i),
      lotes,
      garantia,
      emisor: conLimite(i) ? { nombre: i.emisor, peso: fix(pesoEmisor[i.emisor], 2) } : null,
      rent: {},
    }
  }

  // Rentabilidad y contribución por ventana.
  const clases = {}
  const sumaContrib = {}
  for (const v of VENTANAS) {
    const rv = rentaDe(c.id, v)
    const desde = rv.desde
    const hasta = rv.hasta
    const n = meses(desde, hasta)
    const usd0 = D(fxEn('USD/CLP', desde))
    const usd1 = D(fxEn('USD/CLP', hasta))
    const uf0 = D(fxEn('UF/CLP', desde))
    const uf1 = D(fxEn('UF/CLP', hasta))
    const fxIns = (mi) => {
      if (mi === mon) return null
      if (mon === 'CLP') return mi === 'USD' ? [usd0, usd1] : [uf0, uf1]
      return mi === 'CLP' ? [D(1).div(usd0), D(1).div(usd1)] : [uf0.div(usd0), uf1.div(usd1)]
    }
    const vc0 = valorCarteraEn(c.id, desde)
    const base = ps.map((p) => {
      const i = instr[p.instrumentoId]
      const fx = fxIns(p.monedaInstrumento)
      const F = fx ? fx[1].div(fx[0]).minus(1) : D(0)
      const I = D(ingresoAnual(i)).div(100).times(n).div(12)
      const s0 = precioEn(p.instrumentoId, desde)
      const s1 = precioEn(p.instrumentoId, hasta)
      const P0 = i.tipo === 'caja' || !s0 || !s1 || D(s0).isZero() ? D(0) : D(s1).div(s0).minus(1)
      const R0 = D(1).plus(P0).times(D(1).plus(I)).times(D(1).plus(F)).minus(1).times(100)
      const v0 = p.porMes.find((m) => m.fecha === desde)?.valor
      const w0 = v0 !== undefined && vc0 ? D(v0).div(vc0).times(100) : D(p.peso)
      return { p, i, F, I, P0, s0, R0, wp: w0.plus(p.peso).div(2) }
    })
    // Peso promedio normalizado: suma 100,00 en la cartera (resto mayor sobre el de mayor peso).
    const sw = base.reduce((a, x) => a.plus(x.wp), D(0))
    base.forEach((x) => (x.wp = D(fix(x.wp.times(100).div(sw), 2))))
    const difW = D(100).minus(base.reduce((a, x) => a.plus(x.wp), D(0)))
    base.reduce((a, x) => (x.wp.abs().gt(a.wp.abs()) ? x : a)).wp = base
      .reduce((a, x) => (x.wp.abs().gt(a.wp.abs()) ? x : a))
      .wp.plus(difW)

    sumaContrib[v] = D(0)
    const porClase = {}
    for (const x of base) (porClase[x.p.clase] ??= []).push(x)
    for (const [k, xs] of Object.entries(porClase)) {
      const A = D(ref.atribucion[v]?.[k] ?? '0')
      const swk = xs.reduce((a, x) => a.plus(x.wp), D(0))
      const crudo = xs.reduce((a, x) => a.plus(x.wp.div(100).times(x.R0)), D(0))
      const delta = swk.isZero() ? D(0) : A.minus(crudo).div(swk.div(100))
      for (const x of xs) {
        x.R = D(fix(x.R0.plus(delta), 2))
        x.c = D(fix(x.wp.div(100).times(x.R), 2))
      }
      const difC = A.minus(xs.reduce((a, x) => a.plus(x.c), D(0)))
      if (!difC.isZero()) {
        const mayor = xs.reduce((a, x) => (x.wp.abs().gt(a.wp.abs()) ? x : a))
        mayor.c = mayor.c.plus(difC)
        if (!mayor.wp.isZero()) mayor.R = D(fix(mayor.c.div(mayor.wp.div(100)), 2))
      }
      let ing = D(0)
      for (const x of xs) {
        const R = x.R.div(100)
        let P
        let I = x.I
        if (x.i.tipo === 'caja') {
          P = D(0)
          I = D(1).plus(R).div(D(1).plus(x.F)).minus(1)
        } else {
          // El efecto precio es el de la serie de Quillay; el ajuste para cuadrar con la atribución va a ingresos y otros.
          P = x.P0
          I = D(1).plus(R).div(D(1).plus(x.F)).div(D(1).plus(P)).minus(1)
        }
        const precio0 = x.i.tipo === 'caja' || !x.s0 ? x.p.precio : x.s0
        const ingreso = fix(D(x.p.valor).times(I), dpBase(mon))
        ing = ing.plus(ingreso)
        // [peso promedio, rentabilidad, contribución, efecto precio, efecto ingresos, efecto moneda, ingresos, precio inicial]
        posiciones[x.p.id].rent[v] = [
          fix(x.wp, 2),
          fix(x.R, 2),
          fix(x.c, 2),
          fix(P.times(100), 2),
          fix(I.times(100), 2),
          fix(x.F.times(100), 2),
          ingreso,
          precio0,
        ]
      }
      ;(clases[k] ??= { ventanas: {} }).ventanas[v] = [
        fix(swk, 2),
        swk.isZero() ? '0.00' : fix(A.div(swk.div(100)), 2),
        fix(A, 2),
        fix(ing, dpBase(mon)),
      ]
      sumaContrib[v] = sumaContrib[v].plus(A)
    }
    sumaContrib[v] = fix(sumaContrib[v], 2)
  }
  // Agregados por clase que no dependen de la ventana.
  for (const k of Object.keys(clases)) {
    const xs = ps.filter((p) => p.clase === k)
    const rfx = xs.filter((p) => posiciones[p.id].duracion !== null)
    const vfi = rfx.reduce((a, p) => a.plus(p.valor), D(0))
    clases[k].noRealizado = fix(
      xs.reduce((a, p) => a.plus(p.noRealizado), D(0)),
      dpBase(mon),
    )
    clases[k].dv01 = rfx.length
      ? fix(
          rfx.reduce((a, p) => a.plus(posiciones[p.id].dv01), D(0)),
          mon === 'CLP' ? 1 : 2,
        )
      : null
    clases[k].devengado = xs.some((p) => posiciones[p.id].devengado !== null)
      ? fix(
          xs.reduce((a, p) => a.plus(posiciones[p.id].devengado ?? 0), D(0)),
          dpBase(mon),
        )
      : null
    clases[k].duracion =
      rfx.length && !vfi.isZero()
        ? fix(
            rfx
              .reduce((a, p) => a.plus(D(p.valor).times(posiciones[p.id].duracion)), D(0))
              .div(vfi),
            2,
          )
        : null
  }
  // Cierre de la cartera: quién lo preparó y lo revisó (maker y checker distintos), antes de generar la corrida.
  const r = prng(`cierre|${c.id}`)
  const preparadoPor = r() < 0.5 ? 'P-01' : 'P-03'
  const preparadoEn = `2026-12-02T${pad(entre(r, 9, 13), 2)}:${pad(entre(r, 0, 59), 2)}:00-03:00`
  const revisadoEn = masMinutos(preparadoEn, entre(r, 60, 200))
  carterasOut[c.id] = {
    clases,
    sumaContrib,
    preparadoPor,
    preparadoEn,
    revisadoPor: 'P-02',
    revisadoEn,
  }
}

// Control: las contribuciones suman la TWR de cada cartera en cada ventana.
for (const c of Q.carteras)
  for (const v of VENTANAS)
    if (carterasOut[c.id].sumaContrib[v] !== twr(c.id, v))
      throw new Error(`${c.id} ${v}: ${carterasOut[c.id].sumaContrib[v]} ≠ ${twr(c.id, v)}`)

const out = {
  rotulo: 'Linaje de cada posición y rentabilidad por posición',
  corte: CORTE,
  nota: 'Artefactos, filas, reglas y procesos que llevan cada fila del archivo del custodio a la cifra del cierre; rentabilidad, contribución y datos de renta fija por posición. Generado por scripts/generar-linaje.mjs a partir de Quillay.',
  procesos: PROCESOS,
  reglas,
  archivos,
  carteras: carterasOut,
  posiciones,
}
escribirExtra('linaje', `${JSON.stringify(out)}\n`)
const Rs = Object.values(posiciones).flatMap((p) => Object.values(p.rent).map((x) => Number(x[1])))
console.log(
  'linaje.json',
  Object.keys(posiciones).length,
  'posiciones · rentabilidad min',
  Math.min(...Rs),
  'max',
  Math.max(...Rs),
)
