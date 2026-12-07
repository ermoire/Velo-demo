// Equivalencias · cola de pendientes leída de Quillay Patrimonial. Los casos son los ítems `mapping_required` y
// `mapping_ambiguous` de la cola del equipo; los registros afectados salen de los movimientos del corte.
// El repositorio de reglas aprobadas, los efectos propuestos y el importe de cada caso salen de src/datos/operacion.
import { DATOS, cartera, cuenta, nombreCartera, nombreCustodio, nombreFamilia, persona } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, fechaHora, monto } from '@/varenne/formato'
import { SIN_DATO } from '@/datos/vistas'
import type { ItemCola, Movimiento } from '@/varenne/tipos'
import { REGLAS_EQUIVALENCIA, importeItem, itemOperacion } from '@/datos/operacion'

export interface Efectos {
  canon: string
  dom: 'money' | 'assets'
  sign: 'preserve' | 'force_debit' | 'force_credit'
  /** El generador solo persistió el tipo canónico: los demás efectos quedan sin dato (null). */
  instr: boolean | null
  cash: boolean | null
  fee: string
  price: boolean | null
}

export interface CasoCola {
  id: string
  caso: 'A' | 'B' | 'C'
  type: 'transaction_type'
  cus: string
  info: string
  feed: string
  keyCols: string
  key: string
  desc: string
  ccy: string
  regs: number
  carts: number
  match: number
  base: 'sin' | 'amb' | 'cli' | 'prop'
  maker0: string
  at: string
  sug?: { lbl: string; band: string; model: string; expl: string }
  matches?: [string, string][]
  prop: Efectos
  rows: [string, string, string, string, string][]
  imp: [number, number, number, number]
  impNote: string
  hist: [string, string][]
  codigoCola: string
}

const CERTEZA: Record<string, string> = { alta: 'alta', media: 'media', baja: 'baja', 'sin calibrar': 'sin calibrar' }

const nombreDe = (id: string | null): string => (id === null ? '' : (persona(id)?.nombre ?? id))

function registrosDe(glosa: string): Movimiento[] {
  return DATOS.movimientos.filter((m) => m.glosaOrigen === glosa && m.estado !== 'confirmado')
}

/** Reglas vigentes que calzan con la glosa de un caso ambiguo: «EQ-ATL-DIV-01 · Dividendo en efectivo». */
function candidatas(i: ItemCola): [string, string][] {
  const ids = itemOperacion(i.codigo)?.reglasCandidatas ?? []
  return REGLAS_EQUIVALENCIA.filter((r) => ids.includes(r.id)).map((r) => [`${r.id} · ${r.canon}`, `«${r.clave}» · vigente desde ${fecha(r.vigenteDesde)}`])
}

/** Repositorio de reglas aprobadas (append-only, con vigencia). */
export const REGLAS = REGLAS_EQUIVALENCIA.map((r) => ({
  id: r.id,
  ty: 'transaction_type',
  cus: nombreCustodio(r.custodioId),
  key: r.clave,
  desc: r.descripcion,
  dst: r.canon,
  sign: r.signo,
  instr: r.instrumento,
  cash: r.caja,
  fee: r.comision,
  price: r.precio,
  vig: r.vigenteDesde,
  ver: r.version,
  facts: String(r.hechos),
  maker: nombreDe(r.propuso),
  checker: nombreDe(r.aprobo),
  hist: [
    [`${nombreDe(r.propuso)} propuso la equivalencia`, fecha(r.vigenteDesde)],
    [`${nombreDe(r.aprobo)} aprobó la equivalencia · cuatro ojos`, fecha(r.vigenteDesde)],
  ] as [string, string][],
}))

function casoDe(i: ItemCola): CasoCola {
  const cta = i.cuentaId ? cuenta(i.cuentaId) : undefined
  const glosa = /«([^»]+)»/.exec(i.titulo)?.[1] ?? i.titulo
  const movs = registrosDe(glosa)
  const custodio = cta ? nombreCustodio(cta.custodioId) : SIN_DATO
  const ambigua = i.tipo === 'mapping_ambiguous'
  const moneda = cta?.moneda ?? 'CLP'
  const canon = i.propuesta?.texto ?? 'Por definir'
  const ef = itemOperacion(i.codigo)?.efectos ?? null
  const filas: CasoCola['rows'] =
    movs.length > 0
      ? movs.map((m) => [
          fecha(m.fecha),
          cartera(m.carteraId)?.codigo ?? m.carteraId,
          nombreFamilia(m.familiaId),
          `${monto(m.monto, m.moneda)} ${etiquetaMoneda(m.moneda)}`,
          `movimiento ${m.id} · ${nombreCustodio(m.custodioId)}`,
        ])
      : [[fecha(i.abiertoEn.slice(0, 10)), cartera(i.carteraId ?? '')?.codigo ?? '', nombreFamilia(i.familiaId), importeItem(i), `cola ${i.codigo} · ${custodio}`]]
  return {
    id: i.codigo,
    caso: 'C',
    type: 'transaction_type',
    cus: custodio,
    info: 'Movimientos',
    feed: `${custodio} · movimientos`,
    keyCols: 'GLOSA',
    key: glosa,
    desc: movs[0] ? `${movs[0].glosaOrigen} · ${monto(movs[0].monto, movs[0].moneda)} ${etiquetaMoneda(movs[0].moneda)}` : glosa,
    ccy: etiquetaMoneda(moneda),
    regs: Math.max(movs.length, 1),
    carts: i.carteraId ? 1 : 0,
    match: ambigua ? 2 : 0,
    base: ambigua ? 'amb' : i.estado === 'esperando_cliente' ? 'cli' : 'sin',
    maker0: nombreDe(i.asignadoA),
    at: fechaHora(i.abiertoEn),
    sug: i.propuesta
      ? { lbl: canon, band: CERTEZA[i.propuesta.certeza] ?? i.propuesta.certeza, model: 'Propuesta de varenne', expl: i.detalle }
      : undefined,
    matches: ambigua ? candidatas(i) : undefined,
    prop: { canon, dom: 'money', sign: 'preserve', instr: ef?.instrumento ?? false, cash: ef?.caja ?? true, fee: ef?.comision ?? 'No aplica', price: false },
    rows: filas,
    imp: [i.carteraId ? 1 : 0, 0, 0, 0],
    impNote: `La cuenta-día ${i.cuentaDia ?? SIN_DATO} de ${nombreCartera(i.carteraId)} queda bloqueada hasta resolver este caso. Corte ${fecha(DATOS.firma.corte)}.`,
    hist: i.actividad.map((a) => [`${a.que} · ${a.quien}`, fechaHora(a.en)] as [string, string]),
    codigoCola: i.codigo,
  }
}

export const COLA_CASOS: CasoCola[] = DATOS.cola
  .filter((i) => (i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous') && i.estado !== 'resuelto')
  .map(casoDe)

/** Registros evaluados en el corte (todos los movimientos de Quillay). */
export const REGISTROS_EVALUADOS = DATOS.movimientos.length
export const REGISTROS_SIN_RESOLVER = DATOS.movimientos.filter((m) => m.estado === 'sin_clasificar').length
export const CORTE_ROTULO = fecha(DATOS.firma.corte)
export const PERSONA_SESION = nombreDe('P-01')
export const PERSONA_HEAD = nombreDe('P-02')
export const META = `Corte ${CORTE_ROTULO} · cómo se traduce cada texto de los archivos al maestro y qué falta aprobar`
