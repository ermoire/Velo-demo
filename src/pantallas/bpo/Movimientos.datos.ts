// Datos de Movimientos (BPO), leídos de Quillay Patrimonial. Solo busca, filtra, ordena, cuenta y da formato.
// Umbral de movimiento grande, liquidación, huella de la línea, precio de operación y propuestas: src/datos/operacion.
import { DATOS, cuenta, instrumento, nombreCartera, nombreCustodio, nombreFamilia } from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaCorta, mesCorto, numero, plural } from '@/varenne/formato'
import { Decimal } from '@/varenne/decimal'
import type { EstadoMovimiento, Movimiento, TipoMovimiento } from '@/varenne/tipos'
import { CORTE, SIN_DATO, rotuloCorte } from '@/datos/vistas'
import { esGrande, hashCorto, liquidacionDe, movimientoOperacion, textoPropuesta, textoUmbral, textoUmbrales } from '@/datos/operacion'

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

/** Mes de trabajo: el del corte de la firma. */
export const MES = DATOS.firma.corte.slice(0, 7)

export interface FilaMov {
  id: string
  fecha: string
  date: string
  cust: string
  acc: string
  client: string
  familiaId: string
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
  line: string
  hash: string
  px: string
  title: string
  glosa: string
  dateFull: string
}

function precioMov(m: Movimiento, moneda: string): string {
  const p = movimientoOperacion(m.id)?.precio
  return p ? `${numero(p, moneda === 'CLP' ? 2 : 4)} ${m.moneda}` : 'No aplica'
}
const itemDe = (m: Movimiento) => (m.itemId ? DATOS.cola.find((i) => i.codigo === m.itemId) : undefined)
function propuestaMov(m: Movimiento): string {
  const it = itemDe(m)
  return it ? textoPropuesta(it) : 'No requiere: el movimiento cuadra con la cartola.'
}
/** Tipo que propone varenne para el «Registrar como» (palabra clave de la propuesta, o el tipo actual). */
const OPCIONES_TIPO: readonly TipoMovimiento[] = ['aporte', 'retiro', 'dividendo', 'cupon', 'comision', 'compra', 'venta']
function tipoPropuesto(m: Movimiento): string {
  const p = (itemDe(m)?.propuesta?.texto ?? '').toLowerCase()
  const t = OPCIONES_TIPO.find((x) => p.includes(ETIQUETA_TIPO[x].toLowerCase()))
  return t ?? (m.tipo === 'sin_clasificar' ? 'aporte' : m.tipo)
}
export const opcionesRegistro = (): { v: string; n: string }[] => OPCIONES_TIPO.map((t) => ({ v: t, n: ETIQUETA_TIPO[t] }))
/** Por qué está en ese estado: el detalle del ítem de la cola o la regla del estado. */
function porQue(m: Movimiento): string {
  const it = itemDe(m)
  const liq = liquidacionDe(m.id, m.fecha)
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
        ? `Operado el ${fecha(m.fecha)} y liquidado el ${fecha(liq)}; cuadra con la cartola de ${nombreCustodio(m.custodioId)}.`
        : `Registrado y cuadra con la cartola de ${nombreCustodio(m.custodioId)}.`
  }
}
export const UMBRAL_TEXTO = textoUmbrales()

const aFila = (m: Movimiento): FilaMov => {
  const ins = m.instrumentoId ? instrumento(m.instrumentoId) : undefined
  const cta = cuenta(m.cuentaId)
  const est = ESTADOS[m.estado]
  return {
    id: m.id,
    fecha: m.fecha,
    date: fechaCorta(m.fecha),
    cust: nombreCustodio(m.custodioId),
    acc: cta ? `${cta.referencia}` : SIN_DATO,
    client: `${nombreFamilia(m.familiaId)} · ${nombreCartera(m.carteraId)}`,
    familiaId: m.familiaId,
    cuentaId: m.cuentaId,
    tipoKey: m.tipo,
    type: ETIQUETA_TIPO[m.tipo],
    typeSub: m.categoria,
    inst: ins?.nombre ?? m.glosaOrigen,
    ids: ins ? [ins.isin, ins.nemotecnico].filter((x): x is string => !!x).join(' · ') : m.categoria,
    qty: m.cantidad === null ? '—' : numero(m.cantidad, ins?.decimalesCantidad ?? 0),
    amt: numero(m.monto, decimalesDe(m.moneda), true),
    amtCls: m.monto.startsWith('-') ? 'neg' : '',
    ccy: m.moneda,
    sq: est.sq,
    chip: est.chip,
    state: est.texto,
    why: porQue(m),
    estado: m.estado,
    clave: est.clave,
    monto: m.monto,
    moneda: m.moneda,
    custodioId: m.custodioId,
    propTipo: tipoPropuesto(m),
    conItem: m.itemId !== null,
    porLiquidar: liquidacionDe(m.id, m.fecha) > CORTE,
    big: esGrande(m.id),
    bigLbl: `Grande · sobre ${textoUmbral(m.moneda)}`,
    umbral: textoUmbral(m.moneda),
    proposal: propuestaMov(m),
    vdate: fecha(liquidacionDe(m.id, m.fecha)),
    line: m.id,
    hash: movimientoOperacion(m.id)?.hash ? `sha256 ${hashCorto(m.id)}` : '—',
    px: precioMov(m, ins?.moneda ?? m.moneda),
    title: `${m.tipo === 'sin_clasificar' ? 'Movimiento por clasificar' : ETIQUETA_TIPO[m.tipo]} · ${numero(m.monto, decimalesDe(m.moneda), true)} ${etiquetaMoneda(m.moneda)}`,
    glosa: ins ? m.glosaOrigen : '',
    dateFull: `operado el ${fecha(m.fecha)}`,
  }
}

// ───────── períodos (selector «Período»: por mes de operación, la última semana o el día del corte) ─────────
export interface Periodo {
  id: string
  nombre: string
  desde: string
  hasta: string
  /** Mes cuyo cierre persistido alimenta el flujo de caja. */
  mes: string
}
const FECHAS_MOV = [...new Set(DATOS.movimientos.map((m) => m.fecha))].sort()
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
  { id: 'semana', nombre: `Últimos 7 días · ${fechaCorta(hace7)} al ${fechaCorta(CORTE)}`, desde: hace7, hasta: CORTE, mes: CORTE.slice(0, 7) },
  { id: 'dia', nombre: `Día del corte · ${fechaCorta(CORTE)}`, desde: CORTE, hasta: CORTE, mes: CORTE.slice(0, 7) },
]
export const periodo = (id: string): Periodo => PERIODOS.find((p) => p.id === id) ?? PERIODOS[0]!
export const rangoTexto = (p: Periodo): string => (p.desde === p.hasta ? fecha(p.desde) : `${fechaCorta(p.desde)} al ${fecha(p.hasta)}`)

export const filas = (p: Periodo = periodo(MES)): FilaMov[] =>
  DATOS.movimientos
    .filter((m) => m.fecha >= p.desde && m.fecha <= p.hasta)
    .map(aFila)
    .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.id < b.id ? 1 : -1))

export const agrupadas = (fs: readonly FilaMov[]): { day: string; n: string; net: string; rows: FilaMov[] }[] => {
  const dias = [...new Set(fs.map((f) => f.fecha))]
  return dias.map((d) => {
    const rows = fs.filter((f) => f.fecha === d)
    return { day: fecha(d), n: plural(rows.length, 'movimiento', 'movimientos'), net: netoCorto(rows), rows }
  })
}

/** Custodios distintos presentes en un conjunto de filas. */
export const custodiosEn = (fs: readonly FilaMov[]): number => new Set(fs.map((f) => f.custodioId)).size
export const RUN_ID = DATOS.snapshot.runId

export const tiposPresentes = (fs: readonly FilaMov[] = filas()): { key: TipoMovimiento; nombre: string }[] => {
  const orden: TipoMovimiento[] = ['aporte', 'retiro', 'compra', 'venta', 'dividendo', 'cupon', 'comision', 'sin_clasificar']
  const hay = new Set(fs.map((f) => f.tipoKey))
  return orden.filter((t) => hay.has(t)).map((t) => ({ key: t, nombre: ETIQUETA_TIPO[t] }))
}

export const opcionesFamilia = () => DATOS.familias.map((f) => ({ v: f.id, name: f.nombre }))
export const opcionesCuenta = (familiaId: string) =>
  DATOS.cuentas
    .filter((c) => familiaId === 'all' || c.familiaId === familiaId)
    .map((c) => ({ v: c.id, name: `${nombreCustodio(c.custodioId)} ${c.referencia}` }))

export { plural }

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
/** Rótulo de corte para la meta. */
export const corteTexto = rotuloCorte
