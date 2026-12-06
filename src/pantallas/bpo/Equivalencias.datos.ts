// Equivalencias · cola de pendientes leída de Quillay Patrimonial. Los casos son los ítems `mapping_required` y
// `mapping_ambiguous` de la cola del equipo; los registros afectados salen de los movimientos del corte.
// El repositorio de reglas aprobadas, los efectos propuestos y el importe de cada caso salen de src/datos/operacion.
import { DATOS, cartera, cuenta, nombreCartera, nombreCustodio, nombreFamilia, persona } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, fechaHora, monto } from '@/varenne/formato'
import { SIN_DATO } from '@/datos/vistas'
import type { ItemCola, Movimiento } from '@/varenne/tipos'
import { REGLAS_EQUIVALENCIA, importeItem, itemOperacion } from '@/datos/operacion'
import EQ from '@/datos/extra/equivalencias.json'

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
const prefijoDe = (clave: string): string => clave.replace(/\s*\*$/, '')
/** Movimientos del corte que resolvió una regla de tipo de movimiento (glosa que empieza con su llave). */
const hechosGlosa = (custodioId: string, clave: string): string[] =>
  DATOS.movimientos
    .filter((m) => m.custodioId === custodioId && m.estado !== 'sin_clasificar' && m.glosaOrigen.startsWith(prefijoDe(clave)))
    .map((m) => m.id)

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
  movs: hechosGlosa(r.custodioId, r.clave),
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
      ? { lbl: canon, band: CERTEZA[i.propuesta.certeza] ?? i.propuesta.certeza, model: 'clasificador de glosas', expl: i.detalle }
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

// ───────── repositorio ampliado (src/datos/extra/equivalencias.json · scripts/generar-equivalencias.mjs) ─────────

/** Reglas vigentes de activo, cuenta y moneda: el texto del custodio y su destino en el maestro de varenne. */
export const REGLAS_MAESTRO = EQ.reglas.map((r) => ({
  id: r.id,
  ty: r.tipo,
  cus: nombreCustodio(r.custodioId),
  feedS: r.fuente,
  key: r.clave,
  desc: r.descripcion,
  dst: r.destino,
  vig: r.vigenteDesde,
  ver: r.version,
  facts: String(r.movimientos.length),
  movs: r.movimientos,
  maker: nombreDe(r.propuso),
  checker: nombreDe(r.aprobo),
  hist: [
    [`${nombreDe(r.propuso)} propuso la equivalencia`, fecha(r.vigenteDesde)],
    [`${nombreDe(r.aprobo)} aprobó la equivalencia · cuatro ojos`, fecha(r.vigenteDesde)],
  ] as [string, string][],
}))

/** Versiones reemplazadas: se conservan para explicar las corridas anteriores (R11). */
export const REGLAS_REEMPLAZADAS = EQ.reemplazadas.map((r) => ({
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
  hasta: r.vigenteHasta,
  ver: r.version,
  por: r.reemplazadaPor,
  maker: r.propuso === 'Importación' ? 'Importación' : nombreDe(r.propuso),
  checker: nombreDe(r.aprobo),
  hist: [
    ['Importada del sistema anterior como propuesta', fecha(r.vigenteDesde)],
    [`Aprobada por ${nombreDe(r.aprobo)}`, fecha(r.vigenteDesde)],
    [`Reemplazada por ${r.reemplazadaPor} desde el día siguiente al ${fecha(r.vigenteHasta)}; las corridas anteriores se siguen explicando con esta versión`, fecha(r.vigenteHasta)],
  ] as [string, string][],
}))

/** Reglas propuestas que esperan a otra persona (altas de activos que llegan en un archivo). */
export const REGLAS_POR_APROBAR = EQ.porAprobar.map((r) => ({
  id: r.id,
  ty: r.tipo,
  cus: nombreCustodio(r.custodioId),
  feedS: r.fuente,
  key: r.clave,
  desc: r.descripcion,
  dst: r.destino,
  vig: r.vigenteDesde,
  ver: r.version,
  alta: r.altaId,
  maker: nombreDe(r.propuso),
  ev: r.evidencia,
  mot: r.motivo,
  hist: [
    [`${nombreDe(r.propuso)} propuso la equivalencia junto con el alta ${r.altaId} · evidencia: ${r.evidencia}`, r.propuestaEn],
    ['Queda por aprobar por otra persona (cuatro ojos)', r.propuestaEn],
  ] as [string, string][],
}))

/** Registros dejados fuera del lote, con su motivo, la regla o parámetro y el lote (R13). */
export const EXCLUSIONES = EQ.exclusiones.map((x) => ({
  what: x.que,
  cus: nombreCustodio(x.custodioId),
  why: x.motivo,
  rule: x.regla,
  lot: x.lote,
  n: String(x.registros),
  type: x.tipo,
}))

/** Hechos del corte que resolvió una regla: fecha, cartera, cliente, importe y estado. */
export function filasHechos(ids: readonly string[]): { f: string; acc: string; cli: string; amt: string; src: string; st: string }[] {
  const set = new Set(ids)
  return DATOS.movimientos
    .filter((m) => set.has(m.id))
    .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.id < b.id ? 1 : -1))
    .map((m) => ({
      f: fecha(m.fecha),
      acc: cartera(m.carteraId)?.codigo ?? m.carteraId,
      cli: nombreFamilia(m.familiaId),
      amt: `${monto(m.monto, m.moneda)} ${etiquetaMoneda(m.moneda)}`,
      src: `${m.id} · ${m.glosaOrigen}`,
      st: m.estado === 'confirmado' ? 'Confirmado' : 'Por confirmar',
    }))
}
