// Lógica propia de la Cartola 360 del cliente: lo que el .dc.html muestra y la vista común
// (src/datos/vistas-cartola-cliente.ts) no arma. Todo sale de Quillay, de src/datos/extra/referencias.json y de
// src/datos/extra/activos-ficha.json (composición de los fondos y contribución por posición). Las sumas y
// encadenamientos van en Decimal; la pantalla solo los formatea.
import type FICHA_JSON from '@/datos/extra/activos-ficha.json'
import { extraActiva } from '@/datos/firma-activa'
import { Decimal, type DecimalValue } from '@/varenne/decimal'
import { DATOS, alcancePorClave, cartera, compararDecimal, instrumento, perfilDe, posicionesDe } from '@/varenne/lectura'
import { etiquetaMoneda, mesCorto, millones, monto, numero, plural, porcentaje, signo } from '@/varenne/formato'
import type { ClaseRaiz, Instrumento, Posicion, ResumenMoneda } from '@/varenne/tipos'
import { REF, nombreReferencia, politicaDe, rangoPolitica, refAlcance, twrAlcance, twrMesesAlcance } from '@/datos/referencias'
import { SIN_DATO, cifra, type Kpi, type Opcion, type Parte, type SelCartola, type Senal, type VistaCartola } from '@/datos/vistas-cartola-cliente'

interface FilaComposicionFondo {
  ccy: string
  pais: string
  w: string
}
interface Ficha {
  contribucion: Readonly<Record<string, string>>
  composicion: Readonly<Record<string, { fecha: string; divulgado: string; filas: readonly FilaComposicionFondo[] }>>
}
// Extra de la firma activa (docs/DATOS-FIRMAS.md).
const X = (await extraActiva<typeof FICHA_JSON>('activos-ficha')) as unknown as Ficha

const D = (v: string | number): DecimalValue => new Decimal(v)
const fijo = (v: DecimalValue, dp: number): string => v.toDecimalPlaces(dp, Decimal.ROUND_HALF_UP).toFixed(dp)

/** Selección completa de la pantalla: la de la vista común más referencia y transparencia de fondos. */
export interface SelPantalla extends SelCartola {
  /** '' = la del perfil (cartera) o la combinada (familia, firma); si no, un id de REF.referencias. */
  referencia: string
  transparencia: boolean
}

export function resumenDe(sel: SelCartola): ResumenMoneda | undefined {
  const a = alcancePorClave(sel.alcance)
  return a?.monedas.find((m) => m.moneda === sel.moneda) ?? a?.monedas[0]
}

const esCartera = (clave: string): boolean => clave.startsWith('cartera:')

// ───────────── Referencia ─────────────

/** «Política del perfil» (o la combinada de las carteras) y las tres referencias de perfil publicadas. */
export function opcionesReferencia(clave: string, moneda: string): Opcion[] {
  const propia: Opcion = { valor: '', etiqueta: esCartera(clave) ? 'Política del perfil' : 'Combinada de las carteras' }
  const otras = Object.entries(REF.referencias).map(([id, r]) => ({ valor: id, etiqueta: (moneda === 'USD' ? r.USD : r.CLP).nombre.replace(/^Referencia /, '').replace(/ (CLP|USD)$/, '') }))
  return [propia, ...otras]
}

function serieElegida(refId: string, moneda: string) {
  const r = REF.referencias[refId]
  return r ? (moneda === 'USD' ? r.USD : r.CLP) : undefined
}

export function nombreRefElegida(clave: string, moneda: string, refId: string): string {
  return serieElegida(refId, moneda)?.nombre ?? nombreReferencia(clave, moneda)
}

/** Referencia y exceso de una ventana con la referencia elegida. */
export function referenciaElegida(clave: string, moneda: string, ventana: string, refId: string): { nombre: string; pct: string; exceso: string } | null {
  const s = serieElegida(refId, moneda)
  const twr = twrAlcance(clave, moneda, ventana)
  if (s) {
    const pct = s.ventanas[ventana]
    if (pct === undefined || twr === null) return null
    return { nombre: s.nombre, pct, exceso: fijo(D(twr).minus(pct), 2) }
  }
  const a = refAlcance(clave, moneda)
  const pct = a?.referencia[ventana]
  const exceso = a?.exceso[ventana]
  return pct === undefined || exceso === undefined ? null : { nombre: nombreReferencia(clave, moneda), pct, exceso }
}

export function mesesReferencia(clave: string, moneda: string, refId: string): Readonly<Record<string, string>> {
  return serieElegida(refId, moneda)?.meses ?? refAlcance(clave, moneda)?.referenciaMeses ?? {}
}

/** Reemplaza en la vista común lo que depende de la referencia (KPI, tabla de períodos, marcas mensuales). */
export function conReferencia(v: VistaCartola, sel: SelPantalla): VistaCartola {
  const { alcance: clave, moneda, ventana } = sel
  const nombre = nombreRefElegida(clave, moneda, sel.referencia)
  const ref = referenciaElegida(clave, moneda, ventana, sel.referencia)
  const kpis = v.kpis.map((k, i): Kpi => {
    if (i !== 2) return k
    return ref ? { l: 'Frente a la referencia', v: numero(ref.exceso, 2, true), u: 'pts', s: `${ref.nombre} ${porcentaje(ref.pct, 2, true)}` } : { l: 'Frente a la referencia', v: '—', u: '', s: 'sin cierre suficiente' }
  })
  const periodos = DATOS.ventanas.map((w, i) => {
    const rv = referenciaElegida(clave, moneda, w.id, sel.referencia)
    const twr = twrAlcance(clave, moneda, w.id)
    return {
      etiqueta: v.periodos?.[i]?.etiqueta ?? w.rotulo,
      pct: twr === null ? '—' : porcentaje(twr, 2, true),
      ref: rv ? porcentaje(rv.pct, 2, true) : '—',
      exceso: rv ? numero(rv.exceso, 2, true) : '—',
    }
  })
  const meses = mesesReferencia(clave, moneda, sel.referencia)
  const mensual = v.mensual
    ? { sub: `TWR mensual neta de gastos · últimos ${v.mensual.barras.length} meses · la marca es ${nombre}`, barras: v.mensual.barras.map((b) => ({ ...b, ref: meses[b.fecha] ?? null })) }
    : null
  const titulo =
    ref && v.titulo.endsWith('.')
      ? `${v.titulo.slice(0, -1)} ${signo(ref.exceso) > 0 ? `y supera a su referencia por ${numero(ref.exceso, 2)} puntos` : signo(ref.exceso) < 0 ? `y queda ${numero(ref.exceso.replace('-', ''), 2)} puntos bajo su referencia` : 'e iguala a su referencia'}.`
      : v.titulo
  return { ...v, titulo, kpis, periodos, mensual, subPeriodos: `TWR neta de gastos · referencia: ${nombre} · exceso en puntos` }
}

// ───────────── Rentabilidad acumulada (base 100) ─────────────

export interface PuntoAcumulado {
  mes: string
  cartera: string
  ref: string | null
}

/** Encadena la TWR mensual y la de la referencia desde 100 al cierre anterior al primer mes. */
export function acumulada(clave: string, moneda: string, refId: string): PuntoAcumulado[] {
  const meses = twrMesesAlcance(clave, moneda)
  if (meses.length === 0) return []
  const rm = mesesReferencia(clave, moneda, refId)
  const conRef = meses.every((m) => rm[m.mes] !== undefined)
  const primero = meses[0]!.mes
  const anio = Number(primero.slice(0, 4))
  const mm = Number(primero.slice(5, 7))
  const previo = mm === 1 ? `${anio - 1}-12` : `${anio}-${String(mm - 1).padStart(2, '0')}`
  let c = D(100)
  let r = D(100)
  const out: PuntoAcumulado[] = [{ mes: previo, cartera: '100.00', ref: conRef ? '100.00' : null }]
  for (const m of meses) {
    c = c.times(D(1).plus(D(m.pct).div(100)))
    if (conRef) r = r.times(D(1).plus(D(rm[m.mes]!).div(100)))
    out.push({ mes: m.mes, cartera: fijo(c, 2), ref: conRef ? fijo(r, 2) : null })
  }
  return out
}

/** Título del bloque de rentabilidad acumulada, dicho con las cifras del gráfico. */
export function tituloAcumulada(p: PuntoAcumulado[]): { titulo: string; sub: string } {
  const u = p[p.length - 1]
  const negativos = p.slice(1).filter((x, i) => compararDecimal(x.cartera, p[i]!.cartera) < 0).map((x) => mesCorto(`${x.mes}-01`).slice(0, 3))
  const sub = `Rentabilidad acumulada, base 100 al cierre de ${mesCorto(`${p[0]?.mes ?? ''}-01`)} · ${negativos.length === 0 ? 'ningún mes negativo' : negativos.length === 1 ? `un solo mes negativo: ${negativos[0]}` : `${negativos.length} meses negativos: ${negativos.join(', ')}`}`
  if (!u) return { titulo: 'Rentabilidad acumulada.', sub }
  const gc = fijo(D(u.cartera).minus(100), 2)
  if (u.ref === null) return { titulo: `La cartera acumula ${porcentaje(gc, 2, true)} en ${plural(p.length - 1, 'mes', 'meses')}.`, sub }
  const gr = fijo(D(u.ref).minus(100), 2)
  const dif = compararDecimal(gc, gr)
  return {
    titulo: `La cartera acumula ${porcentaje(gc, 2, true)} y su referencia ${porcentaje(gr, 2, true)}${dif > 0 ? ': va por delante.' : dif < 0 ? ': va por detrás.' : '.'}`,
    sub,
  }
}

// ───────────── Capital aportado ─────────────

/** Capital aportado a cada cierre: valor de apertura de cada cartera más sus flujos netos desde la apertura. */
export function capitalSerie(r: ResumenMoneda): { fecha: string; valor: string }[] {
  const series = r.carterasIds.map((id) => DATOS.series.find((s) => s.carteraId === id)?.meses ?? [])
  return r.serie.map((pt) => {
    let total = D(0)
    for (const meses of series) {
      const hasta = meses.filter((m) => m.fecha <= pt.fecha)
      if (hasta.length === 0) continue
      total = total.plus(hasta[0]!.valor)
      for (const m of hasta.slice(1)) total = total.plus(m.flujoNeto)
    }
    return { fecha: pt.fecha, valor: total.toFixed() }
  })
}

// ───────────── Composición frente a la política ─────────────

export interface Politica {
  min: string
  max: string
  objetivo: string
  /** Puntos sobre el máximo (positivo) o bajo el mínimo (negativo); null si está en rango. */
  fuera: string | null
}

/** Rango y objetivo del perfil por clase (solo una cartera tiene un perfil). */
export function politicaPorClase(clave: string, pesos: readonly { clave: string; peso: string }[]): Record<string, Politica> | null {
  if (!esCartera(clave)) return null
  const car = cartera(clave.slice(8))
  const perfil = car ? perfilDe(car.perfilId) : undefined
  if (!perfil) return null
  const out: Record<string, Politica> = {}
  for (const l of pesos) {
    const rg = rangoPolitica(perfil.id, l.clave as ClaseRaiz)
    const obj = perfil.objetivo[l.clave as keyof typeof perfil.objetivo]
    if (!rg || obj == null) continue
    const sobre = compararDecimal(l.peso, rg.max) > 0
    const bajo = compararDecimal(l.peso, rg.min) < 0
    out[l.clave] = { min: rg.min, max: rg.max, objetivo: String(obj), fuera: sobre ? fijo(D(l.peso).minus(rg.max), 1) : bajo ? fijo(D(l.peso).minus(rg.min), 1) : null }
  }
  return out
}

/** Escala de la pista: el mayor entre máximos, objetivos y pesos, redondeado hacia arriba a múltiplo de 5. */
export function escalaPista(pol: Record<string, Politica> | null, pesos: readonly { peso: string }[]): number {
  let m = 5
  for (const p of pesos) m = Math.max(m, Number(p.peso))
  for (const p of Object.values(pol ?? {})) m = Math.max(m, Number(p.max), Number(p.objetivo))
  return Math.ceil(m / 5) * 5
}

// ───────────── Mirar a través de los fondos ─────────────

const REGION_ETF: Readonly<Record<string, string>> = { 'INS-018': 'Estados Unidos', 'INS-019': 'Emergentes', 'INS-020': 'Europa' }
/** Región de un instrumento: la misma clasificación con que scripts/generar-referencias.mjs arma la exposición. */
export const regionDe = (i: Instrumento | undefined): string => (i ? (REGION_ETF[i.id] ?? (i.subclase === 'Local' ? 'Chile' : 'Global')) : 'Global')
const regionFila = (pais: string): string => (pais === 'Internacional' ? 'Global' : pais)
const monedaFila = (ccy: string): string => (ccy === 'UF' ? 'CLF' : ccy)

function aPartes(acum: Map<string, DecimalValue>, etiqueta: (k: string) => string): Parte[] {
  return [...acum.entries()]
    .filter(([, v]) => !v.isZero())
    .sort((a, b) => b[1].comparedTo(a[1]))
    .map(([k, v]) => ({ clave: k, etiqueta: etiqueta(k), peso: fijo(v, 2) }))
}

/**
 * Exposición por moneda y región. Sin transparencia, cada posición cuenta en su propia moneda y región; con ella,
 * la parte divulgada de cada fondo (folleto de la administradora) se reparte en la moneda y el país de sus
 * subyacentes, y la parte no divulgada queda en la moneda y región del fondo.
 */
export function exposicionEfectiva(r: ResumenMoneda, transparencia: boolean): { moneda: Parte[]; region: Parte[]; fondos: number; divulgado: string } {
  const mon = new Map<string, DecimalValue>()
  const reg = new Map<string, DecimalValue>()
  const sumar = (m: Map<string, DecimalValue>, k: string, v: DecimalValue) => m.set(k, (m.get(k) ?? D(0)).plus(v))
  let fondos = 0
  let divulgado = D(0)
  for (const p of posicionesDe(r)) {
    const w = D(r.pesoPosicion[p.id] ?? '0')
    const ins = instrumento(p.instrumentoId)
    const comp = transparencia ? X.composicion[p.instrumentoId] : undefined
    if (!comp) {
      sumar(mon, p.monedaInstrumento, w)
      sumar(reg, regionDe(ins), w)
      continue
    }
    fondos++
    let resto = w
    for (const f of comp.filas) {
      const parte = w.times(f.w).div(100)
      sumar(mon, monedaFila(f.ccy), parte)
      sumar(reg, regionFila(f.pais), parte)
      resto = resto.minus(parte)
      divulgado = divulgado.plus(parte)
    }
    sumar(mon, p.monedaInstrumento, resto)
    sumar(reg, regionDe(ins), resto)
  }
  const etiquetaMon = (k: string) => r.asignacion.moneda.find((l) => l.clave === k)?.etiqueta ?? etiquetaMoneda(k)
  return { moneda: aPartes(mon, etiquetaMon), region: aPartes(reg, (k) => k), fondos, divulgado: fijo(divulgado, 1) }
}

// ───────────── Posiciones: aporte y totales ─────────────

/** Aporte en puntos de una posición al alcance: peso en el alcance por la variación de su precio en 12 meses. */
export function aportePosicion(p: Posicion, r: ResumenMoneda): string | null {
  const c = X.contribucion[p.id]
  if (c === undefined) return null
  const pc = alcancePorClave(`cartera:${p.carteraId}`)?.monedas.find((m) => m.moneda === r.moneda)?.pesoPosicion[p.id]
  const pa = r.pesoPosicion[p.id]
  if (pc === undefined || pa === undefined || D(pc).isZero()) return null
  return fijo(D(c).times(pa).div(pc), 2)
}

export interface TotalesPosiciones {
  aportes: Record<string, string | null>
  valor: string
  peso: string
  aporte: string
  listadas: number
  total: number
}

/** Aporte de cada posición listada y el total de las diez mayores (valor, peso y aporte). */
export function totalesPosiciones(r: ResumenMoneda, n = 10): TotalesPosiciones {
  const todas = posicionesDe(r)
  const top = todas.slice(0, n)
  const aportes: Record<string, string | null> = {}
  let valor = D(0)
  let peso = D(0)
  let aporte = D(0)
  for (const p of top) {
    const a = aportePosicion(p, r)
    aportes[p.id] = a
    valor = valor.plus(p.valor)
    peso = peso.plus(r.pesoPosicion[p.id] ?? '0')
    if (a !== null) aporte = aporte.plus(a)
  }
  return { aportes, valor: valor.toFixed(0), peso: fijo(peso, 1), aporte: fijo(aporte, 2), listadas: top.length, total: todas.length }
}

/** Importe de una celda de tabla: CLP en millones (la columna dice «MM CLP»), otras monedas completas. */
export const celdaMonto = (v: string, moneda: string): string => (moneda === 'CLP' ? millones(v, moneda).replace(/ MM CLP$/, '') : monto(v, moneda))

// ───────────── Concentración por emisor ─────────────

/** Exposición directa a un emisor (la misma regla de scripts/generar-linaje.mjs): no cuentan los fondos administrados. */
const directo = (i: Instrumento | undefined): i is Instrumento & { emisor: string } =>
  i !== undefined && i.emisor !== null && ['bono', 'deposito', 'accion', 'nota', 'derivado'].includes(i.tipo)

/** Peso por emisor con exposición directa (siete mayores) y el límite de la política; la Tesorería no tiene límite. */
export function pesoPorEmisor(r: ResumenMoneda, clave: string): { filas: { etiqueta: string; peso: string }[]; limite: string | null; sobre: string[]; cerca: { emisor: string; peso: string } | null } {
  const acum = new Map<string, DecimalValue>()
  for (const p of posicionesDe(r)) {
    const i = instrumento(p.instrumentoId)
    if (!directo(i)) continue
    acum.set(i.emisor, (acum.get(i.emisor) ?? D(0)).plus(r.pesoPosicion[p.id] ?? '0'))
  }
  const orden = [...acum.entries()].sort((a, b) => b[1].comparedTo(a[1]))
  const car = esCartera(clave) ? cartera(clave.slice(8)) : undefined
  const limite = car ? (politicaDe(car.perfilId)?.limiteEmisor ?? null) : null
  const conLimite = orden.filter(([e]) => e !== 'Tesorería')
  const sobre = limite === null ? [] : conLimite.filter(([, v]) => v.greaterThan(limite)).map(([e]) => e)
  const mayor = conLimite[0]
  const cerca = limite !== null && mayor && !mayor[1].greaterThan(limite) && mayor[1].greaterThan(D(limite).minus(2)) ? { emisor: mayor[0], peso: fijo(mayor[1], 1) } : null
  return { filas: orden.slice(0, 7).map(([e, v]) => ({ etiqueta: e, peso: fijo(v, 2) })), limite, sobre, cerca }
}

// ───────────── Alternativos: totales en una moneda ─────────────

export interface TotalAlternativos {
  moneda: string
  compromiso: string
  llamado: string
  distribuido: string
  nav: string
  porLlamar: string
}

/** Totales de los fondos privados del alcance, solo si todos están en la misma moneda (no se suman monedas). */
export function totalAlternativos(r: ResumenMoneda): TotalAlternativos | null {
  const fondos = posicionesDe(r)
    .map((p) => instrumento(p.instrumentoId))
    .filter((i): i is Instrumento => i?.fondo != null && i.fondo.compromiso !== null)
  if (fondos.length === 0) return null
  const monedas = new Set(fondos.map((i) => i.moneda))
  if (monedas.size !== 1) return null
  const suma = (k: 'compromiso' | 'llamado' | 'distribuido' | 'nav') => fondos.reduce((x, i) => x.plus(i.fondo?.[k] ?? '0'), D(0))
  const moneda = fondos[0]!.moneda
  const c = suma('compromiso')
  const l = suma('llamado')
  return { moneda, compromiso: c.toFixed(), llamado: l.toFixed(), distribuido: suma('distribuido').toFixed(), nav: suma('nav').toFixed(), porLlamar: c.minus(l).toFixed() }
}

// ───────────── Señales de política, vencimiento y concentración ─────────────

const ETIQUETA: Record<string, string> = {
  renta_fija: 'Renta fija',
  renta_variable: 'Renta variable',
  alternativos: 'Alternativos',
  caja: 'Caja',
  multiactivo: 'Multiactivo',
  derivados: 'Derivados',
  otros: 'Otros',
}

/** Señales que la vista común no arma: clases fuera de la política, vencimientos próximos y emisores cerca del límite. */
export function senalesExtra(sel: SelCartola, r: ResumenMoneda, v: VistaCartola): Senal[] {
  const out: Senal[] = []
  const pol = politicaPorClase(sel.alcance, r.asignacion.clase)
  for (const [k, p] of Object.entries(pol ?? {})) {
    if (p.fuera === null) continue
    const sobre = signo(p.fuera) > 0
    out.push({
      etiqueta: 'Política',
      titulo: `${ETIQUETA[k] ?? k} está ${numero(p.fuera.replace('-', ''), 1)} puntos ${sobre ? `sobre su máximo de ${p.max} %` : `bajo su mínimo de ${p.min} %`}.`,
      detalle: `El objetivo del perfil es ${p.objetivo} % y el rango acordado ${p.min}–${p.max} %. Volver al rango es una decisión de inversión: varenne no la toma.`,
      href: '/cliente/carteras',
      enlace: 'Ver política',
    })
  }
  if (!esCartera(sel.alcance)) {
    const fuera = r.carterasIds.filter((id) => Number(refAlcance(`cartera:${id}`, r.moneda)?.fueraDeRango ?? '0') > 0)
    if (fuera.length > 0) {
      out.push({
        etiqueta: 'Política',
        titulo: `${plural(fuera.length, 'cartera tiene', 'carteras tienen')} alguna clase fuera del rango de su perfil.`,
        detalle: fuera.map((id) => cartera(id)?.nombre ?? id).join(' · '),
        href: '/cliente/carteras',
        enlace: 'Ver política',
      })
    }
  }
  const fe = refAlcance(sel.alcance, r.moneda)?.flujosEsperados
  const venc = fe?.meses.find((m) => signo(m.vencimientos) > 0)
  if (venc) {
    const caja = r.asignacion.clase.find((l) => l.clave === 'caja')?.peso
    out.push({
      etiqueta: 'Vencimiento',
      titulo: `Vencen ${cifra(venc.vencimientos, r.moneda)} de capital en ${mesCorto(`${venc.mes}-01`)}.`,
      detalle: `Sin una instrucción de reinversión el monto queda en caja${caja ? `, que hoy pesa ${porcentaje(caja, 1)} del patrimonio` : ''}.`,
      href: '/cliente/movimientos',
      enlace: 'Ver flujos',
    })
  }
  const em = pesoPorEmisor(r, sel.alcance)
  if (em.limite !== null) {
    for (const e of em.sobre) {
      out.push({ etiqueta: 'Concentración', titulo: `${e} supera el límite de ${em.limite} % por emisor.`, detalle: 'La Tesorería no tiene límite; el resto de los emisores sí.', href: '/cliente/posiciones', enlace: 'Ver posiciones' })
    }
    if (em.cerca) {
      out.push({
        etiqueta: 'Concentración',
        titulo: `${em.cerca.emisor} pesa ${porcentaje(em.cerca.peso, 1)}; el límite por emisor es ${em.limite} %.`,
        detalle: `Está a ${numero(fijo(D(em.limite).minus(em.cerca.peso), 1), 1)} puntos del límite. La alerta se enciende a 2 puntos.`,
        href: '/cliente/posiciones',
        enlace: 'Ver posiciones',
      })
    }
  }
  return [...out, ...v.senales]
}

// ───────────── Método ─────────────

/** Composición de la referencia en uso, para «Cómo se calcula cada cifra». */
export function composicionReferencia(clave: string, refId: string): string {
  if (refId) return REF.referencias[refId]?.composicion ?? ''
  if (esCartera(clave)) {
    const car = cartera(clave.slice(8))
    const p = car ? perfilDe(car.perfilId) : undefined
    return p ? (REF.referencias[p.referenciaId]?.composicion ?? '') : ''
  }
  return 'la de cada cartera, ponderada por su patrimonio al cierre anterior'
}

/** Texto visible sin «Sin dato»: una raya cuando la cifra no existe. */
export const visible = (t: string): string => (t === SIN_DATO ? '—' : t)
