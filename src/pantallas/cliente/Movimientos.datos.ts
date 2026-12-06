// Selectores propios de cliente/Movimientos (lo que el .dc.html suma y vistas-movimientos no da): neto por día,
// sumas por tipo de las fichas y el flujo de caja en cascada (caja al inicio → pasos → caja al cierre).
// Todo con Decimal sobre los strings de Quillay; nunca se suman monedas distintas.
import { DATOS, alcancePorClave } from '@/varenne/lectura'
import { Decimal, type DecimalValue } from '@/varenne/decimal'
import { etiquetaMoneda, fecha, mesCorto, numero, plural } from '@/varenne/formato'
import type { Movimiento } from '@/varenne/tipos'
import { CORTE } from '@/datos/vistas'
import { TODAS, TODOS, type FilaMov, type Filtro } from '@/datos/vistas-movimientos'

const MONEDAS_ORDEN = ['CLP', 'USD', 'CLF']
const rango = (m: string) => (MONEDAS_ORDEN.includes(m) ? MONEDAS_ORDEN.indexOf(m) : 99)
const ordenMoneda = (a: string, b: string) => rango(a) - rango(b) || a.localeCompare(b)
const porId = new Map(DATOS.movimientos.map((m) => [m.id, m as Movimiento]))

/** «+105,2 MM CLP» para pesos; «+1.234,56 USD» para el resto (cifra completa). */
export function importe(v: DecimalValue, moneda: string, conSigno = true): string {
  if (moneda === 'CLP') return `${numero(v.div(1e6).toFixed(1), 1, conSigno)} MM CLP`
  return `${numero(v.toFixed(2), 2, conSigno)} ${etiquetaMoneda(moneda)}`
}

function sumaPorMoneda(ms: readonly Movimiento[]): [string, DecimalValue][] {
  const t = new Map<string, DecimalValue>()
  for (const m of ms) t.set(m.moneda, (t.get(m.moneda) ?? new Decimal(0)).plus(m.monto))
  return [...t.entries()].sort((a, b) => ordenMoneda(a[0], b[0]))
}

const movsDeFilas = (filas: readonly FilaMov[]): Movimiento[] => filas.flatMap((r) => porId.get(r.id) ?? [])

/** «neto +105,2 MM CLP · +1.234,56 USD» del grupo de un día. */
export function netoDeFilas(filas: readonly FilaMov[]): string {
  const s = sumaPorMoneda(movsDeFilas(filas))
  return `neto ${s.map(([mon, v]) => importe(v, mon)).join(' · ')}`
}

/** Suma absoluta de lo por clasificar, por moneda: «12,5 MM CLP». */
export function montoAbsoluto(filas: readonly FilaMov[]): string {
  const ms = movsDeFilas(filas).map((m) => ({ ...m, monto: new Decimal(m.monto).abs().toString() }))
  const s = sumaPorMoneda(ms)
  return s.map(([mon, v]) => importe(v, mon, false)).join(' · ')
}

/** Subtítulo de la ficha «todos»: aportes, retiros, dividendos e intereses y comisiones del período, por moneda. */
export function resumenTipos(filas: readonly FilaMov[]): string {
  const ms = movsDeFilas(filas)
  if (ms.length === 0) return 'Ninguno en el período'
  const monedas = [...new Set(ms.map((m) => m.moneda))].sort(ordenMoneda)
  return monedas
    .map((mon) => {
      const de = (...tipos: string[]) => sumaPorMoneda(ms.filter((m) => m.moneda === mon && tipos.includes(m.tipo)))[0]?.[1] ?? new Decimal(0)
      const f = (v: DecimalValue) => (mon === 'CLP' ? numero(v.div(1e6).toFixed(1), 1, true) : numero(v.toFixed(2), 2, true))
      const cab = mon === 'CLP' ? 'MM CLP' : etiquetaMoneda(mon)
      return `${cab}: ${f(de('aporte'))} aportes · ${f(de('retiro'))} retiros · ${f(de('dividendo', 'cupon'))} dividendos e intereses · ${f(de('comision'))} comisiones`
    })
    .join('; ')
}

// ───────────────────────── flujo de caja en cascada ─────────────────────────

export interface FilaCascada {
  label: string
  v: string
  left: string
  width: string
  cls: string
}
export interface BloqueCascada {
  moneda: string
  titulo: string
  filas: FilaCascada[]
  nota: string
}
export interface VistaCascada {
  titulo: string
  rango: string
  bloques: BloqueCascada[]
  vacio: string | null
}

const PASOS: readonly { clave: 'ap' | 're' | 'in' | 'cv' | 'ga' | 'pc'; etiqueta: string; cls: string }[] = [
  { clave: 'ap', etiqueta: 'Aportes', cls: '' },
  { clave: 're', etiqueta: 'Retiros', cls: '' },
  { clave: 'in', etiqueta: 'Dividendos e intereses', cls: '' },
  { clave: 'cv', etiqueta: 'Compras netas de ventas', cls: '' },
  { clave: 'ga', etiqueta: 'Comisiones y gastos', cls: '' },
  { clave: 'pc', etiqueta: 'Por clasificar', cls: 'plum' },
]
const GRUPO: Record<string, 'ap' | 're' | 'in' | 'cv' | 'ga' | 'pc'> = {
  aporte: 'ap',
  retiro: 're',
  dividendo: 'in',
  cupon: 'in',
  compra: 'cv',
  venta: 'cv',
  comision: 'ga',
  sin_clasificar: 'pc',
}

/** Carteras del alcance en una moneda (organización o familia); null si el filtro es por cuenta. */
function carterasDe(f: Filtro, moneda: string): readonly string[] | null {
  if (f.cuentaId !== TODAS) return null
  const a = alcancePorClave(f.familiaId === TODOS ? 'organizacion' : `familia:${f.familiaId}`)
  return a?.monedas.find((r) => r.moneda === moneda)?.carterasIds ?? []
}

/** Saldo de caja al cierre del mes: suma de la caja de cierre persistida de cada cartera. */
function cajaCierre(carteras: readonly string[], moneda: string, mes: string): DecimalValue | null {
  const fs = DATOS.flujos.filter((x) => x.mes === mes && x.moneda === moneda && carteras.includes(x.carteraId))
  if (fs.length === 0) return null
  return fs.reduce((t, x) => t.plus(x.cajaCierre), new Decimal(0))
}

const pct = (v: DecimalValue, total: DecimalValue): string => (total.isZero() ? '0' : v.abs().div(total).times(100).toFixed(0))

export function vistaCascada(f: Filtro): VistaCascada {
  const nombreMes = mesCorto(`${f.mes}-01`)
  const cierreMes = DATOS.firma.cierres.find((c) => c.startsWith(f.mes)) ?? CORTE
  const rangoTxt = `${fecha(`${f.mes}-01`)} al ${fecha(cierreMes)} · MM CLP, dólares completos`
  const ms = (DATOS.movimientos as Movimiento[]).filter(
    (m) =>
      m.fecha.startsWith(f.mes) &&
      (f.familiaId === TODOS || m.familiaId === f.familiaId) &&
      (f.cuentaId === TODAS || m.cuentaId === f.cuentaId) &&
      m.estado !== 'diferencia_revision',
  )
  const abiertos = (DATOS.movimientos as Movimiento[]).filter(
    (m) => m.fecha.startsWith(f.mes) && m.estado === 'diferencia_revision' && (f.familiaId === TODOS || m.familiaId === f.familiaId) && (f.cuentaId === TODAS || m.cuentaId === f.cuentaId),
  )
  const monedas = [...new Set(ms.map((m) => m.moneda))].sort(ordenMoneda)
  const quien = f.cuentaId !== TODAS ? f.cuentaId : f.familiaId === TODOS ? 'la firma' : (DATOS.familias.find((x) => x.id === f.familiaId)?.nombre ?? 'el cliente')
  const titulos: string[] = []
  const bloques: BloqueCascada[] = monedas.map((mon) => {
    const g: Record<string, DecimalValue> = Object.fromEntries(PASOS.map((p) => [p.clave, new Decimal(0)]))
    for (const m of ms.filter((x) => x.moneda === mon)) {
      const k = GRUPO[m.tipo]
      if (k) g[k] = (g[k] ?? new Decimal(0)).plus(m.monto)
    }
    const neto = PASOS.reduce((t, p) => t.plus(g[p.clave] ?? 0), new Decimal(0))
    const carteras = carterasDe(f, mon)
    const cierre = carteras === null ? null : cajaCierre(carteras, mon, f.mes)
    const inicio = cierre === null ? null : cierre.minus(neto)
    // Cascada: posiciones acumuladas desde la caja al inicio (o desde cero si es por cuenta).
    let corre = inicio ?? new Decimal(0)
    const tramos: [DecimalValue, DecimalValue][] = []
    let escala = Decimal.max(corre.abs(), (cierre ?? neto).abs(), new Decimal(1))
    for (const p of PASOS) {
      const a = corre
      corre = corre.plus(g[p.clave] ?? 0)
      tramos.push([a, corre])
      escala = Decimal.max(escala, a.abs(), corre.abs())
    }
    const anchoDe = (v: DecimalValue) => (v.isZero() ? '0' : Decimal.max(0.5, v.abs().div(escala).times(100)).toFixed(1))
    const filas: FilaCascada[] = []
    const fmt = (v: DecimalValue, s = true) => importe(v, mon, s).replace(/ (MM CLP|USD|UF)$/, '')
    if (inicio !== null) filas.push({ label: `Caja al inicio · 1 ${nombreMes.split(' ')[0]}`, v: fmt(inicio, false), left: '0', width: Decimal.max(0.4, inicio.abs().div(escala).times(100)).toFixed(1), cls: 'total' })
    PASOS.forEach((p, i) => {
      const v = g[p.clave] ?? new Decimal(0)
      const [a, b] = tramos[i] ?? [new Decimal(0), new Decimal(0)]
      const lo = Decimal.min(a, b)
      filas.push({
        label: p.etiqueta,
        v: fmt(v),
        left: Decimal.max(0, lo.div(escala).times(100)).toFixed(1),
        width: anchoDe(v),
        cls: [p.cls, v.isZero() ? 'zero' : '', v.gt(0) ? 'up' : 'down'].filter(Boolean).join(' '),
      })
    })
    const fin = cierre ?? neto
    filas.push({
      label: cierre !== null ? `Caja al cierre · ${fecha(cierreMes)}` : 'Neto del período',
      v: cierre !== null ? fmt(cierre, false) : fmt(neto),
      left: '0',
      width: Decimal.max(0.4, fin.abs().div(escala).times(100)).toFixed(1),
      cls: 'total',
    })
    const pos = PASOS.map((p) => [p.etiqueta, g[p.clave] ?? new Decimal(0)] as const).filter(([, v]) => v.gt(0))
    const neg = PASOS.map((p) => [p.etiqueta, g[p.clave] ?? new Decimal(0)] as const).filter(([, v]) => v.lt(0))
    const lado = neto.gte(0) ? pos : neg
    const totalLado = lado.reduce((t, [, v]) => t.plus(v.abs()), new Decimal(0))
    const top = [...lado].sort((a, b) => b[1].abs().comparedTo(a[1].abs()))[0]
    const cola = top ? `: ${top[0].toLowerCase()} son el ${pct(top[1], totalLado)} % de lo que ${neto.gte(0) ? 'entró' : 'salió'}` : ''
    const etq = mon === 'CLP' ? 'MM CLP' : etiquetaMoneda(mon)
    titulos.push(
      inicio !== null && cierre !== null
        ? `la caja en ${etiquetaMoneda(mon)} ${neto.gte(0) ? 'pasó' : 'cayó'} de ${fmt(inicio, false)} a ${fmt(cierre, false)} ${etq} (${fmt(neto)})${cola}`
        : `el neto de ${quien} en ${etiquetaMoneda(mon)} es ${fmt(neto)} ${etq}${cola}`,
    )
    const notas = [
      inicio !== null
        ? `Caja al cierre: suma de la caja persistida de ${plural(carteras?.length ?? 0, 'cartera', 'carteras')} al ${fecha(cierreMes)}; la caja al inicio es ese saldo menos los movimientos del mes.`
        : 'La caja se lleva por cartera, no por cuenta: aquí va el neto de los movimientos de la cuenta.',
      'Lo por clasificar se muestra aparte y los filtros de la lista no lo cambian.',
    ]
    const ab = abiertos.filter((m) => m.moneda === mon)
    if (ab.length) notas.push(`No incluye ${plural(ab.length, 'compra sin salida de caja', 'compras sin salida de caja')} en la cartola.`)
    return { moneda: mon, titulo: `Flujo en ${etiquetaMoneda(mon)} · ${etq}`, filas, nota: notas.join(' ') }
  })
  const titulo = bloques.length === 0 ? `Sin movimientos en ${nombreMes}: la caja no se movió.` : `En ${nombreMes}, ${titulos.join('; ')}.`
  return { titulo, rango: rangoTxt, bloques, vacio: bloques.length === 0 ? `No hay movimientos de caja en ${nombreMes}.` : null }
}

