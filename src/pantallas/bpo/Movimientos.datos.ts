// Datos de Movimientos (BPO) de las 4 firmas que atiende el BPO (Quillay, Arrayán, Canelo, Peumo). Cada firma se lee de
// su DatosApex (@/datos/firmas) y de su extra «operacion» (umbral de grande, liquidación, huella, precio de operación,
// propuestas de la cola, próximos 30 días). Los ids (F01, CTA-001, MOV-…) se repiten entre firmas: todo lo que mezcla
// firmas usa claveGlobal(firmaId, id). Aquí se busca, filtra, ordena, cuenta, suma con decimal.js y da formato.
// Las decisiones de la sesión (registrar, marcar por liquidar, preguntar) se superponen con `conDecision`.
import { FIRMAS, claveGlobal, datosDe, extraDe, nombreFirma, precargarExtras } from '@/datos/firmas'
import { nombrePersona } from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaCorta, mesCorto, numero, plural } from '@/varenne/formato'
import { Decimal } from '@/varenne/decimal'
import type { DatosApex, EstadoMovimiento, ItemCola, Movimiento, TipoMovimiento } from '@/varenne/tipos'
import type { DecisionMovimiento } from '@/comp/sesion'
import { haceCuanto } from '@/comp/sesion'

await Promise.all(FIRMAS.map((f) => precargarExtras(f.id, ['operacion'])))

export const ETIQUETA_TIPO: Record<TipoMovimiento, string> = {
  aporte: 'Aporte',
  retiro: 'Retiro',
  dividendo: 'Dividendo',
  cupon: 'Cupón',
  comision: 'Comisión',
  compra: 'Compra',
  venta: 'Venta',
  sin_clasificar: 'Sin tipo',
}

export type ClaveEstado = 'done' | 'uncl' | 'q' | 'open' | 'pend'
interface Estado {
  clave: ClaveEstado
  sq: string
  chip: string
  texto: string
  why: string
}

const ESTADOS: Record<EstadoMovimiento, Estado> = {
  confirmado: { clave: 'done', sq: 'ok', chip: 'c-ok', texto: 'Cuadrado', why: 'Registrado y cuadra con la cartola.' },
  pendiente_confirmar: { clave: 'q', sq: 'wait', chip: 'c-wait', texto: 'En pregunta', why: 'varenne preguntó y espera la respuesta.' },
  sin_clasificar: { clave: 'uncl', sq: 'resp', chip: 'c-resp', texto: 'Por clasificar', why: 'Entró de la cartola y falta definir qué es.' },
  diferencia_revision: { clave: 'open', sq: 'err', chip: 'c-err', texto: 'No cuadra con la cartola', why: 'Falta el movimiento de caja equivalente en la cartola.' },
  en_proceso: { clave: 'pend', sq: 'pend', chip: 'c-pend', texto: 'Por liquidar', why: 'Operado; liquida después del corte.' },
}

// ───────────────────────── contexto por firma ─────────────────────────

interface Operacion {
  umbralGrande: Record<string, string>
  grandes: string[]
  movimientos: Record<string, { hash: string; liquidacion: string; precio: string | null }>
  items: Record<string, { propuesta: { texto: string; certeza: string } | null } | undefined>
  proximos30: { desde: string; hasta: string; eventos: { fecha: string; texto: string; carteras: number; moneda: string; monto: string }[] }
}

interface Ctx {
  id: string
  corto: string
  d: DatosApex
  op: Operacion
  grandes: Set<string>
  nombre: { familia: Map<string, string>; cartera: Map<string, string>; custodio: Map<string, string> }
  cuentas: Map<string, DatosApex['cuentas'][number]>
  instrumentos: Map<string, DatosApex['instrumentos'][number]>
  items: Map<string, ItemCola>
}

const CTX: ReadonlyMap<string, Ctx> = new Map(
  FIRMAS.map((f) => {
    const d = datosDe(f.id)
    const op = extraDe<Operacion>(f.id, 'operacion')
    const ctx: Ctx = {
      id: f.id,
      corto: f.corto,
      d,
      op,
      grandes: new Set(op.grandes),
      nombre: {
        familia: new Map(d.familias.map((x) => [x.id, x.nombre])),
        cartera: new Map(d.carteras.map((x) => [x.id, x.nombre])),
        custodio: new Map(d.custodios.map((x) => [x.id, x.nombre])),
      },
      cuentas: new Map(d.cuentas.map((x) => [x.id, x])),
      instrumentos: new Map(d.instrumentos.map((x) => [x.id, x])),
      items: new Map(d.cola.map((x) => [x.codigo, x])),
    }
    return [f.id, ctx] as const
  }),
)
const ctx = (id: string): Ctx => {
  const c = CTX.get(id)
  if (!c) throw new Error(`Firma desconocida: ${id}`)
  return c
}
const custodioDe = (c: Ctx, id: string) => c.nombre.custodio.get(id) ?? id

/** Corte común de las firmas (todas cierran el 30-11-2026). */
export const CORTE = ctx(FIRMAS[0]!.id).d.firma.corte
export const MES = CORTE.slice(0, 7)
export const ID_FIRMAS = FIRMAS.map((f) => f.id)

const montoCd = (valor: string, moneda: string): string => `${numero(valor, decimalesDe(moneda))} ${etiquetaMoneda(moneda)}`
const textoUmbral = (c: Ctx, moneda: string): string => montoCd(c.op.umbralGrande[moneda] ?? '0', moneda)
/** Umbral de movimiento grande de las firmas elegidas: «20.000.000 CLP · 25.000,00 USD…» o «distinto por cliente». */
export function textoUmbrales(firmas: readonly string[]): string {
  const textos = [...new Set(firmas.map((id) => Object.keys(ctx(id).op.umbralGrande).map((m) => textoUmbral(ctx(id), m)).join(' · ')))]
  return textos.length === 1 ? textos[0]! : 'el umbral propio de cada cliente'
}

// ───────────────────────── filas ─────────────────────────

export interface FilaMov {
  id: string
  /** claveGlobal(firmaId, id): única entre firmas. */
  clave_: string
  firmaId: string
  firma: string
  fecha: string
  date: string
  cust: string
  acc: string
  client: string
  familiaId: string
  /** claveGlobal(firmaId, familiaId) y claveGlobal(firmaId, cuentaId). */
  famKey: string
  ctaKey: string
  cuentaId: string
  tipoKey: TipoMovimiento
  type: string
  typeSub: string
  inst: string
  ids: string
  qty: string
  amt: string
  amtCls: string
  ccy: string
  sq: string
  chip: string
  state: string
  why: string
  estado: EstadoMovimiento
  clave: ClaveEstado
  monto: string
  moneda: string
  custodioId: string
  propTipo: string
  conItem: boolean
  porLiquidar: boolean
  big: boolean
  bigLbl: string
  umbral: string
  proposal: string
  vdate: string
  liq: string
  line: string
  hash: string
  px: string
  title: string
  glosa: string
  dateFull: string
  /** Decisión de la sesión superpuesta (si la hay). */
  decision: DecisionMovimiento | null
}

const OPCIONES_TIPO: readonly TipoMovimiento[] = ['aporte', 'retiro', 'dividendo', 'cupon', 'comision', 'compra', 'venta']
export const opcionesRegistro = (): { v: string; n: string }[] => OPCIONES_TIPO.map((t) => ({ v: t, n: ETIQUETA_TIPO[t] }))

const liquidacionDe = (c: Ctx, m: Movimiento): string => c.op.movimientos[m.id]?.liquidacion ?? m.liquidacion ?? m.fecha
function textoPropuesta(c: Ctx, i: ItemCola): string {
  const p = i.propuesta ?? c.op.items[i.codigo]?.propuesta ?? null
  return p ? `${p.texto} (certeza ${p.certeza})` : 'Sin propuesta: el caso se resuelve a mano.'
}
function tipoPropuesto(c: Ctx, m: Movimiento): TipoMovimiento {
  const it = m.itemId ? c.items.get(m.itemId) : undefined
  const p = (it?.propuesta?.texto ?? c.op.items[m.itemId ?? '']?.propuesta?.texto ?? '').toLowerCase()
  const t = OPCIONES_TIPO.find((x) => p.includes(ETIQUETA_TIPO[x].toLowerCase()))
  return t ?? (m.tipo === 'sin_clasificar' ? 'aporte' : m.tipo)
}
function porQue(c: Ctx, m: Movimiento): string {
  const it = m.itemId ? c.items.get(m.itemId) : undefined
  const liq = liquidacionDe(c, m)
  switch (m.estado) {
    case 'sin_clasificar':
      return it?.detalle ?? ESTADOS.sin_clasificar.why
    case 'pendiente_confirmar':
      return it?.pregunta ? `${it.pregunta.texto} Si no responde: ${it.pregunta.siNoResponde}` : (it?.detalle ?? ESTADOS.pendiente_confirmar.why)
    case 'diferencia_revision':
      return it?.detalle ?? ESTADOS.diferencia_revision.why
    case 'en_proceso':
      return `Operado el ${fecha(m.fecha)}; liquida el ${fecha(liq)}. Si ese día no aparece en la cartola, pasa a «No cuadra con la cartola».`
    default:
      return liq > m.fecha
        ? `Operado el ${fecha(m.fecha)} y liquidado el ${fecha(liq)}; cuadra con la cartola de ${custodioDe(c, m.custodioId)}.`
        : `Registrado y cuadra con la cartola de ${custodioDe(c, m.custodioId)}.`
  }
}

function aFila(c: Ctx, m: Movimiento): FilaMov {
  const ins = m.instrumentoId ? c.instrumentos.get(m.instrumentoId) : undefined
  const cta = c.cuentas.get(m.cuentaId)
  const est = ESTADOS[m.estado]
  const it = m.itemId ? c.items.get(m.itemId) : undefined
  const opm = c.op.movimientos[m.id]
  const liq = liquidacionDe(c, m)
  const montoTxt = numero(m.monto, decimalesDe(m.moneda), true)
  return {
    id: m.id,
    clave_: claveGlobal(c.id, m.id),
    firmaId: c.id,
    firma: c.corto,
    fecha: m.fecha,
    date: fechaCorta(m.fecha),
    cust: custodioDe(c, m.custodioId),
    acc: cta ? cta.referencia : m.cuentaId,
    client: `${c.corto} · ${c.nombre.familia.get(m.familiaId) ?? m.familiaId} · ${c.nombre.cartera.get(m.carteraId) ?? m.carteraId}`,
    familiaId: m.familiaId,
    famKey: claveGlobal(c.id, m.familiaId),
    ctaKey: claveGlobal(c.id, m.cuentaId),
    cuentaId: m.cuentaId,
    tipoKey: m.tipo,
    type: ETIQUETA_TIPO[m.tipo],
    typeSub: m.categoria,
    inst: ins?.nombre ?? m.glosaOrigen,
    ids: ins ? [ins.isin, ins.nemotecnico].filter((x): x is string => !!x).join(' · ') : m.categoria,
    qty: m.cantidad === null ? '—' : numero(m.cantidad, ins?.decimalesCantidad ?? 0),
    amt: montoTxt,
    amtCls: m.monto.startsWith('-') ? 'neg' : '',
    ccy: m.moneda,
    sq: est.sq,
    chip: est.chip,
    state: est.texto,
    why: porQue(c, m),
    estado: m.estado,
    clave: est.clave,
    monto: m.monto,
    moneda: m.moneda,
    custodioId: m.custodioId,
    propTipo: tipoPropuesto(c, m),
    conItem: m.itemId !== null,
    porLiquidar: liq > CORTE,
    big: c.grandes.has(m.id),
    bigLbl: `Grande · sobre ${textoUmbral(c, m.moneda)}`,
    umbral: textoUmbral(c, m.moneda),
    proposal: it ? textoPropuesta(c, it) : 'No requiere: el movimiento cuadra con la cartola.',
    vdate: fecha(liq),
    liq,
    line: m.id,
    hash: opm?.hash ? `sha256 ${opm.hash.slice(0, 8)}…${opm.hash.slice(-4)}` : '—',
    px: opm?.precio ? `${numero(opm.precio, (ins?.moneda ?? m.moneda) === 'CLP' ? 2 : 4)} ${m.moneda}` : 'No aplica',
    title: `${m.tipo === 'sin_clasificar' ? 'Movimiento por clasificar' : ETIQUETA_TIPO[m.tipo]} · ${montoTxt} ${etiquetaMoneda(m.moneda)}`,
    glosa: ins ? m.glosaOrigen : '',
    dateFull: `operado el ${fecha(m.fecha)}`,
    decision: null,
  }
}

/** Superpone la decisión de la sesión a la fila (sin tocar montos ni datos de origen). */
export function conDecision(f: FilaMov, dec: DecisionMovimiento | undefined, ahora: number = Date.now()): FilaMov {
  if (!dec) return f
  const quien = nombrePersona(dec.personaId)
  const cuando = haceCuanto(dec.en, ahora)
  if (dec.accion === 'registrado') {
    const tipo = dec.tipo ?? f.propTipo
    const tl = ETIQUETA_TIPO[tipo as TipoMovimiento] ?? tipo
    return {
      ...f,
      decision: dec,
      tipoKey: tipo as TipoMovimiento,
      type: tl,
      typeSub: `Registrado por ${quien} · ${cuando}`,
      clave: 'done',
      sq: 'ok',
      chip: 'c-ok',
      state: 'Registrado',
      why: `Registrado por ${quien} ${cuando} como ${tl.toLowerCase()}. Queda en la bitácora y entra a la corrida siguiente.`,
      title: `${tl} · ${f.amt} ${etiquetaMoneda(f.moneda)}`,
    }
  }
  if (dec.accion === 'por_liquidar') {
    return {
      ...f,
      decision: dec,
      clave: 'pend',
      sq: 'pend',
      chip: 'c-pend',
      state: 'Por liquidar',
      why: `Marcado por ${quien} ${cuando} como por liquidar. varenne lo vuelve a revisar con la cartola siguiente; si sigue sin salida de caja, pregunta al custodio.`,
    }
  }
  const a = dec.destino === 'custodio' ? `al custodio (${f.cust})` : `a ${nombreFirma(f.firmaId)}`
  return {
    ...f,
    decision: dec,
    clave: 'q',
    sq: 'wait',
    chip: 'c-wait',
    state: 'En pregunta',
    why: `${quien} preguntó ${a} ${cuando}: «${dec.texto ?? '¿Qué es este movimiento?'}». varenne espera la respuesta.`,
  }
}

// ───────────────────────── períodos ─────────────────────────

export interface Periodo {
  id: string
  nombre: string
  desde: string
  hasta: string
  /** Mes cuyo cierre persistido alimenta el flujo de caja. */
  mes: string
}
const FECHAS_MOV = [...new Set([...CTX.values()].flatMap((c) => c.d.movimientos.map((m) => m.fecha)))].sort()
const MESES_MOV = [...new Set(FECHAS_MOV.map((f) => f.slice(0, 7)))].sort().reverse()
const finDeMes = (mes: string): string => FECHAS_MOV.filter((f) => f.startsWith(mes)).pop() ?? `${mes}-28`
const hace7 = new Date(Date.parse(`${CORTE}T00:00:00Z`) - 6 * 86400000).toISOString().slice(0, 10)
export const PERIODOS: readonly Periodo[] = [
  ...MESES_MOV.map((mes, i) => ({
    id: mes,
    nombre: `${i === 0 ? 'Mes del corte · ' : ''}${mesCorto(`${mes}-01`)}`,
    desde: `${mes}-01`,
    hasta: finDeMes(mes),
    mes,
  })),
  { id: 'semana', nombre: `Últimos 7 días · ${fechaCorta(hace7)} al ${fechaCorta(CORTE)}`, desde: hace7, hasta: CORTE, mes: MES },
  { id: 'dia', nombre: `Día del corte · ${fechaCorta(CORTE)}`, desde: CORTE, hasta: CORTE, mes: MES },
]
export const periodo = (id: string): Periodo => PERIODOS.find((p) => p.id === id) ?? PERIODOS[0]!
export const rangoTexto = (p: Periodo): string => (p.desde === p.hasta ? fecha(p.desde) : `${fechaCorta(p.desde)} al ${fecha(p.hasta)}`)

const orden = (a: FilaMov, b: FilaMov) =>
  a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.firmaId !== b.firmaId ? (a.firmaId < b.firmaId ? -1 : 1) : a.id < b.id ? 1 : -1

/** Movimientos del período de las firmas elegidas, del más nuevo al más antiguo. */
export const filas = (p: Periodo, firmas: readonly string[]): FilaMov[] =>
  firmas
    .flatMap((id) => {
      const c = ctx(id)
      return c.d.movimientos.filter((m) => m.fecha >= p.desde && m.fecha <= p.hasta).map((m) => aFila(c, m))
    })
    .sort(orden)

/** Una fila por clave global (para el panel de detalle, en cualquier período). */
export function filaPorClave(clave: string): FilaMov | null {
  const i = clave.indexOf('/')
  const c = CTX.get(clave.slice(0, i))
  const m = c?.d.movimientos.find((x) => x.id === clave.slice(i + 1))
  return c && m ? aFila(c, m) : null
}

export const agrupadas = (fs: readonly FilaMov[]): { day: string; n: string; net: string; rows: FilaMov[] }[] => {
  const dias = [...new Set(fs.map((f) => f.fecha))]
  return dias.map((d) => {
    const rows = fs.filter((f) => f.fecha === d)
    return { day: fecha(d), n: plural(rows.length, 'movimiento', 'movimientos'), net: netoCorto(rows), rows }
  })
}

/** Custodios distintos presentes en un conjunto de filas (por firma: el mismo custodio de dos firmas cuenta una vez). */
export const custodiosEn = (fs: readonly FilaMov[]): number => new Set(fs.map((f) => f.custodioId)).size
/** «corrida RUN-…» de una firma o «4 corridas» con todas. */
export const corridas = (firmas: readonly string[]): string =>
  firmas.length === 1 ? `corrida ${ctx(firmas[0]!).d.snapshot.runId}` : plural(firmas.length, 'corrida', 'corridas')

export const tiposPresentes = (fs: readonly FilaMov[]): { key: TipoMovimiento; nombre: string }[] => {
  const ord: TipoMovimiento[] = ['aporte', 'retiro', 'compra', 'venta', 'dividendo', 'cupon', 'comision', 'sin_clasificar']
  const hay = new Set(fs.map((f) => f.tipoKey))
  return ord.filter((t) => hay.has(t)).map((t) => ({ key: t, nombre: ETIQUETA_TIPO[t] }))
}

/** Familias (o clientes) de las firmas elegidas; el valor es la clave global. Con varias firmas, «Arrayán · …». */
export const opcionesFamilia = (firmas: readonly string[]) =>
  firmas.flatMap((id) => {
    const c = ctx(id)
    return c.d.familias.map((f) => ({ v: claveGlobal(id, f.id), name: firmas.length > 1 ? `${c.corto} · ${f.nombre}` : f.nombre }))
  })
export const opcionesCuenta = (firmas: readonly string[], famKey: string) =>
  firmas.flatMap((id) => {
    const c = ctx(id)
    return c.d.cuentas
      .filter((x) => famKey === 'all' || claveGlobal(id, x.familiaId) === famKey)
      .map((x) => ({ v: claveGlobal(id, x.id), name: `${firmas.length > 1 ? `${c.corto} · ` : ''}${custodioDe(c, x.custodioId)} ${x.referencia}` }))
  })

export { plural }

// ───────────────────────── sumas (decimal.js) ─────────────────────────

const sumaDe = (fs: readonly FilaMov[]) => fs.reduce((t, f) => t.plus(f.monto), new Decimal(0))
/** Importe corto: CLP en millones con un decimal («+674,0 MM CLP»); otras monedas completas («+3.685,69 USD»). */
function corto(v: InstanceType<typeof Decimal>, moneda: string): string {
  return moneda === 'CLP'
    ? `${numero(v.div(1_000_000).toFixed(1), 1, true)} MM CLP`
    : `${numero(v.toFixed(), decimalesDe(moneda), true)} ${etiquetaMoneda(moneda)}`
}
/** Neto en CLP de un grupo de filas, en millones. */
export const netoMM = (fs: readonly FilaMov[]): string => corto(sumaDe(fs.filter((f) => f.moneda === 'CLP')), 'CLP')
/** Magnitud del neto CLP (solo para elegir qué grupo explica el período; no se muestra). */
export const magnitudCLP = (fs: readonly FilaMov[]): number => sumaDe(fs.filter((f) => f.moneda === 'CLP')).abs().toNumber()
/** Neto por moneda en formato corto, «+664,0 MM CLP y +1.234,56 USD»; con abs, suma de magnitudes. */
export function netoCorto(fs: readonly FilaMov[], abs = false): string {
  const monedas = [...new Set(fs.map((f) => f.moneda))].sort((a, b) => (a === 'CLP' ? -1 : b === 'CLP' ? 1 : a.localeCompare(b)))
  return monedas
    .map((mon) => {
      const de = fs.filter((f) => f.moneda === mon)
      const v = abs ? de.reduce((t, f) => t.plus(new Decimal(f.monto).abs()), new Decimal(0)) : sumaDe(de)
      return abs ? corto(v, mon).replace(/^\+/, '') : corto(v, mon)
    })
    .join(' y ')
}

// ───────────────────────── bosque: un resumen por cliente (firma) ─────────────────────────

export interface ResumenCliente {
  id: string
  nombre: string
  n: string
  neto: string
  uncl: number
  q: number
  open: number
  big: number
  sub: string
}
/** Una ficha por firma con lo que pasa en el período (las filas ya traen la decisión de la sesión superpuesta). */
export function porCliente(fs: readonly FilaMov[], firmas: readonly string[]): ResumenCliente[] {
  return firmas.map((id) => {
    const de = fs.filter((f) => f.firmaId === id)
    const uncl = de.filter((f) => f.clave === 'uncl').length
    const q = de.filter((f) => f.clave === 'q').length
    const open = de.filter((f) => f.clave === 'open').length
    const big = de.filter((f) => f.big).length
    const pend = [uncl && `${uncl} por clasificar`, q && `${q} en pregunta`, open && `${open} no cuadran`].filter(Boolean)
    return {
      id,
      nombre: nombreFirma(id),
      n: plural(de.length, 'movimiento', 'movimientos'),
      neto: de.length ? `neto ${netoCorto(de)}` : 'sin movimientos en el período',
      uncl,
      q,
      open,
      big,
      sub: pend.length ? pend.join(' · ') : 'todo cuadra con la cartola',
    }
  })
}

// ───────────────────────── flujo de caja (puente persistido por firma, sumado con decimal.js) ─────────────────────────

export interface FilaFlujo {
  label: string
  v: string
  left: string
  width: string
  cls: string
}
const FILAS_FLUJO: readonly { clave: string; etiqueta: string; cls: string }[] = [
  { clave: 'aportes', etiqueta: 'Aportes', cls: '' },
  { clave: 'retiros', etiqueta: 'Retiros', cls: '' },
  { clave: 'ingresos', etiqueta: 'Dividendos e intereses', cls: '' },
  { clave: 'gastos', etiqueta: 'Comisiones y gastos', cls: '' },
  { clave: 'pendiente', etiqueta: 'Por clasificar', cls: 'plum' },
]
const mm = (v: InstanceType<typeof Decimal>, moneda: string, signo = true): string =>
  moneda === 'CLP' ? `${numero(v.div(1_000_000).toFixed(1), 1, signo)} MM CLP` : `${numero(v.div(1_000_000).toFixed(2), 2, signo)} MM ${etiquetaMoneda(moneda)}`
/** Ancho de barra relativo a la mayor magnitud del bloque: geometría de pantalla, no un cálculo financiero. */
const ancho = (v: InstanceType<typeof Decimal>, max: InstanceType<typeof Decimal>): string =>
  max.isZero() || v.isZero() ? '0' : Decimal.max(new Decimal('0.5'), v.abs().div(max).times(100)).toFixed(1)

export interface VistaFlujo {
  titulo: string
  rango: string
  filas: FilaFlujo[]
  nota: string
}
/**
 * Flujo de caja del mes: el puente persistido del alcance de cada firma (organización o familia), sumado por moneda con
 * decimal.js entre firmas (nunca se mezclan monedas). Por cuenta el puente no existe: se pide quitar ese filtro.
 */
export function vistaFlujo(mes: string, firmas: readonly string[], famKey: string, ctaKey: string): VistaFlujo {
  const nombreMes = mesCorto(`${mes}-01`)
  const cierre = ctx(firmas[0] ?? ID_FIRMAS[0]!).d.firma.cierres.find((c) => c.startsWith(mes)) ?? CORTE
  const rango = `${fechaCorta(`${mes}-01`)} al ${fecha(cierre)}`
  if (ctaKey !== 'all')
    return { titulo: `Flujo de caja de ${nombreMes}`, rango, filas: [], nota: 'El flujo de caja se lleva por cartera, familia y firma, no por cuenta. Quita el filtro de cuenta para verlo.' }
  const sumas = new Map<string, { lineas: Map<string, InstanceType<typeof Decimal>>; neto: InstanceType<typeof Decimal>; caja: InstanceType<typeof Decimal> | null }>()
  for (const id of firmas) {
    const c = ctx(id)
    const clave = famKey === 'all' ? 'organizacion' : famKey.startsWith(`${id}/`) ? `familia:${famKey.slice(id.length + 1)}` : null
    if (clave === null) continue
    const a = c.d.alcances[clave]
    for (const r of a?.monedas ?? []) {
      const v = r.ventanas[mes]
      if (!v) continue
      const s = sumas.get(r.moneda) ?? { lineas: new Map(), neto: new Decimal(0), caja: new Decimal(0) }
      s.neto = s.neto.plus(v.flujosNetos ?? '0')
      for (const l of v.puente) if (l.monto !== null) s.lineas.set(l.clave, (s.lineas.get(l.clave) ?? new Decimal(0)).plus(l.monto))
      const caja = mes === MES ? r.asignacion.clase.find((l) => l.clave === 'caja')?.valor : undefined
      s.caja = s.caja !== null && caja !== undefined && caja !== null ? s.caja.plus(caja) : null
      sumas.set(r.moneda, s)
    }
  }
  const monedas = [...sumas.keys()].sort((a, b) => (a === 'CLP' ? -1 : b === 'CLP' ? 1 : a.localeCompare(b)))
  const filasF: FilaFlujo[] = monedas.flatMap((mon) => {
    const s = sumas.get(mon)!
    const vals = FILAS_FLUJO.map((x) => s.lineas.get(x.clave) ?? null)
    const max = vals.reduce<InstanceType<typeof Decimal>>((m, v) => (v !== null && v.abs().gt(m) ? v.abs() : m), new Decimal(0))
    return [
      { label: `Flujo en ${etiquetaMoneda(mon)} · flujos netos ${mm(s.neto, mon)}`, v: '', left: '0', width: '0', cls: 'total' },
      ...FILAS_FLUJO.map((x, i) => {
        const v = vals[i] ?? null
        return {
          label: x.etiqueta,
          v: v === null ? '—' : mm(v, mon),
          left: '0',
          width: v === null ? '0' : ancho(v, max),
          cls: [x.cls, v === null || v.isZero() ? 'zero' : '', v !== null && v.isNeg() ? 'down' : 'up'].filter(Boolean).join(' '),
        }
      }),
      { label: `Caja al cierre · ${fecha(cierre)}`, v: s.caja === null ? '—' : mm(s.caja, mon, false), left: '0', width: '0', cls: 'total' },
    ]
  })
  const quien = firmas.length > 1 ? `${firmas.length} clientes del BPO, sumados por moneda` : nombreFirma(firmas[0] ?? '')
  return {
    titulo: `Flujo de caja de ${nombreMes}: aportes, retiros, ingresos y gastos por moneda.`,
    rango,
    filas: filasF,
    nota: filasF.length
      ? `Cifras persistidas del cierre de ${nombreMes} · ${fecha(cierre)} · ${quien}. Las barras comparan magnitudes dentro de la moneda.`
      : 'No hay flujos de caja registrados en este período.',
  }
}

const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
/** Eventos de caja conocidos de los próximos 30 días de las firmas elegidas; el resumen suma por moneda con decimal.js. */
export function proximos30(firmas: readonly string[]): { titulo: string; filas: { d: string; t: string; v: string; neg: boolean }[]; nota: string } {
  const evs = firmas
    .flatMap((id) => ctx(id).op.proximos30.eventos.map((e) => ({ ...e, firma: ctx(id).corto })))
    .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
  const res = new Map<string, { entran: InstanceType<typeof Decimal>; salen: InstanceType<typeof Decimal> }>()
  for (const e of evs) {
    const r = res.get(e.moneda) ?? { entran: new Decimal(0), salen: new Decimal(0) }
    if (e.monto.startsWith('-')) r.salen = r.salen.plus(new Decimal(e.monto).abs())
    else r.entran = r.entran.plus(e.monto)
    res.set(e.moneda, r)
  }
  const fmt = (v: InstanceType<typeof Decimal>, mon: string, signo = false) =>
    mon === 'CLP' ? `${numero(v.div(1_000_000).toFixed(1), 1, signo)} MM` : `${numero(v.toFixed(2), 2, signo)} ${etiquetaMoneda(mon)}`
  const p = ctx(firmas[0] ?? ID_FIRMAS[0]!).op.proximos30
  return {
    titulo: `Próximos 30 días: ${[...res.entries()].map(([mon, r]) => `en ${etiquetaMoneda(mon)} entran ${fmt(r.entran, mon)} y salen ${fmt(r.salen, mon)}`).join('; ')}.`,
    filas: evs.map((e) => ({
      d: `${Number(e.fecha.slice(8, 10))} ${MES_CORTO[Number(e.fecha.slice(5, 7)) - 1] ?? ''}`,
      t: `${firmas.length > 1 ? `${e.firma} · ` : ''}${e.texto} · ${plural(e.carteras, 'cartera', 'carteras')} · ${etiquetaMoneda(e.moneda)}`,
      v: fmt(new Decimal(e.monto), e.moneda, true),
      neg: e.monto.startsWith('-'),
    })),
    nota: `Del ${fecha(p.desde)} al ${fecha(p.hasta)}, ${firmas.length > 1 ? 'todos los clientes' : 'toda la firma'}. Eventos conocidos por mandato, tabla de desarrollo y calendario de cada fondo · pesos en MM, dólares completos. No depende del período elegido.`,
  }
}

// ───────────────────────── histórico (todas las páginas, filtros y orden propios) ─────────────────────────

export type ColumnaHist = 'fecha' | 'liquidacion' | 'cuenta' | 'tipo' | 'instrumento' | 'cantidad' | 'monto' | 'moneda' | 'custodio' | 'estado'
export interface ParamsHist {
  desde: string
  hasta: string
  q: string
  familia: string
  cuenta: string
  tipo: string
  estado: string
  custodio: string
  moneda: string
  orden: ColumnaHist
  dir: 'asc' | 'desc'
  pagina: number
  tamano: number
}
export const PARAMS_HIST: ParamsHist = {
  desde: '',
  hasta: '',
  q: '',
  familia: 'all',
  cuenta: 'all',
  tipo: 'all',
  estado: 'all',
  custodio: 'all',
  moneda: 'all',
  orden: 'fecha',
  dir: 'desc',
  pagina: 1,
  tamano: 25,
}
const COLUMNAS: readonly { k: ColumnaHist; label: string; num: boolean; w: string }[] = [
  { k: 'fecha', label: 'Operación', num: true, w: 'w2' },
  { k: 'liquidacion', label: 'Liquidación', num: true, w: 'w2' },
  { k: 'cuenta', label: 'Cuenta', num: false, w: 'w3' },
  { k: 'tipo', label: 'Tipo', num: false, w: 'w2' },
  { k: 'instrumento', label: 'Instrumento', num: false, w: 'w4' },
  { k: 'cantidad', label: 'Cantidad', num: true, w: 'w2' },
  { k: 'monto', label: 'Monto', num: true, w: 'w2' },
  { k: 'moneda', label: 'Moneda', num: false, w: 'w1' },
  { k: 'custodio', label: 'Custodio', num: false, w: 'w2' },
  { k: 'estado', label: 'Estado', num: false, w: 'w3' },
]
const ORDEN_ESTADOS: readonly ClaveEstado[] = ['done', 'uncl', 'q', 'open', 'pend']
const ROTULO_CLAVE: Record<ClaveEstado, string> = { done: 'Cuadrado', uncl: 'Por clasificar', q: 'En pregunta', open: 'No cuadra con la cartola', pend: 'Por liquidar' }

const valorOrden = (f: FilaMov, k: ColumnaHist): string =>
  k === 'fecha' ? f.fecha : k === 'liquidacion' ? f.liq : k === 'cuenta' ? `${f.firma} ${f.acc}` : k === 'tipo' ? f.type : k === 'instrumento' ? f.inst : k === 'moneda' ? f.moneda : k === 'custodio' ? f.cust : k === 'estado' ? f.state : k === 'cantidad' ? f.qty : f.monto
function comparar(a: FilaMov, b: FilaMov, k: ColumnaHist): number {
  if (k === 'monto') return a.moneda === b.moneda ? new Decimal(a.monto).cmp(b.monto) : a.moneda.localeCompare(b.moneda)
  return valorOrden(a, k).localeCompare(valorOrden(b, k), 'es', { numeric: true, sensitivity: 'base' })
}

/** Todos los movimientos de las firmas elegidas (con la sesión superpuesta), filtrados y ordenados, sin paginar. */
export function filasHistorico(p: ParamsHist, firmas: readonly string[], decisiones: Readonly<Record<string, DecisionMovimiento>>, ahora: number): FilaMov[] {
  const desde = p.desde || FECHAS_MOV[0] || CORTE
  const hasta = p.hasta || FECHAS_MOV[FECHAS_MOV.length - 1] || CORTE
  const [lo, hi] = desde <= hasta ? [desde, hasta] : [hasta, desde]
  const q = p.q.trim().toLowerCase()
  const rs = firmas
    .flatMap((id) => ctx(id).d.movimientos.map((m) => aFila(ctx(id), m)))
    .map((f) => conDecision(f, decisiones[f.clave_], ahora))
    .filter(
      (f) =>
        f.fecha >= lo &&
        f.fecha <= hi &&
        (p.familia === 'all' || f.famKey === p.familia) &&
        (p.cuenta === 'all' || f.ctaKey === p.cuenta) &&
        (p.tipo === 'all' || f.tipoKey === p.tipo) &&
        (p.estado === 'all' || f.clave === p.estado) &&
        (p.custodio === 'all' || f.cust === p.custodio) &&
        (p.moneda === 'all' || f.moneda === p.moneda) &&
        (!q || `${f.inst} ${f.ids} ${f.acc} ${f.cuentaId} ${f.client} ${f.glosa} ${f.type}`.toLowerCase().includes(q)),
    )
  const s = p.dir === 'desc' ? -1 : 1
  return rs.sort((a, b) => comparar(a, b, p.orden) * s || b.fecha.localeCompare(a.fecha) || a.clave_.localeCompare(b.clave_))
}

export interface CeldaHist {
  cls: string
  t: string
  s: string
  chip: string
}
export function vistaHistorico(p: ParamsHist, firmas: readonly string[], decisiones: Readonly<Record<string, DecisionMovimiento>>, ahora: number) {
  const rs = filasHistorico(p, firmas, decisiones, ahora)
  const total = firmas.reduce((n, id) => n + ctx(id).d.movimientos.length, 0)
  const n = rs.length
  const paginas = Math.max(1, Math.ceil(n / p.tamano))
  const pg = Math.min(Math.max(1, p.pagina), paginas)
  const i0 = (pg - 1) * p.tamano
  const cls = (k: ColumnaHist, extra = '') => {
    const c = COLUMNAS.find((x) => x.k === k)
    return `hx-c ${c?.w ?? 'w2'}${c?.num ? ' n' : ''}${extra ? ` ${extra}` : ''}`
  }
  const celdas: CeldaHist[][] = rs.slice(i0, i0 + p.tamano).map((f) => {
    const c = (k: ColumnaHist, t: string, extra = '', sub = '', chip = ''): CeldaHist => ({ cls: cls(k, extra), t: t || '—', s: sub, chip })
    return [
      c('fecha', fecha(f.fecha)),
      c('liquidacion', f.vdate),
      c('cuenta', f.acc, 'b', f.client),
      c('tipo', f.type, '', f.decision ? f.typeSub : ''),
      c('instrumento', f.inst, '', f.ids),
      c('cantidad', f.qty, f.qty === '—' ? 'mut' : ''),
      c('monto', f.amt, `b${f.amtCls ? ' neg' : ''}`),
      c('moneda', etiquetaMoneda(f.moneda)),
      c('custodio', f.cust),
      c('estado', f.state, '', '', f.sq),
    ]
  })
  const universo = firmas.flatMap((id) => ctx(id).d.movimientos)
  const custodios = [...new Set(firmas.flatMap((id) => ctx(id).d.custodios.map((x) => x.nombre)))].sort((a, b) => a.localeCompare(b, 'es'))
  const monedas = [...new Set(universo.map((m) => m.moneda))].sort()
  const todos = (op: { v: string; n: string }[], et = 'Todos') => [{ v: 'all', n: et }, ...op]
  const hayFiltros = p.desde !== '' || p.hasta !== '' || p.q.trim() !== '' || [p.familia, p.cuenta, p.tipo, p.estado, p.custodio, p.moneda].some((v) => v !== 'all')
  const N = (x: number) => numero(String(x))
  const ordenTxt =
    p.orden === 'fecha'
      ? p.dir === 'desc'
        ? 'del más nuevo al más antiguo'
        : 'del más antiguo al más nuevo'
      : `ordenado por ${COLUMNAS.find((x) => x.k === p.orden)?.label.toLowerCase() ?? p.orden}${p.dir === 'desc' ? ', descendente' : ', ascendente'}`
  const primera = FECHAS_MOV[0] ?? CORTE
  return {
    filas: rs,
    min: primera,
    max: FECHAS_MOV[FECHAS_MOV.length - 1] ?? CORTE,
    titulo: 'Histórico de movimientos',
    sub: `Todos los movimientos desde el ${fecha(primera)} por día de operación${firmas.length > 1 ? `, de ${firmas.length} clientes` : ''}. Montos completos en la moneda de cada movimiento: no se suman monedas. Este rango es propio: el selector de período no se aplica aquí.`,
    columnas: COLUMNAS.map((c) => {
      const on = c.k === p.orden
      return {
        k: c.k,
        label: c.label,
        cls: `hx-c ${c.w}${c.num ? ' n' : ''}`,
        aria: on ? (p.dir === 'desc' ? 'descending' : 'ascending') : 'none',
        flecha: on ? (p.dir === 'desc' ? '↓' : '↑') : '',
        title: on ? 'Invertir el orden' : `Ordenar por ${c.label.toLowerCase()}`,
      }
    }),
    celdas,
    selectores: [
      { clave: 'familia', label: firmas.length > 1 ? 'Familia o cliente' : 'Familia', valor: p.familia, opciones: todos(opcionesFamilia(firmas).map((o) => ({ v: o.v, n: o.name }))) },
      { clave: 'cuenta', label: 'Cuenta', valor: p.cuenta, opciones: todos(opcionesCuenta(firmas, p.familia).map((o) => ({ v: o.v, n: o.name })), 'Todas') },
      { clave: 'tipo', label: 'Tipo', valor: p.tipo, opciones: todos(OPCIONES_TIPO.concat(['sin_clasificar']).map((t) => ({ v: t, n: ETIQUETA_TIPO[t] }))) },
      { clave: 'estado', label: 'Estado', valor: p.estado, opciones: todos(ORDEN_ESTADOS.map((e) => ({ v: e, n: ROTULO_CLAVE[e] }))) },
      { clave: 'custodio', label: 'Custodio', valor: p.custodio, opciones: todos(custodios.map((c) => ({ v: c, n: c }))) },
      { clave: 'moneda', label: 'Moneda', valor: p.moneda, opciones: todos(monedas.map((m) => ({ v: m, n: etiquetaMoneda(m) })), 'Todas') },
    ],
    conteo: plural(n, 'movimiento', 'movimientos'),
    orden: ordenTxt + (n !== total ? ` · de ${N(total)} en total` : ''),
    hayFiltros,
    vacio: n === 0,
    paginaTxt: n ? `${N(i0 + 1)}–${N(Math.min(n, i0 + p.tamano))} de ${N(n)}` : '0 de 0',
    paginaDe: `página ${pg} de ${N(paginas)}`,
    sinAnterior: pg <= 1,
    sinSiguiente: pg >= paginas,
    paginas,
    titular: `Histórico de movimientos: ${plural(total, 'movimiento', 'movimientos')} desde el ${fecha(primera)}${firmas.length > 1 ? ` en ${firmas.length} clientes` : ` de ${nombreFirma(firmas[0] ?? '')}`}.`,
    meta: `Del más nuevo al más antiguo · filtra por fecha, familia, tipo, estado, custodio o moneda · ordena con un clic en cada columna · corte al ${fecha(CORTE)}`,
  }
}

/** Columnas del CSV del histórico: lo que se ve, más el cliente (firma). */
export const COLUMNAS_EXPORTAR: { titulo: string; valor: (f: FilaMov) => string }[] = [
  { titulo: 'Cliente', valor: (f) => nombreFirma(f.firmaId) },
  { titulo: 'Operación', valor: (f) => fecha(f.fecha) },
  { titulo: 'Liquidación', valor: (f) => f.vdate },
  { titulo: 'Cuenta', valor: (f) => f.acc },
  { titulo: 'Familia y cartera', valor: (f) => f.client.split(' · ').slice(1).join(' · ') },
  { titulo: 'Tipo', valor: (f) => f.type },
  { titulo: 'Instrumento', valor: (f) => f.inst },
  { titulo: 'Cantidad', valor: (f) => f.qty },
  { titulo: 'Monto', valor: (f) => f.amt },
  { titulo: 'Moneda', valor: (f) => etiquetaMoneda(f.moneda) },
  { titulo: 'Custodio', valor: (f) => f.cust },
  { titulo: 'Estado', valor: (f) => f.state },
  { titulo: 'Movimiento', valor: (f) => f.id },
]
