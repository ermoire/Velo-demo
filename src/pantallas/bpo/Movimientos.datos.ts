// Datos de Movimientos (BPO), leídos de Quillay Patrimonial. Solo busca, filtra, ordena, cuenta y da formato.
// Umbral de movimiento grande, liquidación, huella de la línea, precio de operación y propuestas: src/datos/operacion.
import { DATOS, cuenta, instrumento, nombreCartera, nombreCustodio, nombreFamilia } from '@/varenne/lectura'
import { decimalesDe, fecha, fechaCorta, mesCorto, numero, plural } from '@/varenne/formato'
import type { EstadoMovimiento, Movimiento, TipoMovimiento } from '@/varenne/tipos'
import { SIN_DATO, rotuloCorte } from '@/datos/vistas'
import { esGrande, liquidacionDe, movimientoOperacion, textoPropuesta, textoUmbral, textoUmbrales } from '@/datos/operacion'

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

interface Estado {
  sq: string
  chip: string
  texto: string
  why: string
}

const ESTADOS: Record<EstadoMovimiento, Estado> = {
  confirmado: { sq: 'ok', chip: 'c-ok', texto: 'Confirmado', why: 'Registrado en el libro y confirmado.' },
  pendiente_confirmar: { sq: 'wait', chip: 'c-wait', texto: 'Pendiente de confirmar', why: 'Falta la confirmación del custodio.' },
  sin_clasificar: { sq: 'resp', chip: 'c-resp', texto: 'Por clasificar', why: 'Entró de la cartola y falta definir qué es.' },
  diferencia_revision: { sq: 'err', chip: 'c-err', texto: 'Con diferencia', why: 'Tiene una diferencia en revisión.' },
  en_proceso: { sq: 'pend', chip: 'c-pend', texto: 'En proceso', why: 'Se está procesando.' },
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
  dateFull: string
}

function precioMov(m: Movimiento, moneda: string): string {
  const p = movimientoOperacion(m.id)?.precio
  return p ? `${numero(p, moneda === 'CLP' ? 2 : 4)} ${m.moneda}` : 'No aplica'
}
function propuestaMov(m: Movimiento): string {
  const it = m.itemId ? DATOS.cola.find((i) => i.codigo === m.itemId) : undefined
  return it ? textoPropuesta(it) : 'No requiere: el movimiento está confirmado.'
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
    why: est.why,
    estado: m.estado,
    conItem: m.itemId !== null,
    porLiquidar: m.liquidacion !== null && m.liquidacion > m.fecha,
    big: esGrande(m.id),
    bigLbl: `Grande · sobre ${textoUmbral(m.moneda)}`,
    umbral: textoUmbral(m.moneda),
    proposal: propuestaMov(m),
    vdate: fecha(liquidacionDe(m.id, m.fecha)),
    line: m.id,
    hash: movimientoOperacion(m.id)?.hash ?? '—',
    px: precioMov(m, ins?.moneda ?? m.moneda),
    title: m.glosaOrigen,
    dateFull: fecha(m.fecha),
  }
}

export const filas = (): FilaMov[] =>
  DATOS.movimientos
    .filter((m) => m.fecha.startsWith(MES))
    .map(aFila)
    .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.id < b.id ? 1 : -1))

export const agrupadas = (fs: readonly FilaMov[]): { day: string; n: string; rows: FilaMov[] }[] => {
  const dias = [...new Set(fs.map((f) => f.fecha))]
  return dias.map((d) => {
    const rows = fs.filter((f) => f.fecha === d)
    return { day: fecha(d), n: plural(rows.length, 'movimiento', 'movimientos'), rows }
  })
}

export const tiposPresentes = (): { key: TipoMovimiento; nombre: string }[] => {
  const orden: TipoMovimiento[] = ['aporte', 'retiro', 'compra', 'venta', 'dividendo', 'cupon', 'comision', 'sin_clasificar']
  const hay = new Set(filas().map((f) => f.tipoKey))
  return orden.filter((t) => hay.has(t)).map((t) => ({ key: t, nombre: ETIQUETA_TIPO[t] }))
}

export const opcionesFamilia = () => DATOS.familias.map((f) => ({ v: f.id, name: f.nombre }))
export const opcionesCuenta = (familiaId: string) =>
  DATOS.cuentas
    .filter((c) => familiaId === 'all' || c.familiaId === familiaId)
    .map((c) => ({ v: c.id, name: `${nombreCustodio(c.custodioId)} ${c.referencia}` }))

export const meta = (n: number): string =>
  `${plural(n, 'movimiento', 'movimientos')} de ${mesCorto(`${MES}-01`)} · ${nombreCustodioCuenta()} · ${rotuloCorte()}`

const nombreCustodioCuenta = (): string => plural(DATOS.custodios.length, 'custodio', 'custodios')
