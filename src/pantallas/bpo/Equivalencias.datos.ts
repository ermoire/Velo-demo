// Equivalencias de las 4 firmas que atiende el BPO. Por firma: la cola de pendientes (ítems `mapping_required` y
// `mapping_ambiguous` de su cola), los registros afectados (sus movimientos del corte), el repositorio de reglas aprobadas
// (extra «operacion») y el repositorio ampliado (extra «equivalencias»: maestro, reemplazadas, por aprobar, exclusiones).
// Los ids (q-codigo, R-…, MOV-…) se repiten entre firmas: cada objeto lleva `firmaId` y `gkey = claveGlobal(firmaId, id)`.
import { FIRMAS, claveGlobal, datosDe, extraDe, nombreFirma, precargarExtras } from '@/datos/firmas'
import { decimalesDe, etiquetaMoneda, fecha, fechaHora, monto, numero } from '@/varenne/formato'
import type { DatosApex, ItemCola, Movimiento } from '@/varenne/tipos'
import { ANALISTA_ID, HEAD_ID } from '@/datos/vistas-bpo'
import { definirMapa } from '@/comp/sesion'

await Promise.all(FIRMAS.map((f) => precargarExtras(f.id, ['operacion', 'equivalencias'])))

export interface Efectos {
  canon: string
  dom: 'money' | 'assets'
  sign: 'preserve' | 'force_debit' | 'force_credit'
  instr: boolean | null
  cash: boolean | null
  fee: string
  price: boolean | null
}

export interface CasoCola {
  id: string
  gkey: string
  firmaId: string
  firma: string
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

interface ReglaOp {
  id: string
  custodioId: string
  clave: string
  descripcion: string
  canon: string
  signo: string
  instrumento: boolean
  caja: boolean
  comision: string
  precio: boolean
  vigenteDesde: string
  version: number
  hechos: number
  propuso: string
  aprobo: string
}
interface ItemOp {
  importe: { monto: string; moneda: string } | null
  efectos: { instrumento: boolean; caja: boolean; comision: string } | null
  reglasCandidatas: string[] | null
}
interface Operacion {
  reglasEquivalencia: ReglaOp[]
  items: Record<string, ItemOp | undefined>
}
interface ExtraEq {
  reglas: { id: string; tipo: string; custodioId: string; fuente: string; clave: string; descripcion: string; destino: string; vigenteDesde: string; version: number; movimientos: string[]; propuso: string; aprobo: string }[]
  reemplazadas: (Omit<ReglaOp, 'hechos'> & { vigenteHasta: string; reemplazadaPor: string })[]
  porAprobar: { id: string; tipo: string; custodioId: string; fuente: string; clave: string; descripcion: string; destino: string; vigenteDesde: string; version: number; altaId: string; propuso: string; evidencia: string; motivo: string; propuestaEn: string }[]
  exclusiones: { que: string; custodioId: string; motivo: string; regla: string; lote: string; registros: number; tipo: string }[]
}

const CERTEZA: Record<string, string> = { alta: 'alta', media: 'media', baja: 'baja', 'sin calibrar': 'sin calibrar' }

/** Lector de una firma: nombres y búsquedas sobre su DatosApex. */
function lector(d: DatosApex) {
  const persona = new Map(d.personas.map((p) => [p.id, p.nombre]))
  const custodio = new Map(d.custodios.map((c) => [c.id, c.nombre]))
  const familia = new Map(d.familias.map((f) => [f.id, f.nombre]))
  const cartera = new Map(d.carteras.map((c) => [c.id, c]))
  const cuenta = new Map(d.cuentas.map((c) => [c.id, c]))
  return {
    nombreDe: (id: string | null): string => (id === null ? '' : (persona.get(id) ?? id)),
    custodio: (id: string) => custodio.get(id) ?? id,
    familia: (id: string | null) => (id === null ? '—' : (familia.get(id) ?? id)),
    cartera: (id: string | null) => (id === null ? undefined : cartera.get(id)),
    cuenta: (id: string | null) => (id === null ? undefined : cuenta.get(id)),
  }
}

/** Nombres del equipo BPO (compartido por las 4 firmas). */
const equipo = lector(datosDe(FIRMAS[0]!.id))
export const PERSONA_SESION = equipo.nombreDe(ANALISTA_ID)
export const PERSONA_HEAD = equipo.nombreDe(HEAD_ID)

export interface ReglaVista {
  id: string
  gkey: string
  firmaId: string
  firma: string
  ty: string
  cus: string
  feedS: string
  key: string
  desc: string
  dst: string
  /** Solo reglas de tipo de movimiento: efectos. */
  sign?: string
  instr?: boolean
  cash?: boolean
  fee?: string
  price?: boolean
  vig: string
  hasta?: string
  ver: number
  facts: string
  movs: string[]
  maker: string
  checker: string
  hist: [string, string][]
  st: 'v' | 'r' | 'p'
  por?: string
  alta?: string
  ev?: string
  mot?: string
  /** Origen del repositorio: tx (operación), maestro, reemplazada o por aprobar. */
  fuente: 'tx' | 'maestro' | 'reemplazada' | 'porAprobar'
}

export interface Exclusion {
  gkey: string
  firmaId: string
  firma: string
  what: string
  cus: string
  why: string
  rule: string
  lot: string
  n: string
  type: string
}

export interface FirmaEq {
  id: string
  nombre: string
  corto: string
  corte: string
  casos: CasoCola[]
  reglas: ReglaVista[]
  exclusiones: Exclusion[]
  registrosEvaluados: number
  custodios: string[]
  familias: string[]
  destinosActivo: string[]
  destinosCuenta: string[]
  ejemploActivo: string
  ejemploCuenta: string
  /** Hechos del corte por id de movimiento. */
  hechos: (ids: readonly string[]) => { f: string; acc: string; cli: string; amt: string; src: string; st: string }[]
}

function construir(firmaId: string): FirmaEq {
  const f = FIRMAS.find((x) => x.id === firmaId)!
  const d = datosDe(firmaId)
  const op = extraDe<Operacion>(firmaId, 'operacion')
  const eq = extraDe<ExtraEq>(firmaId, 'equivalencias')
  const L = lector(d)
  const g = (id: string) => claveGlobal(firmaId, id)
  const prefijoDe = (clave: string): string => clave.replace(/\s*\*$/, '')
  const hechosGlosa = (custodioId: string, clave: string): string[] =>
    d.movimientos.filter((m) => m.custodioId === custodioId && m.estado !== 'sin_clasificar' && m.glosaOrigen.startsWith(prefijoDe(clave))).map((m) => m.id)
  const registrosDe = (glosa: string): Movimiento[] => d.movimientos.filter((m) => m.glosaOrigen === glosa && m.estado !== 'confirmado')
  const importeItem = (i: ItemCola): string => {
    const m = i.residual ?? op.items[i.codigo]?.importe ?? null
    return m ? `${numero(m.monto, decimalesDe(m.moneda), true)} ${etiquetaMoneda(m.moneda)}` : 'No aplica'
  }
  const candidatas = (i: ItemCola): [string, string][] => {
    const ids = op.items[i.codigo]?.reglasCandidatas ?? []
    return op.reglasEquivalencia.filter((r) => ids.includes(r.id)).map((r) => [`${r.id} · ${r.canon}`, `«${r.clave}» · vigente desde ${fecha(r.vigenteDesde)}`])
  }
  const casoDe = (i: ItemCola): CasoCola => {
    const cta = L.cuenta(i.cuentaId)
    const glosa = /«([^»]+)»/.exec(i.titulo)?.[1] ?? i.titulo
    const movs = registrosDe(glosa)
    const custodio = cta ? L.custodio(cta.custodioId) : 'Custodio por identificar'
    const ambigua = i.tipo === 'mapping_ambiguous'
    const moneda = cta?.moneda ?? 'CLP'
    const canon = i.propuesta?.texto ?? 'Por definir'
    const ef = op.items[i.codigo]?.efectos ?? null
    const filas: CasoCola['rows'] =
      movs.length > 0
        ? movs.map((m) => [
            fecha(m.fecha),
            L.cartera(m.carteraId)?.codigo ?? m.carteraId,
            L.familia(m.familiaId),
            `${monto(m.monto, m.moneda)} ${etiquetaMoneda(m.moneda)}`,
            `movimiento ${m.id} · ${L.custodio(m.custodioId)}`,
          ])
        : [[fecha(i.abiertoEn.slice(0, 10)), L.cartera(i.carteraId)?.codigo ?? '', L.familia(i.familiaId), importeItem(i), `cola ${i.codigo} · ${custodio}`]]
    return {
      id: i.codigo,
      gkey: g(i.codigo),
      firmaId,
      firma: f.corto,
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
      maker0: L.nombreDe(i.asignadoA),
      at: fechaHora(i.abiertoEn),
      sug: i.propuesta ? { lbl: canon, band: CERTEZA[i.propuesta.certeza] ?? i.propuesta.certeza, model: 'clasificador de glosas', expl: i.detalle } : undefined,
      matches: ambigua ? candidatas(i) : undefined,
      prop: { canon, dom: 'money', sign: 'preserve', instr: ef?.instrumento ?? false, cash: ef?.caja ?? true, fee: ef?.comision ?? 'No aplica', price: false },
      rows: filas,
      imp: [i.carteraId ? 1 : 0, 0, 0, 0],
      impNote: `La cuenta-día ${i.cuentaDia ?? i.codigo} de ${L.cartera(i.carteraId)?.nombre ?? 'la cartera'} (${f.nombre}) queda bloqueada hasta resolver este caso. Corte ${fecha(d.firma.corte)}.`,
      hist: i.actividad.map((a) => [`${a.que} · ${a.quien}`, fechaHora(a.en)] as [string, string]),
      codigoCola: i.codigo,
    }
  }
  const base = (id: string) => ({ id, gkey: g(id), firmaId, firma: f.corto })
  const tx: ReglaVista[] = op.reglasEquivalencia.map((r) => ({
    ...base(r.id),
    ty: 'transaction_type',
    cus: L.custodio(r.custodioId),
    feedS: 'movimientos',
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
    maker: L.nombreDe(r.propuso),
    checker: L.nombreDe(r.aprobo),
    hist: [
      [`${L.nombreDe(r.propuso)} propuso la equivalencia`, fecha(r.vigenteDesde)],
      [`${L.nombreDe(r.aprobo)} aprobó la equivalencia · cuatro ojos`, fecha(r.vigenteDesde)],
    ],
    st: 'v',
    fuente: 'tx',
  }))
  const reemp: ReglaVista[] = eq.reemplazadas.map((r) => ({
    ...base(r.id),
    ty: 'transaction_type',
    cus: L.custodio(r.custodioId),
    feedS: 'movimientos',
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
    facts: '0',
    movs: [],
    por: r.reemplazadaPor,
    maker: r.propuso === 'Importación' ? 'Importación' : L.nombreDe(r.propuso),
    checker: L.nombreDe(r.aprobo),
    hist: [
      ['Importada del sistema anterior como propuesta', fecha(r.vigenteDesde)],
      [`Aprobada por ${L.nombreDe(r.aprobo)}`, fecha(r.vigenteDesde)],
      [`Reemplazada por ${r.reemplazadaPor} desde el día siguiente al ${fecha(r.vigenteHasta)}; las corridas anteriores se siguen explicando con esta versión`, fecha(r.vigenteHasta)],
    ],
    st: 'r',
    fuente: 'reemplazada',
  }))
  const maestro: ReglaVista[] = eq.reglas.map((r) => ({
    ...base(r.id),
    ty: r.tipo,
    cus: L.custodio(r.custodioId),
    feedS: r.fuente,
    key: r.clave,
    desc: r.descripcion,
    dst: r.destino,
    vig: r.vigenteDesde,
    ver: r.version,
    facts: String(r.movimientos.length),
    movs: r.movimientos,
    maker: L.nombreDe(r.propuso),
    checker: L.nombreDe(r.aprobo),
    hist: [
      [`${L.nombreDe(r.propuso)} propuso la equivalencia`, fecha(r.vigenteDesde)],
      [`${L.nombreDe(r.aprobo)} aprobó la equivalencia · cuatro ojos`, fecha(r.vigenteDesde)],
    ],
    st: 'v',
    fuente: 'maestro',
  }))
  const porAprobar: ReglaVista[] = eq.porAprobar.map((r) => ({
    ...base(r.id),
    ty: r.tipo,
    cus: L.custodio(r.custodioId),
    feedS: r.fuente,
    key: r.clave,
    desc: r.descripcion,
    dst: r.destino,
    vig: r.vigenteDesde,
    ver: r.version,
    facts: '0',
    movs: [],
    alta: r.altaId,
    maker: L.nombreDe(r.propuso),
    checker: '—',
    ev: r.evidencia,
    mot: r.motivo,
    hist: [
      [`${L.nombreDe(r.propuso)} propuso la equivalencia junto con el alta ${r.altaId} · evidencia: ${r.evidencia}`, r.propuestaEn],
      ['Queda por aprobar por otra persona (cuatro ojos)', r.propuestaEn],
    ],
    st: 'p',
    fuente: 'porAprobar',
  }))
  const reglas = [...porAprobar, ...tx.flatMap((r) => [r, ...reemp.filter((x) => x.por === r.id)]), ...maestro]
  const exclusiones: Exclusion[] = eq.exclusiones.map((x, k) => ({
    gkey: g(`EXC-${k}`),
    firmaId,
    firma: f.corto,
    what: x.que,
    cus: L.custodio(x.custodioId),
    why: x.motivo,
    rule: x.regla,
    lot: x.lote,
    n: String(x.registros),
    type: x.tipo,
  }))
  return {
    id: firmaId,
    nombre: f.nombre,
    corto: f.corto,
    corte: d.firma.corte,
    casos: d.cola.filter((i) => (i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous') && i.estado !== 'resuelto').map(casoDe),
    reglas,
    exclusiones,
    registrosEvaluados: d.movimientos.length,
    custodios: d.custodios.map((c) => c.nombre),
    familias: d.familias.map((x) => x.nombre),
    destinosActivo: d.instrumentos.map((i) => `${i.nemotecnico ?? i.id} · ${i.nombre}`),
    destinosCuenta: d.carteras.map((c) => `${c.codigo} · ${c.nombre}`),
    ejemploActivo: d.instrumentos[0]?.nemotecnico ?? d.instrumentos[0]?.id ?? '',
    ejemploCuenta: d.cuentas[0]?.referencia ?? '',
    hechos: (ids) => {
      const set = new Set(ids)
      return d.movimientos
        .filter((m) => set.has(m.id))
        .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.id < b.id ? 1 : -1))
        .map((m) => ({
          f: fecha(m.fecha),
          acc: L.cartera(m.carteraId)?.codigo ?? m.carteraId,
          cli: L.familia(m.familiaId),
          amt: `${monto(m.monto, m.moneda)} ${etiquetaMoneda(m.moneda)}`,
          src: `${m.id} · ${m.glosaOrigen}`,
          st: m.estado === 'confirmado' ? 'Confirmado' : 'Por confirmar',
        }))
    },
  }
}

const POR_FIRMA: ReadonlyMap<string, FirmaEq> = new Map(FIRMAS.map((f) => [f.id, construir(f.id)]))
export const firmaEq = (id: string): FirmaEq => POR_FIRMA.get(id)!
export const ID_FIRMAS = FIRMAS.map((f) => f.id)
export { nombreFirma }

/** Corte común de las firmas. */
export const CORTE_ROTULO = fecha(firmaEq(ID_FIRMAS[0]!).corte)
export const META = `Corte ${CORTE_ROTULO} · cómo se traduce cada texto de los archivos al maestro y qué falta aprobar`

// ───────────────────────── decisiones de la sesión (cuatro ojos) ─────────────────────────

export type EstadoCaso = 'sin' | 'amb' | 'prop' | 'alta' | 'apr' | 'rej' | 'cli'
export interface DecisionCaso {
  st: EstadoCaso
  /** Quien propuso (nombre) y quien decidió (nombre). */
  maker?: string
  by?: string
  motivo?: string
  /** Texto del aviso en la pantalla (vnote) mientras sea la última acción. */
  nota?: string
  en: number
}

/** Estado vigente de un caso: el de la sesión o el que trae la cola. */
export const estadoCaso = (x: CasoCola, dec: Readonly<Record<string, DecisionCaso>>): EstadoCaso => dec[x.gkey]?.st ?? x.base
/** Quien propuso: el de la sesión (si alguien propuso aquí) o el asignado en la cola. */
export const makerCaso = (x: CasoCola, dec: Readonly<Record<string, DecisionCaso>>): string => dec[x.gkey]?.maker ?? x.maker0

/** Cuatro ojos: quien propone no aprueba; solo el Head del BPO aprueba o rechaza. */
export function puedeDecidir(rol: 'asis' | 'head', yo: string, maker: string): { ok: boolean; motivo: string } {
  if (maker === yo) return { ok: false, motivo: 'Quien propone no aprueba: la decide otra persona (cuatro ojos)' }
  if (rol !== 'head') return { ok: false, motivo: 'La aprueba el Head del BPO' }
  return { ok: true, motivo: '' }
}

export interface Cifras {
  sinResolver: number
  afectados: number
  cartolas: number
  evaluados: number
  esperanCola: number
  porTipo: { a: number; b: number; c: number }
}
/** Cifras de la cabecera (conteos de registros, no montos), recalculadas con lo decidido en la sesión. */
export function cifras(casos: readonly CasoCola[], dec: Readonly<Record<string, DecisionCaso>>, firmas: readonly string[]): Cifras {
  const abiertos = casos.filter((x) => estadoCaso(x, dec) !== 'apr')
  const suma = (xs: readonly CasoCola[]) => xs.reduce((a, x) => a + x.regs, 0)
  return {
    sinResolver: abiertos.length,
    afectados: suma(abiertos),
    cartolas: abiertos.reduce((a, x) => a + x.carts, 0),
    evaluados: firmas.reduce((a, id) => a + firmaEq(id).registrosEvaluados, 0),
    esperanCola: casos.filter((x) => ['prop', 'alta'].includes(estadoCaso(x, dec))).length,
    porTipo: { a: suma(abiertos.filter((x) => x.caso === 'A')), b: suma(abiertos.filter((x) => x.caso === 'B')), c: suma(abiertos.filter((x) => x.caso === 'C')) },
  }
}

/** Regla creada a mano en la sesión (o corrección de una vigente). */
export interface ReglaManual {
  id: string
  firmaId: string
  ty: string
  cus: string
  key: string
  desc: string
  dst: string
  sign: string
  vig: string
  scope: string
  ev: string
  mot: string
  st: 'p' | 'v' | 'x'
  maker: string
  checker?: string
  /** Regla vigente que corrige (versión nueva), si viene de «Proponer corrección». */
  corrige?: string
  hist: [string, string][]
  nota?: string
  en: number
}
/** Siguiente id manual de una firma: R-M01, R-M02… (los retirados no se reutilizan dentro de la sesión). */
export function siguienteManual(firmaId: string, man: Readonly<Record<string, ReglaManual>>): string {
  const usados = Object.values(man)
    .filter((m) => m.firmaId === firmaId)
    .map((m) => Number(m.id.replace(/\D/g, '')))
  return `R-M${String((usados.length ? Math.max(...usados) : 0) + 1).padStart(2, '0')}`
}

/** Decisión sobre una regla del repositorio que esperaba aprobación (no manual). */
export interface DecisionRegla {
  st: 'v' | 'x'
  by: string
  motivo?: string
  nota?: string
  en: number
}

// ───────────────────────── claves de la sesión (solo /bpo/equivalencias) ─────────────────────────
/** Por gkey de caso de la cola. */
export const EQ_CASOS = definirMapa<DecisionCaso>('bpo.equivalencias.casos')
/** Por claveGlobal(firmaId, «R-M01»). */
export const EQ_MANUALES = definirMapa<ReglaManual>('bpo.equivalencias.manuales')
/** Por gkey de regla del repositorio que esperaba aprobación. */
export const EQ_REGLAS = definirMapa<DecisionRegla>('bpo.equivalencias.reglas')
export const CLAVES_EQ = [EQ_CASOS.clave, EQ_MANUALES.clave, EQ_REGLAS.clave]
