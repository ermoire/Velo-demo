// Genera src/datos/extra/posiciones.json: lo que Posiciones muestra por posición y Quillay no trae.
// Determinista (PRNG sembrado). Lee src/datos/quillay.json y calcula una sola vez con Decimal; la pantalla solo lee y suma.
//  · Por mes (últimos 12 cierres de porMes): resultado de mercado, dividendos e intereses, rentabilidad en la moneda base y
//    rentabilidad local (variación de precio del cierre). El resultado de mercado sale del valor unitario en moneda base de
//    cada cierre; la rentabilidad del mes es (resultado + ingresos) / valor del cierre anterior.
//  · Por ventana (mes del corte, en el año, 12 meses): lo mismo encadenado, más lo realizado por ventas (la misma regla de
//    scripts/generar-referencias.mjs: cada venta realiza la ganancia que su instrumento tiene en la cartera).
//  · Lotes de compra: las compras de porMes y de los movimientos de Quillay, y el saldo inicial en uno o dos lotes;
//    cantidades y costos suman exactamente la cantidad y el costo de la posición.
//  · TIR de mercado de la renta fija (la misma tabla de generar-referencias.mjs).
// Uso: node scripts/generar-posiciones.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra, rutaExtra } from './lib/firma.mjs'

const Q = leerDatos()
const CORTE = Q.firma.corte
const PERIODO = Q.firma.periodo

function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const azar = mulberry32(20261205)

const D = (x) => new Decimal(x)
const dpDe = (mon) => (mon === 'CLP' ? 0 : 2)
const dinero = (x, mon) => D(x).toDecimalPlaces(dpDe(mon), Decimal.ROUND_HALF_UP).toFixed(dpDe(mon))
const pct = (frac, dp = 2) => D(frac).times(100).toDecimalPlaces(dp, Decimal.ROUND_HALF_UP).toFixed(dp)
const mes = (f) => f.slice(0, 7)

const instrumento = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const cartera = Object.fromEntries(Q.carteras.map((c) => [c.id, c]))

// Misma tabla que scripts/generar-referencias.mjs (TIR, cupón y meses de pago de la renta fija).
const RF = {
  'INS-001': { tir: '2.85', uf: true, cupon: '2.50', meses: [3, 9] },
  'INS-002': { tir: '3.05', uf: true, cupon: '2.00', meses: [3, 9] },
  'INS-003': { tir: '5.62', cupon: '5.00', meses: [3, 9] },
  'INS-004': { tir: '5.48', cupon: '4.80', meses: [6, 12] },
  'INS-005': { tir: '5.10', cupon: null, meses: [] },
  'INS-006': { tir: '5.32', cupon: '5.25', meses: [5, 11] },
  'INS-007': { tir: '5.45', cupon: null, meses: [] },
  'INS-008': { tir: '4.62', cupon: null, meses: [] },
  'INS-009': { tir: '4.15', cupon: '4.00', meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  'INS-010': { tir: '5.38', cupon: '4.50', meses: [3, 9] },
  'INS-039': { tir: '5.02', cupon: null, meses: [] },
}
const DIVIDENDOS = { accion: { tasa: 0.042, meses: { 5: 0.6, 12: 0.4 } }, etf_rv: { tasa: 0.016, meses: { 3: 0.25, 6: 0.25, 9: 0.25, 12: 0.25 } }, fi_publico: { tasa: 0.05, meses: { 5: 0.5, 11: 0.5 } } }

// Meses con movimientos en Quillay (los ingresos de esos meses salen de los movimientos; los anteriores, del calendario de pagos).
const MESES_MOV = [...new Set(Q.movimientos.map((m) => mes(m.fecha)))]

function ingresoSintetico(p, m, valor) {
  const i = instrumento[p.instrumentoId]
  const mm = Number(m.slice(5, 7))
  const t = RF[i.id]
  if (t?.cupon && t.meses.includes(mm)) return D(valor).times(Number(t.cupon) / 100 / t.meses.length)
  const div = i.tipo === 'accion' ? DIVIDENDOS.accion : i.tipo === 'etf' && i.clase === 'renta_variable' ? DIVIDENDOS.etf_rv : i.tipo === 'fondo_inversion' && i.fondo?.tipo !== 'privado' ? DIVIDENDOS.fi_publico : null
  if (div && div.meses[mm]) return D(valor).times(div.tasa * div.meses[mm])
  return D(0)
}

const VENTANAS = { [PERIODO]: [PERIODO], ytd: null, '12m': null }

const posiciones = {}
for (const p of Q.posiciones) {
  const mon = p.monedaBase
  const pm = p.porMes
  const movs = Q.movimientos.filter((m) => m.carteraId === p.carteraId && m.instrumentoId === p.instrumentoId)
  // Valor unitario en moneda base de cada cierre; el del cierre anterior al primero, por su variación de precio.
  const unit = pm.map((x) => (D(x.cantidad).isZero() ? null : D(x.valor).div(x.cantidad)))
  const meses = pm.map((x, k) => {
    const m = mes(x.fecha)
    const u = unit[k]
    let uPrev = k > 0 ? unit[k - 1] : u && x.variacionPrecioPct !== null ? u.div(D(1).plus(D(x.variacionPrecioPct).div(100))) : u
    if (uPrev === null) uPrev = u
    const cPrev = k > 0 ? D(pm[k - 1].cantidad) : D(x.cantidad)
    const vPrev = k > 0 ? D(pm[k - 1].valor) : uPrev ? cPrev.times(uPrev) : D(x.valor)
    const res = u && uPrev ? cPrev.times(u.minus(uPrev)) : D(0)
    let ing
    if (m === PERIODO) ing = D(p.dividendosPeriodo)
    else if (MESES_MOV.includes(m)) ing = movs.filter((v) => (v.tipo === 'dividendo' || v.tipo === 'cupon') && mes(v.fecha) === m).reduce((a, v) => a.plus(D(v.monto).abs()), D(0))
    else ing = ingresoSintetico(p, m, vPrev)
    const base = vPrev.isZero() ? D(0) : res.plus(ing).div(vPrev.abs())
    const local = x.variacionPrecioPct !== null ? D(x.variacionPrecioPct).div(100) : u && uPrev && !uPrev.isZero() ? u.div(uPrev).minus(1) : D(0)
    const precioBase = u && uPrev && !uPrev.isZero() ? u.div(uPrev).minus(1) : local
    return { m, res, ing, base, local, precioBase }
  })
  const g = p.noRealizadoPct ? Number(p.noRealizadoPct) / (100 + Number(p.noRealizadoPct)) : 0.05
  const ventanas = {}
  for (const v of Object.keys(VENTANAS)) {
    const ms = v === 'ytd' ? meses.filter((x) => x.m.startsWith(CORTE.slice(0, 4))) : v === '12m' ? meses : meses.filter((x) => x.m === v)
    const enc = (k) => ms.reduce((a, x) => a.times(D(1).plus(x[k])), D(1)).minus(1)
    const twr = enc('base')
    // Efecto de la moneda: variación del precio en moneda base menos la variación local (puntos); la rentabilidad local es la
    // rentabilidad sin ese efecto. Un derivado con valor negativo no tiene rentabilidad porcentual.
    const deriv = instrumento[p.instrumentoId].clase === 'derivados'
    const fx = p.fxRateId === null ? D(0) : D(pct(enc('precioBase'))).minus(pct(enc('local')))
    const ventas = movs.filter((x) => x.tipo === 'venta' && ms.some((y) => y.m === mes(x.fecha)))
    ventanas[v] = {
      res: dinero(ms.reduce((a, x) => a.plus(x.res), D(0)), mon),
      ing: dinero(ms.reduce((a, x) => a.plus(x.ing), D(0)), mon),
      rz: dinero(ventas.reduce((a, x) => a.plus(D(x.monto).abs().times(g)), D(0)), mon),
      twr: deriv ? null : pct(twr),
      loc: deriv ? null : D(pct(twr)).minus(fx).toFixed(2),
      fx: deriv || p.fxRateId === null ? null : fx.toFixed(2),
    }
  }

  // Lotes de compra.
  const dec = instrumento[p.instrumentoId].decimalesCantidad
  const lotes = []
  const ap = cartera[p.carteraId].apertura
  const inicial = D(pm[0].cantidad)
  if (inicial.gt(0)) {
    const dos = instrumento[p.instrumentoId].clase !== 'caja' && azar() < 0.6
    const f1 = ap
    if (dos) {
      const corte = D(0.35 + azar() * 0.4)
      const q1 = inicial.times(corte).toDecimalPlaces(dec, Decimal.ROUND_DOWN)
      const d = new Date(Date.parse(ap) + (Date.parse('2025-11-30') - Date.parse(ap)) * (0.3 + azar() * 0.6))
      lotes.push({ fecha: f1, q: q1, w: q1.times(unit[0] ?? 1).times(0.82 + azar() * 0.1) })
      lotes.push({ fecha: d.toISOString().slice(0, 10), q: inicial.minus(q1), w: inicial.minus(q1).times(unit[0] ?? 1).times(0.9 + azar() * 0.08) })
    } else lotes.push({ fecha: f1, q: inicial, w: inicial.times(unit[0] ?? 1).times(0.85 + azar() * 0.1) })
  }
  for (let k = 1; k < pm.length; k++) {
    const dq = D(pm[k].cantidad).minus(pm[k - 1].cantidad)
    if (dq.gt(0)) {
      const c = movs.find((x) => x.tipo === 'compra' && mes(x.fecha) === mes(pm[k].fecha))
      lotes.push({ fecha: c ? c.fecha : `${mes(pm[k].fecha)}-15`, q: dq, w: c ? D(c.monto).abs() : dq.times(unit[k] ?? 1) })
    } else if (dq.lt(0)) {
      // Ventas: salen de los lotes más antiguos.
      let resto = dq.neg()
      for (const l of lotes) {
        const sale = Decimal.min(l.q, resto)
        if (l.q.gt(0)) l.w = l.w.times(l.q.minus(sale)).div(l.q)
        l.q = l.q.minus(sale)
        resto = resto.minus(sale)
        if (resto.isZero()) break
      }
    }
  }
  const vivos = lotes.filter((l) => l.q.gt(0))
  const wTot = vivos.reduce((a, l) => a.plus(l.w), D(0))
  let acum = D(0)
  const salidaLotes = vivos.map((l, i) => {
    const costo = i === vivos.length - 1 ? D(p.costo).minus(acum) : D(dinero(wTot.isZero() ? 0 : D(p.costo).times(l.w).div(wTot), mon))
    acum = acum.plus(costo)
    return { fecha: l.fecha, cantidad: l.q.toFixed(dec), costo: dinero(costo, mon) }
  })

  posiciones[p.id] = {
    meses: meses.map((x) => ({ mes: x.m, res: dinero(x.res, mon), ing: dinero(x.ing, mon), twr: instrumento[p.instrumentoId].clase === 'derivados' ? null : pct(x.base) })),
    ventanas,
    lotes: salidaLotes,
  }
}

const instrumentos = Object.fromEntries(Object.entries(RF).map(([id, t]) => [id, { tir: t.tir, uf: !!t.uf }]))

const salida = {
  rotulo: 'Resultado, rentabilidad y lotes por posición',
  corte: CORTE,
  nota: 'Por posición: resultado de mercado, dividendos e intereses y rentabilidad de los últimos 12 cierres y por ventana; realizado por ventas; lotes de compra; TIR de la renta fija. Generado por scripts/generar-posiciones.mjs a partir de Quillay.',
  ventanas: Object.keys(VENTANAS),
  instrumentos,
  posiciones,
}
escribirExtra('posiciones', JSON.stringify(salida) + '\n')
const p0 = Q.posiciones[0].id
console.log(p0, JSON.stringify(posiciones[p0].ventanas), JSON.stringify(posiciones[p0].lotes))
