// Selectores de cliente/Movimientos: leen el conjunto de ejemplo de Quillay Patrimonial (movimientosDe, series y los
// puentes por alcance de lectura.ts) y dan formato. Ninguna función suma, pondera ni convierte importes: los totales
// por moneda salen del puente persistido del alcance (organización o familia). Umbral de «grande», liquidación, precio
// de operación, propuestas y eventos futuros salen de src/datos/operacion.
// Lo único numérico que se hace aquí es el ANCHO de las barras del flujo (geometría de pantalla, no dinero).
import {
  DATOS,
  alcancePorClave,
  compararDecimal,
  cuenta as cuentaPorId,
  instrumento,
  movimientosDe,
  nombreCartera,
  nombreCustodio,
  nombreFamilia,
} from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaCorta, mesCorto, numero, plural, signo } from '@/varenne/formato'
import type { EstadoMovimiento, Movimiento, TipoMovimiento } from '@/varenne/tipos'
import { CORTE, SIN_DATO, conDato } from './vistas'
import { esGrande, liquidacionDe, movimientoOperacion, textoPropuesta, textoUmbrales } from './operacion'

export const TODOS = 'todos'
export const TODAS = 'todas'

// ───────────────────────── catálogos ─────────────────────────

export const ETIQUETA_TIPO: Record<TipoMovimiento, string> = {
  aporte: 'Aporte',
  retiro: 'Retiro',
  compra: 'Compra',
  venta: 'Venta',
  dividendo: 'Dividendo',
  cupon: 'Cupón',
  comision: 'Comisión',
  sin_clasificar: 'Sin tipo',
}
const ORDEN_TIPOS: readonly TipoMovimiento[] = ['aporte', 'retiro', 'compra', 'venta', 'dividendo', 'cupon', 'comision', 'sin_clasificar']
export const TIPOS: readonly { clave: TipoMovimiento; nombre: string }[] = ORDEN_TIPOS.map((t) => ({ clave: t, nombre: ETIQUETA_TIPO[t] }))

export type ClaveEstado = 'done' | 'uncl' | 'q' | 'open' | 'pend'
interface InfoEstado {
  clave: ClaveEstado
  rotulo: string
  sq: string
  chip: string
}
const ESTADOS: Record<EstadoMovimiento, InfoEstado> = {
  confirmado: { clave: 'done', rotulo: 'Cuadrado', sq: 'ok', chip: 'c-ok' },
  sin_clasificar: { clave: 'uncl', rotulo: 'Por clasificar', sq: 'resp', chip: 'c-resp' },
  pendiente_confirmar: { clave: 'q', rotulo: 'En pregunta', sq: 'wait', chip: 'c-wait' },
  diferencia_revision: { clave: 'open', rotulo: 'No cuadra con la cartola', sq: 'err', chip: 'c-err' },
  en_proceso: { clave: 'pend', rotulo: 'Por liquidar', sq: 'pend', chip: 'c-pend' },
}
const ORDEN_ESTADOS: readonly EstadoMovimiento[] = ['confirmado', 'sin_clasificar', 'pendiente_confirmar', 'diferencia_revision', 'en_proceso']
export const ROTULO_ESTADO: Record<EstadoMovimiento, string> = {
  confirmado: ESTADOS.confirmado.rotulo,
  sin_clasificar: ESTADOS.sin_clasificar.rotulo,
  pendiente_confirmar: ESTADOS.pendiente_confirmar.rotulo,
  diferencia_revision: ESTADOS.diferencia_revision.rotulo,
  en_proceso: ESTADOS.en_proceso.rotulo,
}

/** Rótulo de la fecha de corte para pies y leyendas. */
export const rotuloMov = (): string => `corte ${fecha(CORTE)}`

// ───────────────────────── períodos, clientes y cuentas ─────────────────────────

const FECHAS = DATOS.movimientos.map((m) => m.fecha).sort()
export const PRIMERA_FECHA = FECHAS[0] ?? CORTE
export const ULTIMA_FECHA = FECHAS[FECHAS.length - 1] ?? CORTE

/** Meses con movimientos, del más nuevo al más antiguo. */
export const MESES: readonly { id: string; nombre: string }[] = [...new Set(FECHAS.map((f) => f.slice(0, 7)))]
  .sort()
  .reverse()
  .map((id) => ({ id, nombre: mesCorto(`${id}-01`) }))
export const MES_INICIAL: string = MESES.find((m) => m.id === CORTE.slice(0, 7))?.id ?? MESES[0]?.id ?? CORTE.slice(0, 7)

export const clientes = (): { v: string; n: string }[] => [
  { v: TODOS, n: 'Cliente: todos' },
  ...DATOS.familias.map((f) => ({ v: f.id, n: f.nombre })),
]
const etiquetaCuenta = (id: string): string => {
  const c = cuentaPorId(id)
  return c ? `${c.id} · ${nombreCartera(c.carteraId)}` : id
}
/** Cuentas de un cliente (o todas). */
export const cuentasDe = (familiaId: string, primera = 'Cuenta: todas'): { v: string; n: string }[] => [
  { v: TODAS, n: primera },
  ...DATOS.cuentas.filter((c) => familiaId === TODOS || c.familiaId === familiaId).map((c) => ({ v: c.id, n: etiquetaCuenta(c.id) })),
]

// ───────────────────────── filas ─────────────────────────

export interface FilaMov {
  id: string
  fechaIso: string
  fecha: string
  custodio: string
  cuenta: string
  cliente: string
  tipo: TipoMovimiento
  tipoRotulo: string
  tipoSub: string
  instrumento: string
  instSub: string
  cantidad: string
  monto: string
  negativo: boolean
  moneda: string
  estado: EstadoMovimiento
  clave: ClaveEstado
  rotuloEstado: string
  sq: string
  chip: string
  grande: boolean
}

const itemDe = (codigo: string | null) => (codigo === null ? undefined : DATOS.cola.find((i) => i.codigo === codigo))
const montoConSigno = (valor: string, moneda: string): string => numero(valor, decimalesDe(moneda), true)

function fila(m: Movimiento): FilaMov {
  const inst = m.instrumentoId === null ? undefined : instrumento(m.instrumentoId)
  const info = ESTADOS[m.estado]
  const propuesta = m.tipo === 'sin_clasificar' ? itemDe(m.itemId)?.propuesta?.texto : undefined
  return {
    id: m.id,
    fechaIso: m.fecha,
    fecha: fechaCorta(m.fecha),
    custodio: nombreCustodio(m.custodioId),
    cuenta: m.cuentaId,
    cliente: `${nombreCartera(m.carteraId)} · ${nombreFamilia(m.familiaId)}`,
    tipo: m.tipo,
    tipoRotulo: ETIQUETA_TIPO[m.tipo],
    tipoSub: propuesta ? `varenne propone: ${propuesta}` : '',
    instrumento: inst?.nombre ?? m.glosaOrigen,
    instSub: inst ? (inst.isin ?? inst.nemotecnico ?? '') : m.categoria,
    cantidad: m.cantidad === null ? '—' : numero(m.cantidad, inst?.decimalesCantidad ?? 0),
    monto: montoConSigno(m.monto, m.moneda),
    negativo: signo(m.monto) === -1,
    moneda: etiquetaMoneda(m.moneda),
    estado: m.estado,
    clave: info.clave,
    rotuloEstado: info.rotulo,
    sq: info.sq,
    chip: info.chip,
    grande: esGrande(m.id),
  }
}

/**
 * Ajuste de la sesión sobre un movimiento (lo que la firma registró, preguntó o marcó en la pantalla): devuelve el
 * movimiento con otro estado o tipo. Las vistas lo aplican antes de contar, filtrar y ordenar; sin él, los datos tal cual.
 */
export type AjusteMov = (m: Movimiento) => Movimiento
const sinAjuste: AjusteMov = (m) => m

export interface Filtro {
  mes: string
  familiaId: string
  cuentaId: string
}

function movimientosFiltrados(f: Filtro): Movimiento[] {
  return movimientosDe({ mes: f.mes })
    .filter((m) => (f.familiaId === TODOS || m.familiaId === f.familiaId) && (f.cuentaId === TODAS || m.cuentaId === f.cuentaId))
    .sort((a, b) => (a.fecha === b.fecha ? a.id.localeCompare(b.id) : b.fecha.localeCompare(a.fecha)))
}

// ───────────────────────── lista, titular y fichas ─────────────────────────

/** Alcance cuyo puente respalda los totales; por cuenta el JSON no persiste totales. */
function claveAlcance(f: Filtro): string | null {
  if (f.cuentaId !== TODAS) return null
  return f.familiaId === TODOS ? 'organizacion' : `familia:${f.familiaId}`
}

/** «+664,0 MM CLP»: mueve la coma seis lugares (presentación) y agrega el signo. */
function millonesFirmado(valor: string, moneda: string): string {
  const neg = valor.startsWith('-')
  const [e = '0', fr = ''] = (neg ? valor.slice(1) : valor).split('.')
  const ent = e.padStart(7, '0')
  const desplazado = `${neg ? '-' : ''}${ent.slice(0, -6)}.${ent.slice(-6)}${fr}`
  return `${numero(desplazado, moneda === 'CLP' ? 1 : 2, true)} MM ${etiquetaMoneda(moneda)}`
}

/** Puente persistido del alcance en el mes: una línea por moneda, o null si el alcance no tiene totales. */
function lineasPuente(f: Filtro): { moneda: string; flujosNetos: string; lineas: Record<string, string | null> }[] | null {
  const clave = claveAlcance(f)
  if (clave === null) return null
  const a = alcancePorClave(clave)
  if (!a) return null
  return a.monedas.flatMap((r) => {
    const v = r.ventanas[f.mes]
    if (!v) return []
    return [{ moneda: r.moneda, flujosNetos: v.flujosNetos, lineas: Object.fromEntries(v.puente.map((l) => [l.clave, l.monto])) }]
  })
}

export interface Ficha {
  t: string
  s: string
}

export interface VistaLista {
  titular: string
  meta: string
  fichas: { todos: Ficha; sinClasificar: Ficha; enPregunta: Ficha; noCuadra: Ficha; grande: Ficha }
  filas: FilaMov[]
  totalPeriodo: number
}

const cuentaPorTipo = (ms: readonly Movimiento[], ...tipos: TipoMovimiento[]) => ms.filter((m) => tipos.includes(m.tipo)).length

export function vistaLista(f: Filtro, ajuste: AjusteMov = sinAjuste): VistaLista {
  const ms = movimientosFiltrados(f).map(ajuste)
  const n = ms.length
  const nombreMes = mesCorto(`${f.mes}-01`)
  const puente = lineasPuente(f)
  const netos = puente === null ? SIN_DATO : puente.map((p) => conDato(p.flujosNetos, (v) => millonesFirmado(v, p.moneda))).join(' y ')
  const titular =
    n === 0
      ? `Sin movimientos en ${nombreMes}.`
      : puente === null
        ? `${plural(n, 'movimiento', 'movimientos')} en ${nombreMes}. El flujo neto se lleva por cartera, no por cuenta: quita el filtro de cuenta para verlo.`
        : `${plural(n, 'movimiento', 'movimientos')} en ${nombreMes}, con flujos netos de ${netos}. Cada moneda va por separado.`
  const meta =
    `Corte ${fecha(CORTE)} · ${plural(DATOS.custodios.length, 'custodio', 'custodios')} · ` +
    `movimientos del ${fecha(PRIMERA_FECHA)} al ${fecha(ULTIMA_FECHA)} · corrida ${DATOS.snapshot.runId}`
  const uncl = ms.filter((m) => m.estado === 'sin_clasificar')
  const preg = ms.filter((m) => m.estado === 'pendiente_confirmar')
  const abiertos = ms.filter((m) => m.estado === 'diferencia_revision')
  const partes = [
    plural(cuentaPorTipo(ms, 'aporte'), 'aporte', 'aportes'),
    plural(cuentaPorTipo(ms, 'retiro'), 'retiro', 'retiros'),
    plural(cuentaPorTipo(ms, 'dividendo', 'cupon'), 'dividendo o interés', 'dividendos e intereses'),
    plural(cuentaPorTipo(ms, 'comision'), 'comisión', 'comisiones'),
  ]
  const unico = uncl.length === 1 ? uncl[0] : undefined
  return {
    titular,
    meta,
    fichas: {
      todos: { t: plural(n, 'movimiento', 'movimientos'), s: `${partes.join(' · ')} (conteos)` },
      sinClasificar: {
        t: `${plural(uncl.length, 'por clasificar', 'por clasificar')}`,
        s: unico ? `${montoConSigno(unico.monto, unico.moneda)} ${etiquetaMoneda(unico.moneda)}. Se muestra aparte del flujo y de la rentabilidad del período.` : 'Se muestran aparte del flujo y de la rentabilidad del período.',
      },
      enPregunta: { t: `${plural(preg.length, 'en pregunta', 'en pregunta')}`, s: 'Con consulta abierta a la firma o al cliente' },
      noCuadra: { t: `${plural(abiertos.length, 'no cuadra con la cartola', 'no cuadran con la cartola')}`, s: 'Compra registrada sin su salida de caja en la cartola.' },
      grande: { t: `${plural(ms.filter((m) => esGrande(m.id)).length, 'grande', 'grandes')}`, s: `Sobre el umbral de la firma: ${textoUmbrales()}.` },
    },
    filas: ms.map(fila),
    totalPeriodo: n,
  }
}

export interface GrupoDia {
  dia: string
  n: string
  filas: FilaMov[]
}

/** Agrupa por día de operación (las filas ya vienen ordenadas); el rótulo cuenta movimientos, no suma importes. */
export function agruparPorDia(filas: readonly FilaMov[]): GrupoDia[] {
  const grupos = new Map<string, FilaMov[]>()
  for (const r of filas) grupos.set(r.fechaIso, [...(grupos.get(r.fechaIso) ?? []), r])
  return [...grupos.entries()].map(([iso, rs]) => ({ dia: fechaCorta(iso), n: plural(rs.length, 'movimiento', 'movimientos'), filas: rs }))
}

/** Filtra por ficha de estado y por tipo (conmutadores de la pantalla). */
export function filtrarLista(filas: readonly FilaMov[], estado: ClaveEstado | 'all', tipos: ReadonlySet<TipoMovimiento>): FilaMov[] {
  return filas.filter((r) => (estado === 'all' || r.clave === estado) && tipos.has(r.tipo))
}

// ───────────────────────── detalle ─────────────────────────

export interface DetalleMov {
  id: string
  cuenta: string
  chip: string
  rotuloEstado: string
  clave: ClaveEstado
  titulo: string
  cliente: string
  fechaCompleta: string
  fecha: string
  liquidacion: string
  instrumento: string
  cantidad: string
  precio: string
  monto: string
  moneda: string
  custodio: string
  referencia: string
  propuesta: string
  porque: string
  opciones: string[]
}

function precioOperacion(m: Movimiento): string {
  const p = movimientoOperacion(m.id)?.precio
  return p ? `${numero(p, m.moneda === 'CLP' ? 2 : 4)} ${etiquetaMoneda(m.moneda)}` : 'No aplica'
}

export function detalleMov(id: string, ajuste: AjusteMov = sinAjuste): DetalleMov | null {
  const m0 = DATOS.movimientos.find((x) => x.id === id)
  if (!m0) return null
  const m = ajuste(m0 as Movimiento)
  const r = fila(m)
  const item = itemDe(m.itemId)
  const info = ESTADOS[m.estado]
  const cta = cuentaPorId(m.cuentaId)
  const propuesta = item ? textoPropuesta(item) : 'No requiere: el movimiento cuadra con la cartola.'
  let porque: string
  switch (info.clave) {
    case 'uncl':
      porque = item?.detalle ?? 'Falta definir qué es.'
      break
    case 'q':
      porque = item?.pregunta ? `${item.pregunta.texto} Si no responde: ${item.pregunta.siNoResponde}` : (item?.detalle ?? 'varenne espera una respuesta.')
      break
    case 'open':
      porque = item?.detalle ?? 'Falta el movimiento de caja equivalente en la cartola.'
      break
    case 'pend':
      porque = m.liquidacion ? `Operado; liquida el ${fecha(m.liquidacion)}.` : 'Operado; la liquidación todavía no está registrada.'
      break
    default:
      porque = `Registrado y cuadra con la cartola de ${nombreCustodio(m.custodioId)}.`
  }
  return {
    id: m.id,
    cuenta: m.cuentaId,
    chip: info.chip,
    rotuloEstado: info.rotulo,
    clave: info.clave,
    titulo: m.glosaOrigen,
    cliente: r.cliente,
    fechaCompleta: fecha(m.fecha),
    fecha: fecha(m.fecha),
    liquidacion: fecha(liquidacionDe(m.id, m.fecha)),
    instrumento: r.instrumento,
    cantidad: r.cantidad,
    precio: precioOperacion(m),
    monto: r.monto,
    moneda: r.moneda,
    custodio: nombreCustodio(m.custodioId),
    referencia: cta?.referencia ?? '—',
    propuesta,
    porque,
    opciones: ORDEN_TIPOS.filter((t) => t !== 'sin_clasificar').map((t) => ETIQUETA_TIPO[t]),
  }
}

// ───────────────────────── flujo de caja ─────────────────────────

export interface FilaFlujo {
  label: string
  v: string
  left: string
  width: string
  cls: string
}
export interface BloqueFlujo {
  moneda: string
  titulo: string
  filas: FilaFlujo[]
  nota: string
}
export interface VistaFlujo {
  titulo: string
  rango: string
  bloques: BloqueFlujo[]
  sinDato: string | null
}

/** Ancho de barra relativo a la mayor magnitud del bloque: geometría de pantalla, no un cálculo financiero. */
function anchoRelativo(valor: string, maximo: string): string {
  const v = Math.abs(Number(valor))
  const m = Math.abs(Number(maximo))
  if (!Number.isFinite(v) || !Number.isFinite(m) || m === 0 || v === 0) return '0'
  return Math.max(0.5, (v / m) * 100).toFixed(1)
}

const FILAS_FLUJO: readonly { clave: string; etiqueta: string; cls: string }[] = [
  { clave: 'aportes', etiqueta: 'Aportes', cls: '' },
  { clave: 'retiros', etiqueta: 'Retiros', cls: '' },
  { clave: 'ingresos', etiqueta: 'Dividendos e intereses', cls: '' },
  { clave: 'gastos', etiqueta: 'Comisiones y gastos', cls: '' },
  { clave: 'pendiente', etiqueta: 'Por clasificar', cls: 'plum' },
]

/** Saldo de caja al cierre del mes: el cierre de la cartera (flujos) o la caja del corte (asignación persistida). */
function saldoCaja(clave: string, moneda: string, mes: string): string | null {
  const a = alcancePorClave(clave)
  const r = a?.monedas.find((x) => x.moneda === moneda)
  if (!r) return null
  if (r.carterasIds.length === 1) {
    const c = DATOS.flujos.find((x) => x.carteraId === r.carterasIds[0] && x.mes === mes)
    if (c) return c.cajaCierre
  }
  if (mes === CORTE.slice(0, 7)) return r.asignacion.clase.find((l) => l.clave === 'caja')?.valor ?? null
  return null
}

export function vistaFlujo(f: Filtro): VistaFlujo {
  const nombreMes = mesCorto(`${f.mes}-01`)
  const cierre = DATOS.firma.cierres.find((c) => c.startsWith(f.mes)) ?? CORTE
  const base: Pick<VistaFlujo, 'rango'> = { rango: `${fechaCorta(`${f.mes}-01`)} al ${fecha(cierre)}` }
  const clave = claveAlcance(f)
  if (clave === null) {
    return { ...base, titulo: `Flujo de caja de ${nombreMes}`, bloques: [], sinDato: 'El flujo de caja se lleva por cartera, familia y firma, no por cuenta. Quita el filtro de cuenta para verlo.' }
  }
  const puente = lineasPuente(f) ?? []
  const bloques: BloqueFlujo[] = puente.map((p) => {
    const montos = FILAS_FLUJO.map((x) => p.lineas[x.clave] ?? null)
    const maximo = montos.reduce<string | null>((acc, v) => (v === null ? acc : acc === null || compararDecimal(v.replace('-', ''), acc.replace('-', '')) > 0 ? v : acc), null) ?? '0'
    const filas: FilaFlujo[] = FILAS_FLUJO.map((x, i) => {
      const v = montos[i] ?? null
      const sinMonto = v === null || signo(v) === 0
      return {
        label: x.etiqueta,
        v: v === null ? '—' : millonesFirmado(v, p.moneda),
        left: '0',
        width: v === null ? '0' : anchoRelativo(v, maximo),
        cls: [x.cls, sinMonto ? 'zero' : '', v !== null && signo(v) === -1 ? 'down' : 'up'].filter(Boolean).join(' '),
      }
    })
    const saldo = saldoCaja(clave, p.moneda, f.mes)
    filas.push({
      label: `Caja al cierre · ${fecha(cierre)}`,
      v: saldo === null ? '—' : millonesFirmado(saldo, p.moneda).replace('+', ''),
      left: '0',
      width: '0',
      cls: 'total',
    })
    return {
      moneda: p.moneda,
      titulo: `Flujo en ${etiquetaMoneda(p.moneda)} · flujos netos ${conDato(p.flujosNetos, (v) => millonesFirmado(v, p.moneda))}`,
      filas,
      nota: `Cifras persistidas del cierre de ${nombreMes} · ${fecha(cierre)}. Las barras comparan magnitudes dentro de la moneda.`,
    }
  })
  return {
    ...base,
    titulo: `Flujo de caja de ${nombreMes}: aportes, retiros, ingresos y gastos por moneda.`,
    bloques,
    sinDato: bloques.length === 0 ? 'No hay flujos de caja registrados en este período.' : null,
  }
}

// ───────────────────────── histórico ─────────────────────────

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
  familia: TODOS,
  cuenta: TODAS,
  tipo: TODOS,
  estado: TODOS,
  custodio: TODOS,
  moneda: TODOS,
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

export interface CeldaHist {
  cls: string
  t: string
  s: string
  chip: string
}
export interface VistaHist {
  min: string
  max: string
  titulo: string
  sub: string
  columnas: { k: ColumnaHist; label: string; cls: string; aria: 'ascending' | 'descending' | 'none'; flecha: string; title: string }[]
  filas: CeldaHist[][]
  selectores: { clave: 'familia' | 'cuenta' | 'tipo' | 'estado' | 'custodio' | 'moneda'; label: string; valor: string; opciones: { v: string; n: string }[] }[]
  conteo: string
  orden: string
  hayFiltros: boolean
  vacio: boolean
  paginaTxt: string
  paginaDe: string
  sinAnterior: boolean
  sinSiguiente: boolean
  paginas: number
  titular: string
  meta: string
}

const todas = (): Movimiento[] => DATOS.movimientos as Movimiento[]

function valorOrden(m: Movimiento, k: ColumnaHist): string {
  switch (k) {
    case 'fecha':
      return m.fecha
    case 'liquidacion':
      return liquidacionDe(m.id, m.fecha)
    case 'cuenta':
      return `${m.cuentaId} ${nombreFamilia(m.familiaId)}`
    case 'tipo':
      return ETIQUETA_TIPO[m.tipo]
    case 'instrumento':
      return fila(m).instrumento
    case 'moneda':
      return m.moneda
    case 'custodio':
      return nombreCustodio(m.custodioId)
    case 'estado':
      return ROTULO_ESTADO[m.estado]
    case 'cantidad':
      return m.cantidad ?? ''
    case 'monto':
      return m.monto
  }
}

function comparar(a: Movimiento, b: Movimiento, k: ColumnaHist): number {
  if (k === 'cantidad') {
    if (a.cantidad === null) return b.cantidad === null ? 0 : 1
    if (b.cantidad === null) return -1
    return compararDecimal(a.cantidad, b.cantidad)
  }
  // Nunca se comparan importes de monedas distintas: primero la moneda, luego el monto.
  if (k === 'monto') return a.moneda === b.moneda ? compararDecimal(a.monto, b.monto) : a.moneda.localeCompare(b.moneda)
  return valorOrden(a, k).localeCompare(valorOrden(b, k), 'es', { numeric: true, sensitivity: 'base' })
}

const ordenTexto = (k: ColumnaHist, dir: 'asc' | 'desc'): string => {
  if (k === 'fecha') return dir === 'desc' ? 'del más nuevo al más antiguo' : 'del más antiguo al más nuevo'
  const c = COLUMNAS.find((x) => x.k === k)
  const nombre = (c?.label ?? k).toLowerCase()
  return `ordenado por ${nombre}${c?.num ? (dir === 'desc' ? ', de mayor a menor' : ', de menor a mayor') : dir === 'desc' ? ', de la Z a la A' : ', de la A a la Z'}`
}

export function vistaHistorico(p: ParamsHist, ajuste: AjusteMov = sinAjuste): VistaHist {
  const desde = p.desde || PRIMERA_FECHA
  const hasta = p.hasta || ULTIMA_FECHA
  const [lo, hi] = desde <= hasta ? [desde, hasta] : [hasta, desde]
  const q = p.q.trim().toLowerCase()
  const universo = todas().map(ajuste)
  const rs = universo.filter((m) => {
    if (m.fecha < lo || m.fecha > hi) return false
    if (p.familia !== TODOS && m.familiaId !== p.familia) return false
    if (p.cuenta !== TODAS && m.cuentaId !== p.cuenta) return false
    if (p.tipo !== TODOS && m.tipo !== p.tipo) return false
    if (p.estado !== TODOS && m.estado !== p.estado) return false
    if (p.custodio !== TODOS && m.custodioId !== p.custodio) return false
    if (p.moneda !== TODOS && m.moneda !== p.moneda) return false
    if (q) {
      const r = fila(m)
      const texto = `${r.instrumento} ${r.instSub} ${m.cuentaId} ${r.cliente} ${m.glosaOrigen} ${r.tipoRotulo}`.toLowerCase()
      if (!texto.includes(q)) return false
    }
    return true
  })
  const s = p.dir === 'desc' ? -1 : 1
  rs.sort((a, b) => comparar(a, b, p.orden) * s || b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id))
  const n = rs.length
  const paginas = Math.max(1, Math.ceil(n / p.tamano))
  const pg = Math.min(Math.max(1, p.pagina), paginas)
  const i0 = (pg - 1) * p.tamano
  const celdas = (cls: string, extra: string, k: ColumnaHist) => {
    const c = COLUMNAS.find((x) => x.k === k)
    return `hx-c ${c?.w ?? 'w2'}${c?.num ? ' n' : ''}${extra ? ` ${extra}` : ''}${cls ? ` ${cls}` : ''}`.trim()
  }
  const filas: CeldaHist[][] = rs.slice(i0, i0 + p.tamano).map((m) => {
    const r = fila(m)
    const c = (k: ColumnaHist, t: string, extra = '', sub = '', chip = ''): CeldaHist => ({ cls: celdas('', extra, k), t: t === '' ? '—' : t, s: sub, chip })
    return [
      c('fecha', fecha(m.fecha)),
      c('liquidacion', fecha(liquidacionDe(m.id, m.fecha))),
      c('cuenta', m.cuentaId, 'b', r.cliente),
      c('tipo', r.tipoRotulo, '', r.tipoSub),
      c('instrumento', r.instrumento, '', r.instSub),
      c('cantidad', r.cantidad, m.cantidad === null ? 'mut' : ''),
      c('monto', r.monto, `b${r.negativo ? ' neg' : ''}`),
      c('moneda', r.moneda),
      c('custodio', r.custodio),
      c('estado', r.rotuloEstado, '', '', r.sq),
    ]
  })
  const uniq = <T,>(xs: T[], clave: (x: T) => string, nombre: (x: T) => string) => {
    const vistos = new Map<string, string>()
    for (const x of xs) vistos.set(clave(x), nombre(x))
    return [...vistos.entries()].sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([v, nombreOpcion]) => ({ v, n: nombreOpcion }))
  }
  const todos = (op: { v: string; n: string }[], etiqueta = 'Todos') => [{ v: TODOS, n: etiqueta }, ...op]
  const hayFiltros =
    p.desde !== '' || p.hasta !== '' || q !== '' || [p.familia, p.tipo, p.estado, p.custodio, p.moneda].some((v) => v !== TODOS) || p.cuenta !== TODAS
  const N = (x: number) => numero(String(x))
  return {
    min: PRIMERA_FECHA,
    max: ULTIMA_FECHA,
    titulo: 'Histórico de movimientos',
    sub: `Todos los movimientos desde el ${fecha(PRIMERA_FECHA)} por día de operación, del más nuevo al más antiguo. Montos completos en la moneda de cada movimiento: no se suman monedas. Este rango es propio: el selector de fecha de la barra no se aplica aquí.`,
    columnas: COLUMNAS.map((c) => {
      const on = c.k === p.orden
      return {
        k: c.k,
        label: c.label,
        cls: `hx-c ${c.w}${c.num ? ' n' : ''}`,
        aria: on ? (p.dir === 'desc' ? 'descending' : 'ascending') : 'none',
        flecha: on ? (p.dir === 'desc' ? '↓' : '↑') : '',
        title: on ? 'Invertir el orden' : `Ordenar por ${c.label.charAt(0).toLowerCase()}${c.label.slice(1)}`,
      }
    }),
    filas,
    selectores: [
      { clave: 'familia', label: 'Cliente', valor: p.familia, opciones: todos(DATOS.familias.map((f) => ({ v: f.id, n: f.nombre }))) },
      {
        clave: 'cuenta',
        label: 'Cuenta',
        valor: p.cuenta,
        opciones: cuentasDe(p.familia, 'Todas').map((o) => (o.v === TODAS ? { v: TODOS, n: o.n } : o)),
      },
      { clave: 'tipo', label: 'Tipo', valor: p.tipo, opciones: todos(TIPOS.map((t) => ({ v: t.clave, n: t.nombre }))) },
      { clave: 'estado', label: 'Estado', valor: p.estado, opciones: todos(ORDEN_ESTADOS.map((e) => ({ v: e, n: ROTULO_ESTADO[e] }))) },
      { clave: 'custodio', label: 'Custodio', valor: p.custodio, opciones: todos(uniq([...DATOS.custodios], (c) => c.id, (c) => c.nombre)) },
      { clave: 'moneda', label: 'Moneda', valor: p.moneda, opciones: todos(uniq(universo, (m) => m.moneda, (m) => etiquetaMoneda(m.moneda)), 'Todas') },
    ],
    conteo: plural(n, 'movimiento', 'movimientos'),
    orden: ordenTexto(p.orden, p.dir) + (n !== universo.length ? ` · de ${N(universo.length)} en total` : ''),
    hayFiltros,
    vacio: n === 0,
    paginaTxt: n ? `${N(i0 + 1)}–${N(Math.min(n, i0 + p.tamano))} de ${N(n)}` : '0 de 0',
    paginaDe: `página ${pg} de ${N(paginas)}`,
    sinAnterior: pg <= 1,
    sinSiguiente: pg >= paginas,
    paginas,
    titular: `Histórico de movimientos: ${plural(universo.length, 'movimiento', 'movimientos')} desde el ${fecha(PRIMERA_FECHA)}.`,
    meta: `Del más nuevo al más antiguo · filtra por fecha, cliente, tipo, estado, custodio o moneda · ordena con un clic en cada columna · corte al ${fecha(CORTE)}`,
  }
}
