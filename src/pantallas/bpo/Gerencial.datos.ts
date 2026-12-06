// Datos del Monitor de la operación (Head del BPO), multi-cliente: las 4 firmas que atiende el BPO.
// Con «Todos los clientes» se ve el bosque (una fila por firma, totales del universo); con una firma, sus familias.
// Cada función recibe la Vista (contextos de las firmas visibles + cambios de la sesión sobre la cola) y solo
// busca, filtra, cuenta y da formato: los importes llegan calculados (datos de cada firma, src/datos/universo.ts).
// Ids locales (F01, CD-…, INC-…) se repiten entre firmas: aquí todo id que sale es una clave global firma/id.
import { fecha, fechaHora, numero } from '@/varenne/formato'
import type { CuentaDia, Entrega, ItemCola, PrecioAlCorte, ResultadoControl, Veredicto } from '@/varenne/tipos'
import { colaConSesion, ctxBpo, ctxDeClave, ctxsBpo, type CtxBpo, type SesionCola } from '@/datos/bpo-contexto'
import { resumenFirma, totalUniverso } from '@/datos/universo'
import { FIRMAS } from '@/datos/firmas'
import { definirMapa } from '@/comp/sesion'
import { ANALISTA_ID, ETAPAS, ETIQUETA_ESTADO_ITEM, ETIQUETA_TIPO_ARCHIVO, ETIQUETA_VEREDICTO, TIPOS_EQUIVALENCIA, TIPOS_PRECIO, cuadra, dia, hora } from '@/datos/vistas-bpo'

export type Tono = 'ok' | 'warn' | 'err' | 'run' | ''

const n = (x: number) => numero(String(x))
const par = (a: number, b: number) => `${n(a)} de ${n(b)}`
/** Ancho de barra para un conteo sobre su total: solo presentación. */
const ancho = (a: number, b: number) => `${b === 0 ? 0 : Math.round((a / b) * 100)}%`

// ───────────────────────── vista y sesión ─────────────────────────

/** Familia (clave global) reasignada a una persona del equipo desde «Reasignar cartera». Solo la lee el Monitor. */
export interface CarteraReasignada {
  personaId: string
  en: number
}
export const CARTERAS_REASIGNADAS = definirMapa<CarteraReasignada>('bpo.gerencial.carteras')

export interface Vista {
  xs: CtxBpo[]
  s: SesionCola
  /** Más de una firma visible: las filas por familia se agrupan por firma. */
  varias: boolean
}
export const vista = (firmaIds: readonly string[], s: SesionCola = {}): Vista => {
  const xs = ctxsBpo(firmaIds)
  return { xs, s, varias: xs.length > 1 }
}

const COLA = new WeakMap<object, Map<string, ItemCola[]>>()
/** Cola de la firma con los cambios de la sesión (memo por objeto de sesión). */
function cola(v: Vista, x: CtxBpo): ItemCola[] {
  let m = COLA.get(v.s)
  if (!m) {
    m = new Map()
    COLA.set(v.s, m)
  }
  let c = m.get(x.firmaId)
  if (!c) {
    c = colaConSesion(x, v.s)
    m.set(x.firmaId, c)
  }
  return c
}
const abiertos = (v: Vista, x: CtxBpo) => cola(v, x).filter((i) => i.ownerSide === 'bpo' && i.estado !== 'resuelto' && i.estado !== 'borrador')
const porAprobar = (v: Vista, x: CtxBpo) => abiertos(v, x).filter((i) => i.estado === 'esperando_aprobacion')
const todos = <T>(v: Vista, f: (x: CtxBpo) => T[]): T[] => v.xs.flatMap(f)

/** «Familia Arancibia» o, con varias firmas, «Familia Arancibia · Arrayán». */
const nombreFam = (v: Vista, x: CtxBpo, fid: string | null) => `${x.nombreFamilia(fid)}${v.varias ? ` · ${x.firma.corto}` : ''}`

/** Enlace a /bpo/conciliacion con los mismos filtros (cliente, familia, cuenta). */
export function urlConciliacion(firmaId: string, familiaId: string | null, cuentaId: string | null): string {
  const q = new URLSearchParams({ cliente: firmaId })
  if (familiaId) q.set('familia', familiaId)
  if (cuentaId) q.set('cuenta', cuentaId)
  return `/bpo/conciliacion?${q.toString()}`
}

// ───────────────────────── bosque: las firmas ─────────────────────────

export interface TileFirma {
  id: string
  nombre: string
  tipo: string
  familias: string
  cuadran: string
  avance: string
  patrimonio: string
  abiertos: string
  porAprobar: number
  tono: Tono
  estado: string
}
export function firmasVisibles(v: Vista): TileFirma[] {
  return v.xs.map((x) => {
    const r = resumenFirma(x.firmaId)
    const k = x.conteoCuadre()
    const ab = abiertos(v, x).length
    const pa = porAprobar(v, x).length
    const tono: Tono = k.noCuadran > 0 ? 'err' : k.porRevisar > 0 || pa > 0 ? 'warn' : 'ok'
    return {
      id: x.firmaId,
      nombre: x.firma.nombre,
      tipo: x.firma.tipo === 'wealth_manager' ? 'Wealth manager' : 'Family office',
      familias: `${n(r.familias)} ${x.firma.perimetro.plural} · ${n(r.cuentas)} cuentas`,
      cuadran: par(k.cuadran, k.total),
      avance: `${numero(r.cierre.avance, 1)}\u00a0%`,
      patrimonio: r.patrimonio.totalMmClp,
      abiertos: `${n(ab)} ${ab === 1 ? 'caso abierto' : 'casos abiertos'}`,
      porAprobar: pa,
      tono,
      estado: k.noCuadran > 0 ? `${n(k.noCuadran)} no cuadran` : k.porRevisar > 0 ? `${n(k.porRevisar)} sin evaluar` : 'Al día',
    }
  })
}
/** Totales del universo (las 4 firmas); patrimonio sumado con decimal.js en src/datos/universo.ts. */
export function totalBosque(v: Vista): { familias: string; cuentas: string; patrimonio: string; abiertos: string } {
  const t = totalUniverso()
  const ab = v.xs.reduce((s, x) => s + abiertos(v, x).length, 0)
  return { familias: `${n(t.familias)} familias y clientes`, cuentas: `${n(t.cuentas)} cuentas`, patrimonio: t.patrimonio.totalMmClp, abiertos: `${n(ab)} casos abiertos` }
}

// ───────────────────────── clientes (familias o firmas) ─────────────────────────

export interface Cliente {
  id: string
  firmaId: string
  esFirma: boolean
  n: string
  an: string
  p: number
  m: string
  mc: Tono
  s: string
  sc: Tono
  pr: string
  pc: Tono
  e: string
  ec: Tono
  d0: string
  chip: string
  st: string
  risk: boolean
}

function filaCliente(v: Vista, x: CtxBpo, fid: string | null): Cliente {
  const cds = x.d.cuentasDia.filter((c) => fid === null || c.familiaId === fid)
  const ents = fid === null ? x.d.entregas : x.entregasDeFamilia(fid)
  const items = abiertos(v, x).filter((i) => fid === null || i.familiaId === fid)
  const eq = items.filter((i) => TIPOS_EQUIVALENCIA.includes(i.tipo)).length
  const pre = items.filter((i) => TIPOS_PRECIO.includes(i.tipo)).length
  const faltan = ents.filter((e) => e.recepcion === 'faltante').length
  const tardes = ents.filter((e) => e.recepcion === 'tarde').length
  const sinCuadrar = cds.filter((c) => !cuadra(c.veredicto)).length
  const riesgo = sinCuadrar > 0
  return {
    id: fid === null ? x.firmaId : x.clave(fid),
    firmaId: x.firmaId,
    esFirma: fid === null,
    n: fid === null ? x.firma.nombre : x.nombreFamilia(fid),
    an: fid === null ? `${n(x.d.familias.length)} ${x.firma.perimetro.plural}` : `${x.banqueroDe(fid)}${v.varias ? ` · ${x.firma.corto}` : ''}`,
    p: fid === null ? x.d.carteras.length : x.cantidadCarteras(fid),
    m: faltan > 0 ? `${n(faltan)} sin recibir` : 'Al día',
    mc: faltan > 0 ? 'err' : 'ok',
    s: tardes > 0 ? `${n(tardes)} con retraso` : 'Al día',
    sc: tardes > 0 ? 'warn' : 'ok',
    pr: pre > 0 ? `${n(pre)} con alerta` : 'Al día',
    pc: pre > 0 ? 'warn' : 'ok',
    e: eq > 0 ? `${n(eq)} sin resolver` : 'Al día',
    ec: eq > 0 ? 'warn' : 'ok',
    d0: par(cds.length - sinCuadrar, cds.length),
    chip: riesgo ? 'chip-err' : items.length > 0 ? 'chip-warn' : 'chip-ok',
    st: riesgo ? 'En riesgo' : items.length > 0 ? 'Atento' : 'Al día',
    risk: riesgo,
  }
}

/** Con varias firmas: una fila por firma (el bosque). Con una: una por familia. */
export function clientes(v: Vista): Cliente[] {
  return v.varias ? v.xs.map((x) => filaCliente(v, x, null)) : todos(v, (x) => x.d.familias.map((f) => filaCliente(v, x, f.id)))
}
/** Una familia por clave global (para el panel), aunque la vista sea de varias firmas. */
export function clienteDe(v: Vista, clave: string): Cliente | null {
  const k = ctxDeClave(clave)
  return k && k.ctx.familia(k.id) ? filaCliente(v, k.ctx, k.id) : null
}
/** Familias de las firmas visibles, agrupadas por firma (selector «Familia»). */
export function opcionesFamilia(v: Vista): { firma: string; familias: { id: string; nombre: string }[] }[] {
  return v.xs.map((x) => ({ firma: x.firma.nombre, familias: x.d.familias.map((f) => ({ id: x.clave(f.id), nombre: f.nombre })) }))
}
/** Custodios de las firmas visibles, sin repetir. */
export function opcionesCustodio(v: Vista): { id: string; nombre: string }[] {
  const m = new Map<string, string>()
  for (const x of v.xs) for (const c of x.d.custodios) if (!m.has(c.id)) m.set(c.id, c.nombre)
  return [...m.entries()].map(([id, nombre]) => ({ id, nombre }))
}

// ───────────────────────── ítems (casos abiertos) ─────────────────────────

export interface Caso {
  id: string
  codigo: string
  firmaId: string
  nodes: string[]
  cli: string
  cliN: string
  familiaId: string | null
  cuentaId: string | null
  cdId: string | null
  top: string
  bottom: string
  causa: string
  regla: string
  imp: string
  vence: string
  vCls: string
  who: string
  whoId: string | null
  expl: string
  ba: { k: string; v: string }[]
  ev: string
  evm: string
  archivo: ArchivoEvidencia | null
  hist: { t: string; at: string }[]
  estado: string
  esc: boolean
}
export interface ArchivoEvidencia {
  nombre: string
  version: number
  sha: string
  recibido: string
  custodio: string
  cuenta: string
  controles: { qc: string; nombre: string; resultado: string; detalle: string }[]
}

function nodosDe(i: ItemCola): string[] {
  switch (i.tipo) {
    case 'reconciliation_break':
      return ['m-exc', 's-esp']
    case 'mapping_required':
    case 'mapping_ambiguous':
      return ['m-eq', 'm-exc']
    case 'file_missing':
      return ['m-arch', 's-arch', 'm-exc']
    case 'price_stale_over_policy':
      return ['p-val', 'p-lib']
    case 'quality_control_failed':
      return ['p-val', 'p-lib', 'm-exc']
    case 'valuation_blocked':
      return ['p-lib', 's-lib']
    default:
      return ['m-exc']
  }
}

const reglaDe = (i: ItemCola) => /QC-\d\d/.exec(`${i.causa} ${i.titulo}`)?.[0] ?? i.clase

function evidencia(x: CtxBpo, e: Entrega | undefined): ArchivoEvidencia | null {
  if (!e?.archivo) return null
  return {
    nombre: e.archivo.nombre,
    version: e.archivo.version,
    sha: e.archivo.sha256,
    recibido: e.recibidoEn ? fechaHora(e.recibidoEn) : 'No recibido',
    custodio: x.nombreCustodio(e.custodioId),
    cuenta: x.etiquetaCuenta(e.cuentaId),
    controles: e.controles.map((c) => ({ qc: c.qc, nombre: c.nombre, resultado: c.resultado === 'pasa' ? 'Pasa' : c.resultado === 'falla' ? 'Falla' : 'No aplica', detalle: c.detalle })),
  }
}

function caso(v: Vista, x: CtxBpo, i: ItemCola): Caso {
  const ent = x.entregaDeItem(i)
  return {
    id: x.clave(i.codigo),
    codigo: i.codigo,
    firmaId: x.firmaId,
    nodes: nodosDe(i),
    cli: i.familiaId ? x.clave(i.familiaId) : '',
    cliN: nombreFam(v, x, i.familiaId),
    familiaId: i.familiaId,
    cuentaId: i.cuentaId,
    cdId: i.cuentaDia,
    top: x.objetoDeItem(i),
    bottom: x.fuenteDeItem(i),
    causa: i.causa,
    regla: reglaDe(i),
    imp: i.residual ? x.residualTexto(i) : x.importeItem(i),
    vence: x.venceItem(i),
    vCls: '',
    who: x.nombrePersona(i.asignadoA),
    whoId: i.asignadoA,
    expl: i.detalle,
    ba: [
      { k: i.residual ? 'Importe residual' : 'Importe asociado', v: i.residual ? x.residualTexto(i) : x.importeItem(i) },
      { k: 'Fecha del residual', v: i.residual ? fecha(i.residual.fecha) : 'No aplica' },
      { k: 'Estado', v: ETIQUETA_ESTADO_ITEM[i.estado] },
      ...(v.varias ? [{ k: 'Cliente del BPO', v: x.firma.nombre }] : []),
    ],
    ev: ent?.archivo ? `Archivo ${ent.archivo.nombre}` : 'Archivo no recibido',
    evm: ent?.recibidoEn ? `recibido ${fechaHora(ent.recibidoEn)}` : 'el caso se abrió por su ausencia',
    archivo: evidencia(x, ent),
    hist: i.actividad.map((a) => ({ t: `${a.que} · ${a.quien}`, at: fechaHora(a.en) })),
    estado: ETIQUETA_ESTADO_ITEM[i.estado],
    esc: i.estado === 'esperando_aprobacion',
  }
}

export const casos = (v: Vista): Caso[] => todos(v, (x) => abiertos(v, x).map((i) => caso(v, x, i)))
/** Un caso por clave global, aunque ya no esté abierto (p. ej. recién aprobado en la sesión). */
export function casoDe(v: Vista, clave: string): Caso | null {
  const k = ctxDeClave(clave)
  if (!k) return null
  const i = cola(v, k.ctx).find((y) => y.codigo === k.id)
  return i ? caso(v, k.ctx, i) : null
}

// ───────────────────────── etapas del flujo ─────────────────────────

export interface CeldaCliente {
  id: string
  n: string
  an: string
  v: string
  c: Tono
  st: string
}
export interface Etapa {
  id: string
  k: string
  v: string
  b: string
  a0: number
  b0: number
  cls: Tono
  st: string
  sub: string
  w: string
  rule: string
  cli: CeldaCliente[]
}

/** Conteo crudo de una etapa en un ámbito (firma o familia): se puede sumar entre firmas. */
interface Crudo {
  a: number
  b: number
  x: Record<string, number>
}
interface Medida {
  a: number
  b: number
  cls: Tono
  st: string
  sub: string
}
interface DefEtapa {
  id: string
  k: string
  rule: string
  medir: (x: CtxBpo, fid: string | null) => Crudo
  texto: (c: Crudo) => Omit<Medida, 'a' | 'b'>
}

const sumar = (cs: Crudo[]): Crudo => {
  const x: Record<string, number> = {}
  for (const c of cs) for (const [k, val] of Object.entries(c.x)) x[k] = (x[k] ?? 0) + val
  return { a: cs.reduce((s, c) => s + c.a, 0), b: cs.reduce((s, c) => s + c.b, 0), x }
}

const delAmbito = (x: CtxBpo, es: readonly Entrega[], fid: string | null) => (fid === null ? es : es.filter((e) => x.familiaDeCuenta(e.cuentaId) === fid))
const entregasTipo = (x: CtxBpo, tipo: Entrega['tipoArchivo'], fid: string | null) => delAmbito(x, x.d.entregas.filter((e) => e.tipoArchivo === tipo), fid)
const controlesDe = (es: readonly Entrega[]) => es.flatMap((e) => e.controles).filter((c) => c.resultado !== 'no_aplica')
const cdsDe = (x: CtxBpo, fid: string | null) => (fid === null ? x.d.cuentasDia : x.d.cuentasDia.filter((c) => c.familiaId === fid))
const movsDe = (x: CtxBpo, fid: string | null) => (fid === null ? x.d.movimientos : x.d.movimientos.filter((m) => m.familiaId === fid))

const llegada = (tipo: Entrega['tipoArchivo']) => (x: CtxBpo, fid: string | null): Crudo => {
  const es = entregasTipo(x, tipo, fid)
  return { a: es.filter((e) => e.recibidoEn !== null).length, b: es.length, x: { faltan: es.filter((e) => e.recepcion === 'faltante').length, tardes: es.filter((e) => e.recepcion === 'tarde').length } }
}
const textoLlegada = (c: Crudo) => {
  const { faltan = 0, tardes = 0 } = c.x
  return {
    cls: (faltan > 0 ? 'err' : tardes > 0 ? 'warn' : 'ok') as Tono,
    st: faltan > 0 ? `${n(faltan)} sin recibir` : tardes > 0 ? `${n(tardes)} con retraso` : 'Completo',
    sub: faltan + tardes > 0 ? `${n(faltan)} sin recibir · ${n(tardes)} con retraso` : 'todas a tiempo',
  }
}
const qc = (tipo: Entrega['tipoArchivo']) => (x: CtxBpo, fid: string | null): Crudo => {
  const cs = controlesDe(entregasTipo(x, tipo, fid))
  return { a: cs.filter((c) => c.resultado === 'pasa').length, b: cs.length, x: { fallan: cs.filter((c) => c.resultado === 'falla').length } }
}
const textoQc = (c: Crudo) => {
  const f = c.x.fallan ?? 0
  return { cls: (f > 0 ? 'warn' : 'ok') as Tono, st: f > 0 ? `${n(f)} con falla` : 'Superados', sub: f > 0 ? `${n(f)} controles con falla` : 'sin fallas' }
}
const proporcion = (ok: string, mal: (y: number) => string) => (c: Crudo) => ({ cls: (c.a === c.b ? 'ok' : 'warn') as Tono, st: c.a === c.b ? ok : mal(c.b - c.a), sub: c.a === c.b ? ok : mal(c.b - c.a) })
const cuentas = (f: (c: CuentaDia) => boolean) => (x: CtxBpo, fid: string | null): Crudo => {
  const cds = cdsDe(x, fid)
  return { a: cds.filter(f).length, b: cds.length, x: {} }
}
const pasoEquiv = (c: CuentaDia) => ETAPAS.indexOf(c.etapa) > ETAPAS.indexOf('Equivalencias')

function defsEtapas(v: Vista): { m: DefEtapa[]; s: DefEtapa[] } {
  const m: DefEtapa[] = [
    { id: 'm-arch', k: 'Llegada de archivos', rule: 'Archivos de movimientos de cada cuenta del corte', medir: llegada('movimientos'), texto: textoLlegada },
    { id: 'm-qc', k: 'Coherencia de datos', rule: 'Controles QC aplicables a los archivos de movimientos (los «no aplica» no cuentan)', medir: qc('movimientos'), texto: textoQc },
    {
      id: 'm-eq',
      k: 'Validación de equivalencias',
      rule: 'Movimientos con equivalencia confirmada frente a los registrados',
      medir: (x, fid) => {
        const ms = movsDe(x, fid)
        return { a: ms.filter((y) => y.estado === 'confirmado').length, b: ms.length, x: {} }
      },
      texto: proporcion('Completo', (y) => `${n(y)} sin confirmar`),
    },
    {
      id: 'm-exc',
      k: 'Excepciones y alertas',
      rule: 'Cola del equipo: ítems abiertos frente a todos los ítems del equipo',
      medir: (x, fid) => {
        const ab = abiertos(v, x).filter((i) => fid === null || i.familiaId === fid)
        return { a: ab.length, b: ab.length, x: { porAprobar: ab.filter((i) => i.estado === 'esperando_aprobacion').length, ambito: fid === null ? 1 : 0 } }
      },
      texto: (c) => (c.x.ambito ? { cls: c.a > 0 ? 'warn' : 'ok', st: `${n(c.a)} abiertas`, sub: `${n(c.x.porAprobar ?? 0)} esperan aprobación` } : { cls: c.a > 0 ? 'warn' : 'ok', st: c.a > 0 ? 'Abiertas' : 'Al día', sub: '' }),
    },
    {
      id: 'm-hab',
      k: 'Movimientos habilitados',
      rule: 'Movimientos confirmados que alimentan caja, posiciones y valorización',
      medir: (x, fid) => {
        const ms = movsDe(x, fid)
        return { a: ms.filter((y) => y.estado === 'confirmado' && !y.excluirNav).length, b: ms.length, x: {} }
      },
      texto: proporcion('Habilitado', (y) => `${n(y)} retenidos`),
    },
  ]
  const s: DefEtapa[] = [
    { id: 's-arch', k: 'Archivo recibido', rule: 'Archivos de saldos y posiciones de cada cuenta', medir: llegada('saldos'), texto: textoLlegada },
    { id: 's-val', k: 'Validado y cargado', rule: 'Controles QC aplicables a los archivos de saldos', medir: qc('saldos'), texto: textoQc },
    { id: 's-hom', k: 'Cuentas con equivalencias al día', rule: 'Cuentas-día que ya pasaron la etapa de equivalencias', medir: cuentas(pasoEquiv), texto: proporcion('Al día', (y) => `${n(y)} en etapas previas`) },
    { id: 's-esp', k: 'Saldo esperado', rule: 'Cuentas-día que cuadran contra la cartola del custodio', medir: cuentas((c) => cuadra(c.veredicto)), texto: proporcion('Cuadra', (y) => `${n(y)} sin cuadrar`) },
    { id: 's-lib', k: 'Dato definitivo', rule: 'Cuentas-día con dato definitivo (los demás siguen provisionales aunque cuadren)', medir: cuentas((c) => c.estadoDato === 'reconciled'), texto: proporcion('Definitivo', (y) => `${n(y)} provisionales`) },
    { id: 's-d0', k: 'Certificación', rule: 'Cuentas-día que llegaron a la etapa de certificación', medir: cuentas((c) => c.etapa === 'Certificación'), texto: proporcion('Certificadas', (y) => `${n(y)} en etapas previas`) },
  ]
  return { m, s }
}

const medida = (def: DefEtapa, c: Crudo): Medida | null => (c.b === 0 && def.id !== 'm-exc' ? null : { a: c.a, b: c.b, ...def.texto(c) })

/** Precios del mercado de las firmas visibles, sin repetir instrumento (el mercado es común). */
function preciosVisibles(v: Vista): PrecioAlCorte[] {
  const m = new Map<string, PrecioAlCorte>()
  for (const x of v.xs) for (const p of x.d.precios) if (!m.has(p.instrumentoId)) m.set(p.instrumentoId, p)
  return [...m.values()]
}

/** Filas de la tabla «etapas por cliente»: una por firma (varias) o una por familia (una firma). */
function ambitos(v: Vista): { id: string; n: string; an: string; x: CtxBpo; fid: string | null }[] {
  if (v.varias) return v.xs.map((x) => ({ id: x.firmaId, n: x.firma.nombre, an: `${n(x.d.familias.length)} ${x.firma.perimetro.plural}`, x, fid: null }))
  return v.xs.flatMap((x) => x.d.familias.map((f) => ({ id: x.clave(f.id), n: f.nombre, an: x.banqueroDe(f.id), x, fid: f.id })))
}

export function etapas(v: Vista): { m: Etapa[]; s: Etapa[]; p: Etapa[] } {
  const D = defsEtapas(v)
  const filas = ambitos(v)
  const armar = (def: DefEtapa): Etapa => {
    const total = medida({ ...def, texto: (c) => def.texto({ ...c, x: { ...c.x, ambito: 1 } }) }, sumar(v.xs.map((x) => def.medir(x, null)))) ?? { a: 0, b: 0, cls: '' as Tono, st: 'No aplica', sub: '' }
    const cli = filas.map((f): CeldaCliente => {
      const c = def.medir(f.x, f.fid)
      const m = medida(def, f.fid === null ? { ...c, x: { ...c.x, ambito: 0 } } : c)
      return m === null ? { id: f.id, n: f.n, an: f.an, v: 'No aplica', c: '', st: 'Sin cuentas en esta etapa' } : { id: f.id, n: f.n, an: f.an, v: par(m.a, m.b), c: m.cls, st: m.st }
    })
    return { id: def.id, k: def.k, v: n(total.a), b: n(total.b), a0: total.a, b0: total.b, cls: total.cls, st: total.st, sub: total.sub, w: ancho(total.a, total.b), rule: def.rule, cli }
  }
  const pr = preciosVisibles(v)
  const corte = v.xs[0]?.corte ?? ''
  const unica = { id: 'px', n: 'Precios comunes', an: v.xs[0]?.nombrePersona(ANALISTA_ID) ?? '' }
  const medP = (id: string, k: string, rule: string, f: (p: PrecioAlCorte) => boolean, ok: string, mal: (y: number) => string): Etapa => {
    const a = pr.filter(f).length
    const t = proporcion(ok, mal)({ a, b: pr.length, x: {} })
    return { id, k, v: n(a), b: n(pr.length), a0: a, b0: pr.length, ...t, w: ancho(a, pr.length), rule, cli: [{ ...unica, v: par(a, pr.length), c: t.cls, st: t.st }] }
  }
  const p: Etapa[] = [
    medP('p-rec', 'Precio con fuente', 'Instrumentos con precio y fuente al corte', (y) => y.fuente !== '', 'Completo', (y) => `${n(y)} sin fuente`),
    medP('p-val', 'Validado', 'Precios que no son incoherentes ni faltan', (y) => y.categoria !== 'INCOHERENTE' && y.categoria !== 'SIN_PRECIO', 'Completo', (y) => `${n(y)} con alerta`),
    medP('p-car', 'Al corte', 'Precios con la fecha del corte', (y) => y.fecha === corte, 'Completo', (y) => `${n(y)} de otra fecha`),
    medP('p-src', 'Con testigo', 'Precios corroborados por otra fuente', (y) => y.categoria !== 'SIN_TESTIGO', 'Completo', (y) => `${n(y)} sin testigo`),
    medP('p-lib', 'Aptos para valorizar', 'Precios en categoría OK (PRE-16)', (y) => y.categoria === 'OK', 'Completo', (y) => `${n(y)} retenidos`),
    medP('p-val2', 'Sin ajuste pendiente', 'Precios sin ajuste propuesto por aprobar', (y) => y.ajuste === null, 'Completo', (y) => `${n(y)} por aprobar`),
  ]
  return { m: D.m.map(armar), s: D.s.map(armar), p }
}

/** Celdas de una familia (panel «Cliente»): movimientos, saldos y precios comunes. */
export function flujoFamilia(v: Vista, clave: string): { t: string; x: { v: string; c: Tono }[] }[] {
  const k = ctxDeClave(clave)
  if (!k) return []
  const D = defsEtapas(v)
  const celda = (def: DefEtapa | undefined) => {
    if (!def) return { v: 'No aplica', c: '' as Tono }
    const m = medida(def, def.medir(k.ctx, k.id))
    return m === null ? { v: 'No aplica', c: '' as Tono } : { v: par(m.a, m.b), c: m.cls }
  }
  const P = etapas({ ...v, xs: [k.ctx], varias: false }).p
  const pc = (i: number) => ({ v: `${P[i]?.v ?? '0'} de ${P[i]?.b ?? '0'}`, c: P[i]?.cls ?? ('' as Tono) })
  const sinAplica = { v: 'No aplica', c: '' as Tono }
  return [
    { t: 'Movimientos', x: [celda(D.m[0]), celda(D.m[1]), celda(D.m[2]), sinAplica, celda(D.m[4])] },
    { t: 'Saldos y posiciones', x: [celda(D.s[0]), celda(D.s[1]), celda(D.s[2]), celda(D.s[3]), celda(D.s[4])] },
    { t: 'Precios (comunes)', x: [pc(0), pc(1), sinAplica, sinAplica, pc(4)] },
  ]
}

// ───────────────────────── escalados al Head ─────────────────────────

export interface Escalado {
  id: string
  codigo: string
  firmaId: string
  top: string
  bottom: string
  ask: string
  chip: string
  prio: string
  ago: string
  from: string
  title: string
  que: string
  ba: { k: string; v: string }[]
  checks: string[]
  hip: string
  ev: string
  evm: string
  archivo: ArchivoEvidencia | null
  primary: string
  familia: string | null
  cartera: string | null
  cuenta: string | null
  cdId: string | null
}

function escalado(v: Vista, x: CtxBpo, i: ItemCola): Escalado {
  const ent = x.entregaDeItem(i)
  const fallas = ent ? ent.controles.filter((c) => c.resultado === 'falla').map((c) => `${c.qc} · ${c.nombre}: ${c.detalle}`) : []
  const prop = x.propuestaDe(i)
  return {
    id: x.clave(i.codigo),
    codigo: i.codigo,
    firmaId: x.firmaId,
    top: `${i.codigo} · ${x.objetoDeItem(i)}`,
    bottom: `${nombreFam(v, x, i.familiaId)} · ${x.fuenteDeItem(i)} · de ${x.nombrePersona(i.asignadoA)}`,
    ask: prop ? prop.texto.charAt(0).toLowerCase() + prop.texto.slice(1).replace(/\.$/, '') : i.titulo,
    chip: 'chip-warn',
    prio: 'Espera tu aprobación',
    ago: `abierto el ${fechaHora(i.abiertoEn)}`,
    from: `${x.nombrePersona(i.asignadoA)} · ${fechaHora(i.abiertoEn)}`,
    title: `${x.nombrePersona(i.asignadoA)} pide decidir: ${i.titulo}`,
    que: i.detalle,
    ba: [
      { k: i.residual ? 'Importe residual' : 'Importe asociado', v: i.residual ? x.residualTexto(i) : x.importeItem(i) },
      { k: 'Fecha del residual', v: i.residual ? fecha(i.residual.fecha) : 'No aplica' },
      { k: 'Certeza de la propuesta', v: prop?.certeza ?? 'No aplica' },
      { k: 'Cliente del BPO', v: x.firma.nombre },
    ],
    checks: fallas.length > 0 ? fallas : [`${reglaDe(i)} · ${i.clase}`],
    hip: x.textoPropuesta(i),
    ev: ent?.archivo ? `Archivo ${ent.archivo.nombre}` : 'Archivo no recibido',
    evm: ent?.recibidoEn ? `recibido ${fechaHora(ent.recibidoEn)}` : 'el caso se abrió por su ausencia',
    archivo: evidencia(x, ent),
    primary: 'Aprobar propuesta',
    familia: i.familiaId,
    cartera: i.carteraId,
    cuenta: i.cuentaId,
    cdId: i.cuentaDia,
  }
}

/** Lo que espera tu aprobación en las firmas visibles, del más antiguo al más nuevo. */
export function escalados(v: Vista): Escalado[] {
  return todos(v, (x) => porAprobar(v, x).map((i) => ({ x, i })))
    .sort((a, b) => a.i.abiertoEn.localeCompare(b.i.abiertoEn))
    .map(({ x, i }) => escalado(v, x, i))
}
/** Un escalado por clave global aunque ya se haya decidido en la sesión (el panel sigue mostrándolo). */
export function escaladoDe(v: Vista, clave: string): Escalado | null {
  const k = ctxDeClave(clave)
  if (!k) return null
  const i = cola(v, k.ctx).find((y) => y.codigo === k.id)
  return i ? escalado(v, k.ctx, i) : null
}

export interface Siguiente {
  n: number
  t: string
  s: string
  codigo: string
}
/** Lo que sigue después de la tarjeta: los otros por aprobar y luego lo abierto sin dueño. */
export function siguientes(v: Vista, principal: string | undefined): Siguiente[] {
  const es = escalados(v).filter((e) => e.id !== principal)
  const sinDueno = todos(v, (x) => abiertos(v, x).filter((i) => i.estado !== 'esperando_aprobacion' && i.asignadoA === null).map((i) => ({ x, i })))
  const orden = [
    ...es.map((e) => {
      const k = ctxDeClave(e.id)
      const i = k ? cola(v, k.ctx).find((y) => y.codigo === k.id) : undefined
      return { x: k?.ctx as CtxBpo, i: i as ItemCola }
    }),
    ...sinDueno,
  ].filter((o) => o.x && o.i)
  return orden.slice(0, 3).map(({ x, i }, k) => ({
    n: k + 2,
    t: i.asignadoA === null ? `Asigna: ${i.titulo}` : i.titulo,
    s: `${nombreFam(v, x, i.familiaId)} · ${i.asignadoA === null ? 'sin asignar' : 'espera tu aprobación'}`,
    codigo: x.clave(i.codigo),
  }))
}

// ───────────────────────── cuentas (cartolas) prioritarias ─────────────────────────

export interface FilaCuenta {
  id: string
  firmaId: string
  cdId: string
  cid: string
  cuentaId: string
  familiaId: string
  p: number | string
  acc: string
  cust: string
  cli: string
  port: string
  pipe: Tono[]
  j: string
  q: string
  v: string
  vCls: string
  who: string
  veredicto: string
  tone: Tono
  conc: string
}

const PESO: Record<Veredicto, number> = { DESCUADRA: 0, SIN_EVALUAR: 1, CON_RESIDUAL_ACEPTADO: 2, CUADRA_CON_TOQUE: 3, CUADRA_SIN_TOQUE: 4 }

function pipeDe(c: CuentaDia): Tono[] {
  const idx = ETAPAS.indexOf(c.etapa)
  return Array.from({ length: 6 }, (_, i): Tono => (i < idx ? 'ok' : i === idx ? (cuadra(c.veredicto) ? 'ok' : c.veredicto === 'DESCUADRA' ? 'err' : 'warn') : ''))
}

/** Cuentas-día de las firmas visibles, primero lo que no cuadra (orden estable por firma). */
const cdsPorPrioridad = (v: Vista) => todos(v, (x) => x.d.cuentasDia.map((c) => ({ x, c }))).sort((a, b) => PESO[a.c.veredicto] - PESO[b.c.veredicto])

export function filasCuenta(v: Vista): FilaCuenta[] {
  return cdsPorPrioridad(v).map(({ x, c }, k) => {
    const ab = cola(v, x)
    const items = c.itemIds.map((id) => ab.find((i) => i.codigo === id)).filter((i): i is ItemCola => i !== undefined && i.estado !== 'resuelto')
    const dueno = items.find((i) => i.asignadoA !== null)?.asignadoA ?? null
    return {
      id: x.clave(c.id),
      firmaId: x.firmaId,
      cdId: c.id,
      cid: c.carteraId,
      cuentaId: c.cuentaId,
      familiaId: c.familiaId,
      p: c.veredicto === 'CUADRA_SIN_TOQUE' ? '—' : k + 1,
      acc: x.referenciaCuenta(c.cuentaId),
      cust: x.nombreCustodio(c.custodioId),
      cli: nombreFam(v, x, c.familiaId),
      port: x.nombreCartera(c.carteraId),
      pipe: pipeDe(c),
      j: items.length > 0 ? `${n(items.length)} ${items.length === 1 ? 'ítem' : 'ítems'} · ${c.etapa.toLowerCase()}` : `${ETIQUETA_VEREDICTO[c.veredicto]} · ${c.etapa.toLowerCase()}`,
      q: x.diferenciaConEstado(c),
      v: x.horaCuentaDia(c),
      vCls: '',
      who: x.nombrePersona(dueno),
      veredicto: ETIQUETA_VEREDICTO[c.veredicto],
      tone: cuadra(c.veredicto) ? 'ok' : c.veredicto === 'DESCUADRA' ? 'err' : 'warn',
      conc: urlConciliacion(x.firmaId, c.familiaId, c.cuentaId),
    }
  })
}

// ───────────────────────── indicadores y titulares ─────────────────────────

export interface Indicador {
  id: string
  k: string
  v: string
  u: string
  s: string
  go: { view: string; type?: string; node?: string } | null
}

const conteo = (v: Vista) => {
  const k = { total: 0, cuadran: 0, noCuadran: 0, sinEvaluar: 0, porRevisar: 0 }
  for (const x of v.xs) {
    const c = x.conteoCuadre()
    k.total += c.total
    k.cuadran += c.cuadran
    k.noCuadran += c.noCuadran
    k.sinEvaluar += c.sinEvaluar
    k.porRevisar += c.porRevisar
  }
  return k
}
const familiasEnRiesgo = (v: Vista) => todos(v, (x) => x.d.familias.filter((f) => x.d.cuentasDia.some((c) => c.familiaId === f.id && !cuadra(c.veredicto)))).length

export function indicadores(v: Vista): Indicador[] {
  const ents = todos(v, (x) => [...x.d.entregas])
  const recibidos = ents.filter((e) => e.recibidoEn !== null).length
  const tardes = ents.filter((e) => e.recepcion === 'tarde').length
  const faltan = ents.filter((e) => e.recepcion === 'faltante').length
  const ab = todos(v, (x) => abiertos(v, x)).length
  const pa = todos(v, (x) => porAprobar(v, x)).length
  const k = conteo(v)
  const fam = familiasEnRiesgo(v)
  const pos = v.xs.reduce((s, x) => s + x.d.posiciones.length, 0)
  return [
    { id: 'files', k: 'Archivos recibidos', v: n(recibidos), u: `de ${n(ents.length)}`, s: `${n(faltan)} sin recibir · ${n(tardes)} con retraso`, go: { view: 'flow', type: 's', node: 's-arch' } },
    { id: 'recs', k: 'Posiciones valorizadas', v: n(pos), u: '', s: `al corte ${fecha(v.xs[0]?.corte ?? '')}`, go: null },
    { id: 'alerts', k: 'Alertas', v: n(ab), u: '', s: `${n(pa)} esperan tu aprobación`, go: { view: 'flow', type: 'm', node: 'm-exc' } },
    { id: 'blk', k: 'Por revisar', v: n(k.porRevisar), u: `de ${n(k.total)}`, s: `${n(k.noCuadran)} no cuadran · ${n(k.sinEvaluar)} sin evaluar`, go: { view: 'cart' } },
    { id: 'd0', k: 'Cuadran al corte', v: n(k.cuadran), u: `de ${n(k.total)}`, s: `${n(fam)} ${fam === 1 ? 'familia' : 'familias'} con algo que mirar`, go: { view: 'cli' } },
  ]
}

export function titular(v: Vista): string {
  const k = conteo(v)
  const fam = familiasEnRiesgo(v)
  const donde = v.varias ? ` en ${n(v.xs.length)} clientes del BPO` : ''
  return `${n(k.cuadran)} de ${n(k.total)} cuentas cuadran al corte${donde}. ${n(fam)} ${fam === 1 ? 'familia' : 'familias'} con algo que mirar.`
}

export function encabezado(v: Vista): string {
  const sum = (f: (x: CtxBpo) => number) => v.xs.reduce((s, x) => s + f(x), 0)
  const custodios = opcionesCustodio(v).length
  const equipo = v.xs[0]?.d.personas.filter((p) => p.rol === 'bpo_operator').length ?? 0
  const quien = v.varias ? `${n(v.xs.length)} clientes del BPO · ${n(sum((x) => x.d.familias.length))} familias y clientes` : `${v.xs[0]?.firma.nombre ?? ''} · ${n(sum((x) => x.d.familias.length))} ${v.xs[0]?.firma.perimetro.plural ?? ''}`
  return `Corte ${fecha(v.xs[0]?.corte ?? '')} · ${quien} · ${n(sum((x) => x.d.carteras.length))} carteras · ${n(sum((x) => x.d.cuentas.length))} cuentas · ${n(custodios)} custodios · ${n(equipo)} personas del equipo`
}

// ───────────────────────── justificaciones por tipo ─────────────────────────

export interface FilaTipo {
  t: string
  n: number
  p: number
  c: number
  x: number
  xCls: string
}
export function justificaciones(v: Vista): FilaTipo[] {
  const por = new Map<string, ItemCola[]>()
  for (const i of todos(v, (x) => abiertos(v, x))) por.set(i.clase, [...(por.get(i.clase) ?? []), i])
  return [...por.entries()].map(([t, xs]) => {
    const x = xs.filter((i) => i.asignadoA === null).length
    return { t, n: xs.length, p: xs.filter((i) => i.propuesta !== null).length, c: xs.filter((i) => i.asignadoA !== null).length, x, xCls: x > 0 ? 'neg' : '' }
  })
}

// ───────────────────────── equipo ─────────────────────────

export interface FilaEquipo {
  id: string | null
  ini: string
  n: string
  cart: string
  ab: string
  v: string
  vCls: string
  w: string
  barCls: string
  loadLbl: string
}
/** El equipo BPO es el mismo para las 4 firmas: los casos se cuentan en todas las firmas visibles. */
export function equipo(v: Vista, reasignadas: Readonly<Record<string, CarteraReasignada>> = {}): FilaEquipo[] {
  const ab = todos(v, (x) => abiertos(v, x))
  const personas = v.xs[0]?.d.personas.filter((p) => p.rol === 'bpo_operator') ?? []
  const base = [...personas.map((p) => ({ id: p.id as string | null, nombre: p.nombre, funcion: p.funcion })), { id: null as string | null, nombre: 'Sin asignar', funcion: 'Ítems sin dueño' }]
  const maxN = Math.max(1, ...base.map((b) => ab.filter((i) => i.asignadoA === b.id).length))
  return base.map((b) => {
    const mios = ab.filter((i) => i.asignadoA === b.id)
    const pa = mios.filter((i) => i.estado === 'esperando_aprobacion').length
    const fams = Object.entries(reasignadas)
      .filter(([, r]) => r.personaId === b.id)
      .map(([k]) => {
        const c = ctxDeClave(k)
        return c ? c.ctx.nombreFamilia(c.id) : k
      })
    return {
      id: b.id,
      ini: b.id === null ? '—' : b.nombre.split(' ').map((y) => y.charAt(0)).join('').slice(0, 2).toUpperCase(),
      n: b.nombre,
      cart: fams.length > 0 ? `${b.funcion} · ahora con ${fams.join(', ')}` : b.funcion,
      ab: n(mios.length),
      v: n(pa),
      vCls: pa > 0 ? 'neg' : '',
      w: `${Math.round((mios.length / maxN) * 100)}%`,
      barCls: b.id === null && mios.length > 0 ? 'w' : '',
      loadLbl: `${n(mios.length)} ${mios.length === 1 ? 'caso abierto' : 'casos abiertos'}`,
    }
  })
}
/** Personas del equipo BPO (mismas en las 4 firmas). */
export const personasEquipo = (): { id: string; nombre: string }[] =>
  ctxBpo(FIRMAS[0]?.id ?? 'ORG-EJ-01')
    .d.personas.filter((p) => p.rol === 'bpo_operator')
    .map((p) => ({ id: p.id, nombre: p.nombre }))

// ───────────────────────── por custodio ─────────────────────────

const chipDe = (t: Tono): string => (t === 'ok' ? 'chip-ok' : t === 'warn' ? 'chip-warn' : t === 'err' ? 'chip-err' : t === 'run' ? 'chip-info' : '')

export interface FilaCustodio {
  c: string
  t: string
  x: { t: string; chip: string }[]
}
export function porCustodio(v: Vista): FilaCustodio[] {
  return opcionesCustodio(v).flatMap((cu) =>
    (['movimientos', 'saldos'] as const).map((tipo) => {
      const es = todos(v, (x) => x.d.entregas.filter((e) => e.custodioId === cu.id && e.tipoArchivo === tipo))
      const cds = todos(v, (x) => x.d.cuentasDia.filter((c) => c.custodioId === cu.id))
      const tardes = es.filter((e) => e.recepcion === 'tarde').length
      const faltan = es.filter((e) => e.recepcion === 'faltante').length
      const ultima = es.filter((e) => e.recibidoEn !== null).sort((a, b) => (a.recibidoEn ?? '').localeCompare(b.recibidoEn ?? '')).at(-1)
      const cs = controlesDe(es)
      const falla = cs.filter((c) => c.resultado === 'falla').length
      const sinCuad = cds.filter((c) => !cuadra(c.veredicto)).length
      const prov = cds.filter((c) => c.estadoDato !== 'reconciled').length
      const x: { t: string; tono: Tono }[] = [
        { t: faltan > 0 ? `${n(faltan)} sin recibir` : ultima?.recibidoEn ? `${fechaHora(ultima.recibidoEn)}${tardes > 0 ? ' · tarde' : ''}` : 'Sin archivos', tono: faltan > 0 ? 'err' : tardes > 0 ? 'warn' : 'ok' },
        { t: falla > 0 ? `${n(falla)} con falla` : cs.length === 0 ? 'No aplica' : 'Superados', tono: falla > 0 ? 'warn' : cs.length === 0 ? '' : 'ok' },
        { t: faltan > 0 ? 'Pendiente' : 'Cargado', tono: faltan > 0 ? '' : 'ok' },
        { t: tipo === 'movimientos' ? 'No aplica' : sinCuad > 0 ? `${n(sinCuad)} sin cuadrar` : 'Cuadra', tono: tipo === 'movimientos' ? '' : sinCuad > 0 ? 'warn' : 'ok' },
        { t: prov > 0 ? `${n(prov)} provisionales` : 'Definitivo', tono: prov > 0 ? 'warn' : 'ok' },
      ]
      return { c: cu.nombre, t: ETIQUETA_TIPO_ARCHIVO[tipo], x: x.map((y) => ({ t: y.t, chip: chipDe(y.tono) || 'chip-plain' })) }
    }),
  )
}

// ───────────────────────── línea de tiempo de recepción ─────────────────────────

export interface ArchivoDia {
  id: string
  name: string
  cli: string
  cus: string
  cusId: string
  type: string
  ft: 'm' | 's'
  node: string
  n: number
  /** Última llegada del día (HH:MM) o null. */
  arr: string | null
  rs: 'ok' | 'late' | 'miss' | 'none'
  estado: string
  detalle: string
  /** Firmas y familias con archivos ese día (claves globales), para el filtro. */
  familias: string[]
  firmas: string[]
  controles: { qc: string; nombre: string; resultado: ResultadoControl; detalle: string; cuenta: string }[]
}

const diaFaltante = (x: CtxBpo, e: Entrega) => {
  const it = e.itemId ? x.itemPorCodigo(e.itemId) : undefined
  return it ? dia(it.abiertoEn) : null
}

/** Días con llegadas registradas, más el día en que se abrió el ítem de cada archivo faltante. */
export function diasConLlegadas(v: Vista): string[] {
  const d = new Set<string>()
  for (const x of v.xs)
    for (const e of x.d.entregas) {
      if (e.recibidoEn) d.add(dia(e.recibidoEn))
      if (e.recepcion === 'faltante') {
        const f = diaFaltante(x, e)
        if (f) d.add(f)
      }
    }
  return [...d].sort()
}

const LBL_RS = { ok: 'Recibido oportunamente', late: 'Recibido con retraso', miss: 'No recibido', none: 'Sin archivos ese día' } as const

/** Ventana pactada del custodio: la de la primera firma visible que trabaja con él. */
export const ventanaCustodio = (v: Vista, custodioId: string) => {
  const x = v.xs.find((y) => y.d.custodios.some((c) => c.id === custodioId)) ?? v.xs[0]
  return x ? { ctx: x, ventana: x.ventanaDe(custodioId) } : { ctx: undefined, ventana: undefined }
}

export function archivosDelDia(v: Vista, diaIso: string): ArchivoDia[] {
  return opcionesCustodio(v).flatMap((cu) =>
    (['movimientos', 'saldos'] as const).map((tipo): ArchivoDia => {
      const porFirma = v.xs.map((x) => {
        const es = x.d.entregas.filter((e) => e.custodioId === cu.id && e.tipoArchivo === tipo)
        return { x, delDia: es.filter((e) => e.recibidoEn !== null && dia(e.recibidoEn) === diaIso), faltantes: es.filter((e) => e.recepcion === 'faltante' && diaFaltante(x, e) === diaIso) }
      })
      const delDia = porFirma.flatMap((p) => p.delDia)
      const faltantes = porFirma.flatMap((p) => p.faltantes)
      const ultima = delDia.map((e) => e.recibidoEn ?? '').sort().at(-1)
      const tarde = delDia.filter((e) => e.recepcion === 'tarde').length
      const rs: ArchivoDia['rs'] = faltantes.length > 0 ? 'miss' : delDia.length === 0 ? 'none' : tarde > 0 ? 'late' : 'ok'
      const fams: { k: string; nombre: string }[] = []
      for (const p of porFirma)
        for (const e of [...p.delDia, ...p.faltantes]) {
          const fid = p.x.familiaDeCuenta(e.cuentaId)
          if (fid && !fams.some((f) => f.k === p.x.clave(fid))) fams.push({ k: p.x.clave(fid), nombre: nombreFam(v, p.x, fid) })
        }
      const firmas = porFirma.filter((p) => p.delDia.length + p.faltantes.length > 0).map((p) => p.x.firmaId)
      const cli = v.varias && fams.length > 4 ? porFirma.filter((p) => p.delDia.length + p.faltantes.length > 0).map((p) => `${p.x.firma.corto} (${n(p.delDia.length + p.faltantes.length)})`).join(' · ') : fams.map((f) => f.nombre).join(' · ')
      const ven = ventanaCustodio(v, cu.id).ventana
      return {
        id: `${cu.id}-${tipo}`,
        name: `${cu.nombre} · ${tipo === 'saldos' ? 'saldos' : 'movimientos'}`,
        cli: cli || 'Sin archivos ese día',
        cus: cu.nombre,
        cusId: cu.id,
        type: ETIQUETA_TIPO_ARCHIVO[tipo],
        ft: tipo === 'saldos' ? 's' : 'm',
        node: tipo === 'saldos' ? 's-arch' : 'm-arch',
        n: delDia.length + faltantes.length,
        arr: ultima ? hora(ultima) : null,
        rs,
        estado: LBL_RS[rs],
        detalle:
          rs === 'miss'
            ? `${n(faltantes.length)} sin recibir al corte de las ${ven?.corte ?? 'la hora pactada'}`
            : rs === 'none'
              ? 'Sin archivos recibidos ese día'
              : `${n(delDia.length)} ${delDia.length === 1 ? 'archivo' : 'archivos'}${tarde > 0 ? ` · ${n(tarde)} con retraso` : ''} · última a las ${ultima ? hora(ultima) : '—'}`,
        familias: fams.map((f) => f.k),
        firmas,
        controles: porFirma.flatMap((p) => [...p.delDia, ...p.faltantes].flatMap((e) => e.controles.map((c) => ({ qc: c.qc, nombre: c.nombre, resultado: c.resultado, detalle: c.detalle, cuenta: `${p.x.etiquetaCuenta(e.cuentaId)}${v.varias ? ` · ${p.x.firma.corto}` : ''}` })))),
      }
    }),
  )
}

// ───────────────────────── conciliación por cuenta-día ─────────────────────────

export interface LineaCon {
  id: string
  firmaId: string
  familia: string
  r: 'C' | 'J'
  cli: string
  cus: string
  cusId: string
  acc: string
  port: string
  ccy: string
  dm: string
  tol: string
  etapa: string
  estadoDato: string
  g: string
  items: string
  conc: string
}

export function lineasConciliacion(v: Vista): LineaCon[] {
  return cdsPorPrioridad(v)
    .filter(({ c }) => cuadra(c.veredicto))
    .map(({ x, c }) => ({
      id: x.clave(c.id),
      firmaId: x.firmaId,
      familia: x.clave(c.familiaId),
      r: c.veredicto === 'CUADRA_SIN_TOQUE' ? 'C' : 'J',
      cli: nombreFam(v, x, c.familiaId),
      cus: x.nombreCustodio(c.custodioId),
      cusId: c.custodioId,
      acc: x.referenciaCuenta(c.cuentaId),
      port: x.nombreCartera(c.carteraId),
      ccy: c.moneda,
      dm: x.diferenciaConEstado(c),
      tol: x.toleranciaTexto(c),
      etapa: c.etapa,
      estadoDato: c.estadoDato === 'reconciled' ? 'Definitivo' : 'Provisional',
      g: c.veredicto === 'CUADRA_SIN_TOQUE' ? 'Dentro de la tolerancia del contrato.' : `Cuadra con un ajuste del equipo: ${(x.causaAjuste(c) ?? 'ajuste manual').toLowerCase()}.`,
      items: c.itemIds.length === 0 ? 'Sin ítems' : c.itemIds.join(' · '),
      conc: urlConciliacion(x.firmaId, c.familiaId, c.cuentaId),
    }))
}

export interface ControlCon {
  id: string
  firmaId: string
  familia: string
  cusId: string
  name: string
  cli: string
  why: string
  cls: string
  lbl: string
  goLbl: string
  conc: string
}
export function controlesConciliacion(v: Vista): ControlCon[] {
  return cdsPorPrioridad(v)
    .filter(({ c }) => !cuadra(c.veredicto))
    .map(({ x, c }) => ({
      id: x.clave(c.id),
      firmaId: x.firmaId,
      familia: x.clave(c.familiaId),
      cusId: c.custodioId,
      name: x.etiquetaCuenta(c.cuentaId),
      cli: `${nombreFam(v, x, c.familiaId)} · ${x.nombreCartera(c.carteraId)}`,
      why: `${ETIQUETA_VEREDICTO[c.veredicto]} en la etapa «${c.etapa}»${c.diferencia === null ? '' : ` · diferencia ${x.diferenciaTexto(c)} (tolerancia ${x.toleranciaTexto(c)})`}. ${x.seRepite(c)}. No se declara cuadrada ni se completa con cero.`,
      cls: c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
      lbl: c.veredicto === 'DESCUADRA' ? 'No cuadra' : 'Sin evaluar',
      goLbl: 'Ver la diferencia',
      conc: urlConciliacion(x.firmaId, c.familiaId, c.cuentaId),
    }))
}

/** Detalle de una cuenta-día (panel «Conciliación»): sirve para cualquier firma y veredicto. */
export function detalleCuentaDia(clave: string) {
  const k = ctxDeClave(clave)
  if (!k) return null
  const x = k.ctx
  const c = x.d.cuentasDia.find((y) => y.id === k.id)
  if (!c) return null
  const movs = x.d.movimientos.filter((m) => m.cuentaId === c.cuentaId && m.fecha.startsWith(x.d.firma.periodo))
  const ents = x.d.entregas.filter((e) => e.cuentaId === c.cuentaId)
  const recMov = ents.find((e) => e.tipoArchivo === 'movimientos')?.recibidoEn ?? null
  const dif = x.diferenciaConEstado(c)
  const ok = cuadra(c.veredicto)
  const mapPend = c.itemIds.some((id) => {
    const i = x.itemPorCodigo(id)
    return i !== undefined && TIPOS_EQUIVALENCIA.includes(i.tipo) && i.estado !== 'resuelto'
  })
  return {
    firmaId: x.firmaId,
    firma: x.firma.nombre,
    cuadra: ok,
    veredicto: ETIQUETA_VEREDICTO[c.veredicto],
    cartera: x.nombreCartera(c.carteraId),
    familia: x.nombreFamilia(c.familiaId),
    conc: urlConciliacion(x.firmaId, c.familiaId, c.cuentaId),
    asset: 'Caja',
    acc: x.etiquetaCuenta(c.cuentaId),
    cus: x.nombreCustodio(c.custodioId),
    tol: x.toleranciaTexto(c),
    gT: ETIQUETA_VEREDICTO[c.veredicto],
    code: c.id,
    rule: 'Control del cuadre de caja (QC-03) contra la tolerancia del contrato',
    map: mapPend ? 'Con equivalencias por resolver' : 'Equivalencias al día',
    g: ok ? (c.veredicto === 'CUADRA_SIN_TOQUE' ? 'Dentro de la tolerancia del contrato.' : `Cuadra con un ajuste del equipo: ${(x.causaAjuste(c) ?? 'ajuste manual').toLowerCase()}.`) : `${ETIQUETA_VEREDICTO[c.veredicto]}: ${x.seRepite(c).toLowerCase()}.`,
    gNote: ok ? 'Un ajuste del equipo no borra la diferencia: sigue ahí, con su causa y su evidencia.' : 'No se declara cuadrada ni se completa con cero: se resuelve en Conciliación.',
    cmp: [{ k: `Saldo de caja (${c.moneda})`, c: x.saldoCartolaTexto(c), v: x.saldoLibroTexto(c), d: dif, dCls: dif.startsWith('−') ? 'neg' : '' }],
    ev: [`Etapa del proceso: ${c.etapa}.`, `Estado del dato: ${c.estadoDato === 'reconciled' ? 'definitivo' : 'provisional'}.`, `Tolerancia del contrato: ${x.toleranciaTexto(c)}.`, `Se repite: ${x.seRepite(c).toLowerCase()}.`],
    mov: movs.slice(0, 6).map((m) => ({ op: fecha(m.fecha), t: m.glosaOrigen, q: `${numero(m.monto, m.moneda === 'CLP' ? 0 : 2, true)} ${m.moneda}`, ref: m.id, rec: recMov ? fechaHora(recMov) : 'Archivo no recibido', liq: fecha(x.liquidacionDe(m.id, m.fecha)) })),
    noMov: movs.length === 0,
    noMovMsg: 'Sin movimientos de la cuenta en el período.',
    px: c.preciosRetenidos.map((id) => {
      const p = x.precioDe(id)
      return { k: 'Precio retenido', side: 'varenne', v: p ? `${numero(p.precio, 4)} ${p.moneda}` : 'Precio no informado', d: p ? fecha(p.fecha) : '—', src: p ? `${p.fuente} · ${p.categoria}` : '—' }
    }),
    noPx: c.preciosRetenidos.length === 0,
    noPxMsg: `Sin precios retenidos: la cuenta se concilia por su saldo de caja en ${c.moneda}.`,
    fInfo: fecha(c.corte),
    fx: `No aplica: la cuenta está en ${c.moneda}.`,
    run: x.d.snapshot.runId,
    dver: `Cierre ${fecha(x.d.snapshot.corte)} · ${x.d.snapshot.estado}`,
    files: ents.filter((e) => e.archivo).map((e) => ({ t: `${e.archivo?.nombre ?? ''} · v${e.archivo?.version ?? 1}`, at: e.recibidoEn ? fechaHora(e.recibidoEn) : 'No recibido' })),
    hist: [
      ...x.historialCuentaDia(c).map((h) => ({ d: fecha(h.corte), cls: h.veredicto === 'CUADRA_SIN_TOQUE' ? '' : cuadra(h.veredicto) ? 'j' : 'n', cur: '', tip: ETIQUETA_VEREDICTO[h.veredicto] })),
      { d: fecha(c.corte), cls: c.veredicto === 'CUADRA_SIN_TOQUE' ? '' : ok ? 'j' : 'n', cur: 'cur', tip: ETIQUETA_VEREDICTO[c.veredicto] },
    ],
    rep: [{ t: `${x.d.snapshot.runId} · ${x.d.snapshot.motor}`, at: fechaHora(x.d.snapshot.generadoEn) }],
  }
}
