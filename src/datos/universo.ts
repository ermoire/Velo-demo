// Selectores base del BPO multi-firma: un resumen por firma y el total del universo, al corte de cada firma.
// Lee las 4 firmas (src/datos/firmas.ts). Importes con decimal.js; las pantallas solo dan formato (millones()).
//
//   resumenFirmas()          un ResumenFirma por firma, en el orden del catálogo
//   resumenFirma(id)
//   totalUniverso()          sumas del universo (familias, cuentas, cartolas, cierre, patrimonio)
//   familiasUniverso()       todas las familias/clientes con su firma (clave global firmaId/F01)
import { Decimal } from '@/varenne/decimal'
import { millones } from '@/varenne/formato'
import type { DatosApex } from '@/varenne/tipos'
import { claveGlobal, datosDe, FIRMAS, type FirmaCatalogo } from './firmas'

type Dec = InstanceType<typeof Decimal>
const D = (x: string | number | Dec) => new Decimal(x)

export interface Cartolas {
  /** Archivos esperados del período (saldos + movimientos por cuenta). */
  esperadas: number
  recibidas: number
  aTiempo: number
  tarde: number
  faltantes: number
}
export interface EstadoCierre {
  /** Cuentas-día al corte. */
  cuentasDia: number
  /** Candidatas a reconciled (veredicto que cuadra y sin espera de la firma). */
  conciliadas: number
  descuadran: number
  sinEvaluar: number
  /** Porcentaje conciliado (1 decimal, string). */
  avance: string
  estado: 'Conciliado' | 'En curso' | 'Con bloqueos'
}
export interface Patrimonio {
  /** Suma de las carteras en pesos, en CLP. */
  clp: string
  /** Suma de las carteras en dólares, en USD. */
  usd: string
  /** clp + usd × dólar observado del corte, en CLP (0 decimales). */
  totalClp: string
  /** totalClp ya formateado: «46.912,0 MM CLP». */
  totalMmClp: string
  /** Tipo de cambio usado (fx_rate_id), o null si la firma no tiene carteras en dólares. */
  fxRateId: string | null
}
export interface ResumenFirma {
  id: string
  nombre: string
  corto: string
  tipo: FirmaCatalogo['tipo']
  perimetro: FirmaCatalogo['perimetro']
  corte: string
  familias: number
  carteras: number
  cuentas: number
  posiciones: number
  cartolas: Cartolas
  cierre: EstadoCierre
  patrimonio: Patrimonio
  /** Ítems de cola abiertos (sin resueltos ni borradores) y los que esperan a la firma. */
  cola: { abiertos: number; esperanFirma: number }
}

function patrimonioDe(d: DatosApex): Patrimonio {
  const org = d.alcances.organizacion
  const clp = D(org?.monedas.find((m) => m.moneda === 'CLP')?.patrimonio ?? '0')
  const usd = D(org?.monedas.find((m) => m.moneda === 'USD')?.patrimonio ?? '0')
  const fx = d.tiposDeCambio.find((t) => t.par === 'USD/CLP' && t.fecha === d.firma.corte)
  const total = clp.plus(usd.times(fx?.valor ?? '0')).toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
  return { clp: clp.toFixed(0), usd: usd.toFixed(2), totalClp: total.toFixed(0), totalMmClp: millones(total.toFixed(0), 'CLP'), fxRateId: usd.isZero() ? null : (fx?.id ?? null) }
}

function cierreDe(d: DatosApex): EstadoCierre {
  const cds = d.cuentasDia
  const conciliadas = cds.filter((c) => c.estadoDato !== 'provisional').length
  const descuadran = cds.filter((c) => c.veredicto === 'DESCUADRA').length
  const sinEvaluar = cds.filter((c) => c.veredicto === 'SIN_EVALUAR').length
  const avance = cds.length === 0 ? '0.0' : D(conciliadas).div(cds.length).times(100).toDecimalPlaces(1, Decimal.ROUND_HALF_UP).toFixed(1)
  return { cuentasDia: cds.length, conciliadas, descuadran, sinEvaluar, avance, estado: conciliadas === cds.length ? 'Conciliado' : descuadran + sinEvaluar > 0 ? 'Con bloqueos' : 'En curso' }
}

function cartolasDe(d: DatosApex): Cartolas {
  const es = d.entregas.filter((e) => e.periodo === d.firma.periodo)
  const aTiempo = es.filter((e) => e.recepcion === 'a_tiempo').length
  const tarde = es.filter((e) => e.recepcion === 'tarde').length
  return { esperadas: es.length, recibidas: aTiempo + tarde, aTiempo, tarde, faltantes: es.filter((e) => e.recepcion === 'faltante').length }
}

export function resumenFirma(id: string): ResumenFirma {
  const f = FIRMAS.find((x) => x.id === id)
  if (!f) throw new Error(`Firma desconocida: ${id}`)
  const d = datosDe(id)
  const abiertos = d.cola.filter((i) => i.estado !== 'resuelto' && i.estado !== 'borrador')
  return {
    id,
    nombre: f.nombre,
    corto: f.corto,
    tipo: f.tipo,
    perimetro: f.perimetro,
    corte: d.firma.corte,
    familias: d.familias.length,
    carteras: d.carteras.length,
    cuentas: d.cuentas.length,
    posiciones: d.posiciones.length,
    cartolas: cartolasDe(d),
    cierre: cierreDe(d),
    patrimonio: patrimonioDe(d),
    cola: { abiertos: abiertos.length, esperanFirma: abiertos.filter((i) => i.espera === 'cliente').length },
  }
}

export const resumenFirmas = (): ResumenFirma[] => FIRMAS.map((f) => resumenFirma(f.id))

export interface TotalUniverso {
  firmas: number
  familias: number
  carteras: number
  cuentas: number
  cartolas: Cartolas
  cierre: Omit<EstadoCierre, 'estado'>
  patrimonio: { clp: string; usd: string; totalClp: string; totalMmClp: string }
  cola: { abiertos: number; esperanFirma: number }
}

export function totalUniverso(rs: readonly ResumenFirma[] = resumenFirmas()): TotalUniverso {
  const suma = (f: (r: ResumenFirma) => number) => rs.reduce((a, r) => a + f(r), 0)
  const sumaD = (f: (r: ResumenFirma) => string) => rs.reduce((a, r) => a.plus(f(r)), D(0))
  const cuentasDia = suma((r) => r.cierre.cuentasDia)
  const conciliadas = suma((r) => r.cierre.conciliadas)
  const total = sumaD((r) => r.patrimonio.totalClp)
  return {
    firmas: rs.length,
    familias: suma((r) => r.familias),
    carteras: suma((r) => r.carteras),
    cuentas: suma((r) => r.cuentas),
    cartolas: { esperadas: suma((r) => r.cartolas.esperadas), recibidas: suma((r) => r.cartolas.recibidas), aTiempo: suma((r) => r.cartolas.aTiempo), tarde: suma((r) => r.cartolas.tarde), faltantes: suma((r) => r.cartolas.faltantes) },
    cierre: { cuentasDia, conciliadas, descuadran: suma((r) => r.cierre.descuadran), sinEvaluar: suma((r) => r.cierre.sinEvaluar), avance: cuentasDia === 0 ? '0.0' : D(conciliadas).div(cuentasDia).times(100).toDecimalPlaces(1, Decimal.ROUND_HALF_UP).toFixed(1) },
    patrimonio: { clp: sumaD((r) => r.patrimonio.clp).toFixed(0), usd: sumaD((r) => r.patrimonio.usd).toFixed(2), totalClp: total.toFixed(0), totalMmClp: millones(total.toFixed(0), 'CLP') },
    cola: { abiertos: suma((r) => r.cola.abiertos), esperanFirma: suma((r) => r.cola.esperanFirma) },
  }
}

export interface FamiliaUniverso {
  clave: string // firmaId/F01
  firmaId: string
  firma: string
  familiaId: string
  nombre: string
  banqueroId: string
  carteras: number
  cuentas: number
}

/** Todas las familias (o clientes) del BPO, con su firma. */
export function familiasUniverso(): FamiliaUniverso[] {
  return FIRMAS.flatMap((f) => {
    const d = datosDe(f.id)
    return d.familias.map((x) => ({ clave: claveGlobal(f.id, x.id), firmaId: f.id, firma: f.nombre, familiaId: x.id, nombre: x.nombre, banqueroId: x.banqueroId, carteras: d.carteras.filter((c) => c.familiaId === x.id).length, cuentas: d.cuentas.filter((c) => c.familiaId === x.id).length }))
  })
}
