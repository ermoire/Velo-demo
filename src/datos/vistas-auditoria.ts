// Auditoría de una cartera (cliente y BPO): posiciones por clase de activo y linaje de cada cifra.
// Selectores puros: leen Quillay (posiciones, entregas, precios, tipos de cambio, cuentas del día, cola), las referencias
// (atribución, rangos de política, límite por emisor), precios-extra (ficha del instrumento y testigo) y linaje.json
// (filas, artefactos, procesos, rentabilidad y contribución por posición). Solo buscan, comparan, cuentan y dan formato.
import {
  DATOS,
  ETIQUETA_CLASE,
  alcancePorClave,
  cartera as carteraDe,
  compararDecimal,
  cuenta as cuentaDe,
  familia,
  instrumento,
  nombreCustodio,
  nombrePersona,
  perfilDe,
  precioDe,
  rentabilidad,
} from '@/varenne/lectura'
import { cantidad, etiquetaMoneda, fecha, fechaCorta, fechaHora, mesCorto, millones, monto, montoConMoneda, numero, plural, porcentaje, precio, signo } from '@/varenne/formato'
import { CLASES_RAIZ, type CategoriaPrecio, type ClaseRaiz, type Instrumento, type Posicion, type Veredicto } from '@/varenne/tipos'
import { extraDe } from './precios-extra'
import { politicaDe, rangoPolitica, refAlcance, twrCartera } from './referencias'
import { PROCESOS, artefactoDe, linajeCartera, linajeDe, reglaDe, type LinajePosicion } from './linaje'

// ───────────────────────── columnas ─────────────────────────

export type ColId =
  | 'name' | 'sig' | 'val' | 'w' | 'ret' | 'ctr' | 'qty' | 'px' | 'cost' | 'unr' | 'unrp' | 'inc' | 'dP' | 'dI' | 'dF'
  | 'ytm' | 'dur' | 'dv01' | 'acc' | 'mat' | 'cpn' | 'rat' | 'ccy' | 'iss' | 'pol' | 'liq' | 'evt' | 'cust' | 'cls'
  | 'st' | 'src' | 'age' | 'rec' | 'pld' | 'lots'

export interface Columna {
  id: ColId
  titulo: string
  grupo: string
  presets: readonly string[]
  ancho: string
  /** Ancho mínimo en px, para el ancho mínimo de la tabla. */
  min: number
  num: boolean
  /** Cómo se pinta la celda: texto, señal o punto de estado. */
  tipo: 'txt' | 'sig' | 'dot'
  fija?: boolean
}

export const PRESETS: readonly { id: string; nombre: string }[] = [
  { id: 'ese', nombre: 'Esencial' },
  { id: 'ren', nombre: 'Rendimiento' },
  { id: 'val', nombre: 'Valor y costo' },
  { id: 'rf', nombre: 'Renta fija' },
  { id: 'rie', nombre: 'Riesgo y política' },
  { id: 'cal', nombre: 'Calidad del dato' },
  { id: 'all', nombre: 'Todo' },
]

const col = (id: ColId, titulo: string, grupo: string, presets: string, ancho: string, num: boolean, tipo: Columna['tipo'] = 'txt'): Columna => ({
  id,
  titulo,
  grupo,
  presets: presets.split(' '),
  ancho,
  min: Number(/(\d+)px/.exec(ancho)?.[1] ?? 80),
  num,
  tipo,
})

/** Columnas de la tabla; los títulos con importes dependen de la moneda base (ver `columnasDe`). */
const COLUMNAS_BASE: readonly Columna[] = [
  { ...col('name', 'Posición', 'Posición', 'ese ren val rf rie cal all', 'minmax(260px,1fr)', false), fija: true },
  col('sig', 'Señal de varenne', 'varenne', 'ese all', 'minmax(240px,320px)', false, 'sig'),
  col('val', 'Valor', 'Valor y costo', 'ese ren val rf rie cal all', '96px', true),
  col('w', 'Peso', 'Valor y costo', 'ese ren val rf rie all', '70px', true),
  col('ret', 'Rent.', 'Rendimiento', 'ese ren all', '70px', true),
  col('ctr', 'Contrib., pts', 'Rendimiento', 'ese ren all', '84px', true),
  col('qty', 'Cantidad', 'Valor y costo', 'val all', '112px', true),
  col('px', 'Precio', 'Valor y costo', 'val cal all', '112px', true),
  col('cost', 'Costo promedio', 'Valor y costo', 'val all', '112px', true),
  col('unr', 'No realizado', 'Valor y costo', 'val ren all', '96px', true),
  col('unrp', 'No realizado, %', 'Valor y costo', 'val all', '92px', true),
  col('inc', 'Ingresos', 'Rendimiento', 'ren all', '86px', true),
  col('dP', 'Efecto precio', 'Rendimiento', 'ren all', '84px', true),
  col('dI', 'Efecto ingreso', 'Rendimiento', 'ren all', '84px', true),
  col('dF', 'Efecto moneda', 'Rendimiento', 'ren all', '84px', true),
  col('ytm', 'TIR', 'Renta fija', 'rf all', '68px', true),
  col('dur', 'Duración mod.', 'Renta fija', 'rf rie all', '84px', true),
  col('dv01', 'DV01', 'Renta fija', 'rf rie all', '100px', true),
  col('acc', 'Devengado', 'Renta fija', 'rf all', '88px', true),
  col('mat', 'Vencimiento', 'Renta fija', 'rf all', '104px', false),
  col('cpn', 'Próximo cupón', 'Renta fija', 'rf all', '96px', false),
  col('rat', 'Rating', 'Riesgo y política', 'rf rie all', '64px', false),
  col('ccy', 'Moneda', 'Riesgo y política', 'rie all', '64px', false),
  col('iss', 'Emisor vs límite', 'Riesgo y política', 'rie all', '128px', false),
  col('pol', 'Política', 'Riesgo y política', 'rie all', '96px', false, 'dot'),
  col('liq', 'Liquidez', 'Riesgo y política', 'rie all', '150px', false),
  col('evt', 'Próximo evento', 'Riesgo y política', 'rie rf all', '170px', false),
  col('cust', 'Custodio', 'Calidad del dato', 'cal all', '140px', false),
  col('cls', 'Clase', 'Calidad del dato', 'all', '170px', false),
  col('st', 'Estado del valor', 'Calidad del dato', 'cal all', '130px', false, 'dot'),
  col('src', 'Fuente del precio', 'Calidad del dato', 'cal all', '200px', false),
  col('age', 'Antigüedad del precio', 'Calidad del dato', 'cal all', '110px', false),
  col('rec', 'Conciliación', 'Calidad del dato', 'cal all', '190px', false, 'dot'),
  col('pld', 'En garantía', 'Calidad del dato', 'cal all', '84px', true),
  col('lots', 'Lotes', 'Calidad del dato', 'cal all', '150px', false),
]

/** Columnas con el título según la moneda base: «Valor, MM CLP» o «Valor, USD». */
export function columnasDe(moneda: string): Columna[] {
  const u = moneda === 'CLP' ? 'MM CLP' : etiquetaMoneda(moneda)
  const t: Partial<Record<ColId, string>> = {
    val: `Valor, ${u}`,
    unr: `No realizado, ${u}`,
    inc: `Ingresos, ${u}`,
    acc: `Devengado, ${u}`,
    dv01: moneda === 'CLP' ? 'DV01, miles CLP' : `DV01, ${etiquetaMoneda(moneda)}`,
  }
  return COLUMNAS_BASE.map((c) => ({ ...c, titulo: t[c.id] ?? c.titulo }))
}
export const COLUMNAS = COLUMNAS_BASE

/** Columnas visibles de un preset (la posición siempre). */
export const columnasDePreset = (preset: string): ColId[] => COLUMNAS_BASE.filter((c) => c.fija || c.presets.includes(preset)).map((c) => c.id)

// ───────────────────────── vista ─────────────────────────

export type Tono = '' | 'neg' | 'mu' | 'ok' | 'warn' | 'err' | 'on'
export interface Celda {
  t: string
  cls: Tono
}
export interface FilaAuditoria {
  id: string
  nombre: string
  sub1: string
  sub2: string
  tip: string
  senal: boolean
  celdas: Record<Exclude<ColId, 'name'>, Celda>
  /** Cifras persistidas de la fila (para controles y pruebas): no se muestran sin formato. */
  dato: { valor: string; peso: string; rentabilidad: string; contribucion: string; cantidad: string; precio: string; fxRateId: string | null }
}
export interface GrupoAuditoria {
  clase: ClaseRaiz
  nombre: string
  chip: string
  chipCls: 'ok' | 'err'
  detalle: string
  celdas: Record<Exclude<ColId, 'name'>, Celda>
  filas: FilaAuditoria[]
}
export interface VistaAuditoria {
  carteraId: string
  titulo: string
  sub: string
  moneda: string
  ventana: string
  periodo: string
  kpis: { l: string; v: string }[]
  columnas: Columna[]
  grupos: GrupoAuditoria[]
  nPosiciones: number
  resumen: { texto: string; ok: boolean; okTexto: string; nota: string }
  /** Cifras persistidas para los controles (pruebas). */
  control: { patrimonio: string; twr: string | null; sumaContrib: string | null; pesosSuman: string; diferencia: string }
}

const VACIA = (): Record<Exclude<ColId, 'name'>, Celda> =>
  Object.fromEntries(COLUMNAS_BASE.filter((c) => c.id !== 'name').map((c) => [c.id, { t: '', cls: 'mu' as Tono }])) as Record<Exclude<ColId, 'name'>, Celda>
const RAYA: Celda = { t: '—', cls: 'mu' }
const tonoSigno = (v: string): Tono => (signo(v) < 0 ? 'neg' : '')
/** Cifra en la moneda base, sin la unidad (va en el título de la columna): MM para CLP, importe para USD. */
export const cifraCol = (v: string, moneda: string, conSigno = false): string => {
  const t = moneda === 'CLP' ? millones(v, 'CLP').replace(/ MM CLP$/, '') : monto(v, moneda)
  return conSigno && signo(v) > 0 ? `+${t}` : t
}
/** Cifra con unidad: «1.182,0 MM CLP» o «745.328,21 USD». */
export const cifraUnidad = (v: string, moneda: string): string => (moneda === 'CLP' ? millones(v, 'CLP') : montoConMoneda(v, moneda))

export const ETIQUETA_CATEGORIA: Record<CategoriaPrecio, string> = {
  SIN_PRECIO: 'Sin precio',
  INCOHERENTE: 'Precio incoherente',
  DESFASADO: 'Precio desfasado',
  ARRASTRADO: 'Precio arrastrado',
  SIN_TESTIGO: 'Sin testigo del precio',
  OK: 'Precio al día',
}
const CONCILIACION: Record<Veredicto, { t: string; cls: Tono }> = {
  CUADRA_SIN_TOQUE: { t: 'Cuadra con la cartola', cls: 'ok' },
  CUADRA_CON_TOQUE: { t: 'Cuadra con un ajuste', cls: 'ok' },
  CON_RESIDUAL_ACEPTADO: { t: 'Residual aceptado', cls: 'warn' },
  DESCUADRA: { t: 'No cuadra con la cartola', cls: 'err' },
  SIN_EVALUAR: { t: 'Por conciliar', cls: 'warn' },
}
const ESTADO_DATO: Record<string, string> = { provisional: 'provisional', reconciled: 'conciliada', approved: 'aprobada', published: 'publicada' }

const UNIDAD: Record<Instrumento['tipo'], string> = {
  bono: 'nominales',
  deposito: 'nominales',
  nota: 'nominales',
  accion: 'acciones',
  fondo_mutuo: 'cuotas',
  fondo_inversion: 'cuotas',
  etf: 'unidades',
  caja: 'saldo',
  derivado: 'nocional',
  otro: 'unidades',
}
const TIPO_TEXTO: Record<Instrumento['tipo'], string> = {
  bono: 'Bono',
  deposito: 'Depósito a plazo',
  nota: 'Nota estructurada',
  accion: 'Acción',
  fondo_mutuo: 'Fondo mutuo',
  fondo_inversion: 'Fondo de inversión',
  etf: 'ETF',
  caja: 'Caja',
  derivado: 'Derivado',
  otro: 'Instrumento',
}
const INGRESO: Partial<Record<Instrumento['tipo'], string>> = {
  caja: 'Intereses',
  accion: 'Dividendos',
  etf: 'Distribuciones',
  bono: 'Cupones e intereses',
  deposito: 'Intereses',
  fondo_inversion: 'Dividendos del fondo',
}
const EVENTO: Record<string, string> = { vencimiento: 'Vence', cupon: 'Cupón', dividendo: 'Dividendo', distribucion: 'Distribución', llamado: 'Llamado de capital' }

/** Días corridos entre el corte y una fecha (para el aviso de vencimiento). */
const diasHasta = (iso: string): number => Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${DATOS.firma.corte}T12:00:00Z`)) / 86400000)

function estadoEmisor(l: LinajePosicion, limite: string): { t: string; cls: Tono; estado: 'cumple' | 'alerta' | 'incumple' } {
  if (!l.emisor) return { t: 'Cumple', cls: 'ok', estado: 'cumple' }
  const p = Number(l.emisor.peso)
  const lim = Number(limite)
  if (p > lim) return { t: 'Incumple', cls: 'err', estado: 'incumple' }
  if (p > lim - 2) return { t: 'Alerta', cls: 'warn', estado: 'alerta' }
  return { t: 'Cumple', cls: 'ok', estado: 'cumple' }
}

/** Señal de varenne de una posición: una sola, la de mayor prioridad (las mismas que muestran Cartola, Precios y Riesgos). */
function senalDe(p: Posicion, i: Instrumento, l: LinajePosicion, limite: string): string {
  const em = estadoEmisor(l, limite)
  if (em.estado === 'incumple') return `Emisor sobre el límite: ${numero(l.emisor!.peso, 1)} % contra ${limite} %.`
  const pr = precioDe(p.instrumentoId)
  if (p.categoriaPrecio === 'DESFASADO') return `Precio desfasado: el último es del ${fecha(p.fechaPrecio)}; pide el valor actualizado.`
  if (p.categoriaPrecio === 'ARRASTRADO') return `Precio arrastrado hace ${plural(pr?.edad ?? 0, 'día hábil', 'días hábiles')}: revisa la fuente.`
  if (p.categoriaPrecio === 'SIN_TESTIGO') return 'Precio sin testigo: una sola fuente lo informa; revisa la fuente.'
  if (p.categoriaPrecio === 'INCOHERENTE') return 'Precio incoherente con la otra fuente: revisa el valor antes de cerrar.'
  if (p.categoriaPrecio === 'SIN_PRECIO') return 'Sin precio al corte: queda retenida hasta tener uno.'
  if (l.evento?.tipo === 'vencimiento') {
    const d = diasHasta(l.evento.fecha)
    if (d >= 0 && d <= 90) return `Vence en ${plural(d, 'día', 'días')}: ${i.tipo === 'derivado' ? 'decide si se renueva' : 'decide la reinversión'}.`
  }
  if (p.noRealizadoPct !== null && Number(p.noRealizadoPct) < -5) return `Pérdida no realizada de ${porcentaje(p.noRealizadoPct, 1, true)}: revisa la tesis.`
  if (l.garantia) return `El ${l.garantia} % está en garantía: no está libre para vender.`
  if (i.tipo === 'caja' && Number(p.peso) > 3) return 'Caja sobre 3 % de la cartera: evalúa invertirla.'
  if (em.estado === 'alerta') return `Emisor cerca del límite: ${numero(l.emisor!.peso, 1)} % de ${limite} %.`
  return ''
}

function celdasPosicion(p: Posicion, i: Instrumento, l: LinajePosicion, ventana: string, moneda: string, limite: string, claseNombre: string): Record<Exclude<ColId, 'name'>, Celda> {
  const r = l.rent[ventana]!
  const ficha = extraDe(i.id)?.activo
  const caja = i.tipo === 'caja'
  const pr = precioDe(p.instrumentoId)
  const em = estadoEmisor(l, limite)
  const sig = senalDe(p, i, l, limite)
  const conc = DATOS.cuentasDia.find((c) => c.cuentaId === p.cuentaId)
  const rec = conc ? CONCILIACION[conc.veredicto] : RAYA
  const sinCosto = caja || i.tipo === 'derivado'
  const c = (t: string, cls: Tono = ''): Celda => ({ t, cls })
  return {
    sig: sig ? c(sig, 'on') : c('—', 'mu'),
    val: c(cifraCol(p.valor, moneda), tonoSigno(p.valor)),
    w: c(porcentaje(p.peso, 2), tonoSigno(p.peso)),
    ret: c(porcentaje(r[1], 1, true), tonoSigno(r[1])),
    ctr: c(numero(r[2], 2, true), tonoSigno(r[2])),
    qty: c(cantidad(p.cantidad, i.decimalesCantidad)),
    px: caja ? RAYA : c(precio(p.precio, p.monedaInstrumento)),
    cost: sinCosto ? RAYA : c(precio(p.costoMedio, p.monedaInstrumento)),
    unr: caja ? RAYA : c(cifraCol(p.noRealizado, moneda, true), tonoSigno(p.noRealizado)),
    unrp: p.noRealizadoPct === null || caja ? RAYA : c(porcentaje(p.noRealizadoPct, 1, true), tonoSigno(p.noRealizadoPct)),
    inc: signo(r[6]) === 0 ? { t: cifraCol('0', moneda), cls: 'mu' } : c(cifraCol(r[6], moneda), tonoSigno(r[6])),
    dP: caja ? RAYA : c(porcentaje(r[3], 1, true), tonoSigno(r[3])),
    dI: c(porcentaje(r[4], 1, true), tonoSigno(r[4])),
    dF: p.monedaInstrumento === moneda ? RAYA : c(porcentaje(r[5], 1, true), tonoSigno(r[5])),
    ytm: l.tir ? c(porcentaje(l.tir, 2)) : RAYA,
    dur: l.duracion ? c(numero(l.duracion, 1)) : RAYA,
    dv01: l.dv01 ? c(numero(l.dv01, moneda === 'CLP' ? 1 : 2)) : RAYA,
    acc: l.devengado ? c(cifraCol(l.devengado, moneda)) : RAYA,
    mat: ficha?.terminos?.vencimiento ? c(fecha(ficha.terminos.vencimiento)) : RAYA,
    cpn: l.evento?.tipo === 'cupon' ? c(`${fechaCorta(l.evento.fecha)} ${l.evento.fecha.slice(0, 4)}`) : RAYA,
    rat: ficha?.rating && ficha.rating !== 'No aplica' ? c(ficha.rating) : RAYA,
    ccy: c(etiquetaMoneda(p.monedaInstrumento)),
    iss: l.emisor ? c(`${numero(l.emisor.peso, 1)} % · límite ${limite} %`) : RAYA,
    pol: { t: em.t, cls: em.cls },
    liq: ficha ? c(ficha.liquidacion) : RAYA,
    evt: l.evento ? c(`${EVENTO[l.evento.tipo]} · ${fechaCorta(l.evento.fecha)} ${l.evento.fecha.slice(0, 4)}`) : RAYA,
    cust: c(nombreCustodio(p.custodioId)),
    cls: c(`${claseNombre} · ${i.subclase}`),
    st: p.categoriaPrecio === 'OK' ? { t: 'Valorizado', cls: 'ok' } : { t: 'Provisional', cls: 'warn' },
    src: c(pr?.fuente ?? 'Cartola del custodio'),
    age: caja ? RAYA : c(!pr || pr.edad === 0 ? 'Del cierre' : plural(pr.edad, 'día hábil', 'días hábiles')),
    rec,
    pld: l.garantia ? c(`${l.garantia} %`) : RAYA,
    lots: l.lotes ? c(`${plural(l.lotes.n, 'lote', 'lotes')} · desde ${mesCorto(`${l.lotes.desde}-01`)}`) : RAYA,
  }
}

/** Ventana de período para el rótulo: «En el año · 31-12-2025 – 30-11-2026». */
function periodoDe(carteraId: string, ventana: string): { rotulo: string; rango: string } {
  const r = rentabilidad(carteraId, ventana)
  const rot = DATOS.ventanas.find((v) => v.id === ventana)?.rotulo ?? ventana
  return { rotulo: rot, rango: r ? `${fecha(r.desde)} – ${fecha(r.hasta)}` : '' }
}

/** Auditoría completa de una cartera en una ventana (la del cierre si no se indica). */
export function vistaAuditoria(carteraId: string, ventana = 'ytd'): VistaAuditoria | null {
  const c = carteraDe(carteraId)
  const res = alcancePorClave(`cartera:${carteraId}`)?.monedas[0]
  const lc = linajeCartera(carteraId)
  if (!c || !res || !lc) return null
  const moneda = res.moneda
  const perfil = perfilDe(c.perfilId)
  const limite = politicaDe(c.perfilId)?.limiteEmisor ?? '10'
  const ref = refAlcance(`cartera:${carteraId}`, moneda)
  const posiciones = DATOS.posiciones.filter((p) => p.carteraId === carteraId)
  const twr = twrCartera(carteraId, ventana)
  const per = periodoDe(carteraId, ventana)

  const grupos: GrupoAuditoria[] = []
  for (const k of CLASES_RAIZ) {
    const ps = posiciones.filter((p) => p.clase === k).sort((a, b) => compararDecimal(b.valor, a.valor))
    const lk = lc.clases[k]
    if (ps.length === 0 || !lk) continue
    const nombre = ETIQUETA_CLASE[k]
    const filas: FilaAuditoria[] = ps.map((p) => {
      const i = instrumento(p.instrumentoId)!
      const l = linajeDe(p.id)!
      const celdas = celdasPosicion(p, i, l, ventana, moneda, limite, nombre)
      return {
        id: p.id,
        nombre: i.nombre,
        sub1: `${TIPO_TEXTO[i.tipo]} · ${etiquetaMoneda(p.monedaInstrumento)}`,
        sub2: ` · ${nombreCustodio(p.custodioId)}`,
        tip: `${i.nombre} · ${l.nemotecnico}`,
        senal: celdas.sig.cls === 'on',
        celdas,
        dato: { valor: p.valor, peso: p.peso, rentabilidad: l.rent[ventana]![1], contribucion: l.rent[ventana]![2], cantidad: p.cantidad, precio: p.precio, fxRateId: p.fxRateId },
      }
    })
    const linea = res.asignacion.clase.find((x) => x.clave === k)
    const rg = rangoPolitica(c.perfilId, k)
    const dv = ref?.desvios?.[k]
    const fuera = dv !== undefined && dv.estado !== 'dentro'
    const rv = lk.ventanas[ventana]!
    const ns = filas.filter((f) => f.senal).length
    const celdas = VACIA()
    celdas.sig = ns ? { t: plural(ns, 'señal', 'señales'), cls: '' } : RAYA
    celdas.val = { t: cifraCol(linea?.valor ?? '0', moneda), cls: tonoSigno(linea?.valor ?? '0') }
    celdas.w = { t: porcentaje(linea?.peso ?? '0', 2), cls: tonoSigno(linea?.peso ?? '0') }
    celdas.ret = { t: porcentaje(rv[1], 1, true), cls: tonoSigno(rv[1]) }
    celdas.ctr = { t: numero(rv[2], 2, true), cls: tonoSigno(rv[2]) }
    celdas.unr = k === 'caja' ? RAYA : { t: cifraCol(lk.noRealizado, moneda, true), cls: tonoSigno(lk.noRealizado) }
    celdas.inc = { t: cifraCol(rv[3], moneda), cls: signo(rv[3]) === 0 ? 'mu' : '' }
    celdas.dur = lk.duracion ? { t: numero(lk.duracion, 1), cls: '' } : RAYA
    celdas.dv01 = lk.dv01 ? { t: numero(lk.dv01, moneda === 'CLP' ? 1 : 2), cls: '' } : RAYA
    celdas.acc = lk.devengado ? { t: cifraCol(lk.devengado, moneda), cls: '' } : RAYA
    grupos.push({
      clase: k,
      nombre,
      chip: fuera ? `Fuera ${numero(dv!.desvio, 1, true)} pts` : 'En rango',
      chipCls: fuera ? 'err' : 'ok',
      detalle: `${plural(ps.length, 'pos.', 'pos.')}${rg ? ` · política ${rg.min}–${rg.max} %` : ''}`,
      celdas,
      filas,
    })
  }

  const n = posiciones.length
  const cuadra = signo(res.coherencia.diferencia) === 0
  const pesos100 = Number(res.coherencia.pesosSuman) === 100
  const sumaContrib = lc.sumaContrib[ventana] ?? null
  const fam = familia(c.familiaId)
  return {
    carteraId,
    titulo: c.nombre,
    sub: `${fam?.nombre ?? ''} · ${c.codigo} · mandato ${perfil?.nombre.toLowerCase() ?? ''} · cierre de ${mesCorto(DATOS.firma.corte)}`,
    moneda,
    ventana,
    periodo: `${per.rotulo} · ${per.rango}`,
    kpis: [
      { l: 'Patrimonio', v: cifraUnidad(res.patrimonio, moneda) },
      { l: 'Posiciones', v: numero(String(n)) },
      { l: `Rentabilidad · ${per.rotulo.toLowerCase()}`, v: twr === null ? '—' : porcentaje(twr, 2, true) },
      { l: 'Suma de pesos', v: porcentaje(res.coherencia.pesosSuman, 2) },
      { l: 'Suma de valores', v: cuadra ? 'coincide con la cartola' : `difiere en ${cifraUnidad(res.coherencia.diferencia, moneda)}` },
    ],
    columnas: columnasDe(moneda),
    grupos,
    nPosiciones: n,
    resumen: {
      texto: `Total de la cartera · ${cifraUnidad(res.coherencia.sumaLineas, moneda)} · ${porcentaje(res.coherencia.pesosSuman, 2)} · rentabilidad ${twr === null ? '—' : porcentaje(twr, 2, true)} · contribuciones ${sumaContrib === null ? '—' : `${numero(sumaContrib, 2, true)} pts`}`,
      ok: cuadra && pesos100 && sumaContrib === twr,
      okTexto: cuadra && pesos100 ? 'Suma 100 % y coincide con la cartola' : 'No cuadra con la cartola',
      nota: `Valor en ${moneda === 'CLP' ? 'millones de pesos (MM CLP)' : etiquetaMoneda(moneda)} y peso en la cartera al corte. La rentabilidad de cada posición es la del período (${per.rotulo.toLowerCase()}); la contribución es su peso promedio por esa rentabilidad, y todas suman la rentabilidad de la cartera. Con el teclado: ↑ ↓ recorren la lista, Enter abre el linaje, D y P cambian entre dato y proceso, [ y ] muestran u ocultan los paneles.`,
    },
    control: { patrimonio: res.patrimonio, twr, sumaContrib, pesosSuman: res.coherencia.pesosSuman, diferencia: res.coherencia.diferencia },
  }
}

// ───────────────────────── linaje ─────────────────────────

export interface Nodo {
  k: string
  t: string
  id: string
  cur: boolean
  lineas: { l: string; v: string; title?: string }[]
}
export interface Evento {
  id: string
  cuando: string
  /** ISO para ordenar. */
  en: string
  que: string
  quien: string
  rol: string
  humano: boolean
  por: string
  ev: string
  ck: string
  cur: boolean
}
export interface LinajeVista {
  titulo: string
  sub: string
  calc: { unidad: string; cantidad: string; precio: string; fx: { etiqueta: string; valor: string } | null; valor: string; nota: string } | null
  rent: {
    periodo: string
    lineas: { l: string; v: string; d: string; neg: boolean }[]
    res: string
    formula: string
    resV: string
    resNeg: boolean
    wp: string
    ret: string
    c: string
    suma: string
  } | null
  nodos: Nodo[]
  archivos: { custodio: string; nombre: string; id: string; recibido: string; filas: string; hash: string; hashCompleto: string; conciliacion: string }[]
  eventos: Evento[]
}

const huella = (h: string) => `${h.slice(0, 6)}…${h.slice(-4)}`
const entregaDe = (id: string) => DATOS.entregas.find((e) => e.id === id)
const saldosDe = (cuentaId: string) => DATOS.entregas.find((e) => e.cuentaId === cuentaId && e.tipoArchivo === 'saldos' && e.archivo)
const tc = (par: string, f: string) => DATOS.tiposDeCambio.find((t) => t.par === par && t.fecha === f)
const factor = (x: string) => `(1 ${signo(x) < 0 ? '−' : '+'} ${numero(x.replace('-', ''), 2)} %)`

function eventosCierre(carteraId: string, ultimo: string): Evento[] {
  const lc = linajeCartera(carteraId)!
  const snap = DATOS.snapshot
  const c = carteraDe(carteraId)!
  const prep = nombrePersona(lc.preparadoPor)
  const rev = nombrePersona(lc.revisadoPor)
  return [
    { id: `${c.codigo}-PREP`, cuando: fechaHora(lc.preparadoEn), en: lc.preparadoEn, que: 'Cierre preparado', quien: prep, rol: 'maker', humano: true, por: `Preparó el cierre de ${c.nombre} al ${fecha(snap.corte)}.`, ev: '', ck: '', cur: false },
    { id: `${c.codigo}-REV`, cuando: fechaHora(lc.revisadoEn), en: lc.revisadoEn, que: 'Cierre revisado', quien: rev, rol: 'checker', humano: true, por: `Revisó las cifras de ${c.nombre} contra las cartolas de los custodios.`, ev: '', ck: `Checker distinto del maker: revisó ${rev}, preparó ${prep}`, cur: false },
    { id: snap.runId, cuando: fechaHora(snap.generadoEn), en: snap.generadoEn, que: 'Cifra en la corrida', quien: 'sistema', rol: 'sistema', humano: false, por: `Corrida ${snap.runId} (${ESTADO_DATO[snap.estado] ?? snap.estado})${ultimo}.`, ev: '', ck: '', cur: true },
  ]
}

function eventosCola(filtro: (i: (typeof DATOS.cola)[number]) => boolean): Evento[] {
  return DATOS.cola.filter(filtro).map((it) => ({
    id: it.codigo,
    cuando: fechaHora(it.abiertoEn),
    en: it.abiertoEn,
    que: it.estado === 'resuelto' ? 'Caso resuelto' : 'Caso abierto',
    quien: it.ownerSide === 'cliente' ? 'Equipo de la firma' : 'Proceso automático',
    rol: it.ownerSide === 'cliente' ? 'cliente' : 'proceso',
    humano: it.ownerSide === 'cliente',
    por: it.titulo,
    ev: it.codigo,
    ck: '',
    cur: false,
  }))
}

/** Linaje del cierre completo de la cartera (sin posición elegida). */
export function linajeCierre(carteraId: string): LinajeVista | null {
  const c = carteraDe(carteraId)
  if (!c || !linajeCartera(carteraId)) return null
  const archivos: LinajeVista['archivos'] = []
  const eventos: Evento[] = []
  for (const ctaId of c.cuentaIds) {
    const e = saldosDe(ctaId)
    const cta = cuentaDe(ctaId)
    if (!e?.archivo || !cta) continue
    const regla = reglaDe(e.custodioId)
    const cd = DATOS.cuentasDia.find((x) => x.cuentaId === ctaId)
    const conc = cd ? CONCILIACION[cd.veredicto].t : 'Por conciliar'
    archivos.push({
      custodio: nombreCustodio(e.custodioId),
      nombre: e.archivo.nombre,
      id: artefactoDe(e.id) ?? '',
      recibido: `${fechaHora(e.recibidoEn!)} · ${regla?.via ?? ''}`,
      filas: plural(e.archivo.filas, 'fila', 'filas'),
      hash: huella(e.archivo.sha256),
      hashCompleto: e.archivo.sha256,
      conciliacion: `${conc} · cuenta ${cta.referencia}`,
    })
    eventos.push({ id: artefactoDe(e.id) ?? e.id, cuando: fechaHora(e.recibidoEn!), en: e.recibidoEn!, que: 'Archivo recibido', quien: PROCESOS.ingesta, rol: 'proceso', humano: false, por: `${e.archivo.nombre} por ${regla?.via ?? ''}; huella ${huella(e.archivo.sha256)} verificada.`, ev: '', ck: '', cur: false })
    const pos = DATOS.posiciones.filter((p) => p.cuentaId === ctaId).map((p) => linajeDe(p.id)?.tiempos.conciliada ?? '')
    const t = pos.sort().at(-1) ?? e.recibidoEn!
    eventos.push({ id: cd?.id ?? ctaId, cuando: fechaHora(t), en: t, que: 'Conciliada', quien: PROCESOS.conciliacion, rol: 'proceso', humano: false, por: `Posiciones y valor de ${nombreCustodio(e.custodioId)} frente a su cartola: ${conc.toLowerCase()}.`, ev: '', ck: '', cur: false })
  }
  eventos.push(...eventosCola((i) => i.carteraId === carteraId), ...eventosCierre(carteraId, ''))
  eventos.sort((a, b) => a.en.localeCompare(b.en))
  return { titulo: 'Cierre de la cartera', sub: 'Elige una posición de la lista para ver su linaje. Acá ves el del cierre completo.', calc: null, rent: null, nodos: [], archivos, eventos }
}

/** Linaje de una posición en una ventana: cómo se llegó al valor, a la rentabilidad y la cadena desde el archivo. */
export function linajePosicion(posicionId: string, ventana = 'ytd'): LinajeVista | null {
  const p = DATOS.posiciones.find((x) => x.id === posicionId)
  const l = linajeDe(posicionId)
  const i = p ? instrumento(p.instrumentoId) : undefined
  const c = p ? carteraDe(p.carteraId) : undefined
  const lc = p ? linajeCartera(p.carteraId) : undefined
  if (!p || !l || !i || !c || !lc) return null
  const moneda = p.monedaBase
  const e = entregaDe(l.entregaId)!
  const arch = e.archivo!
  const regla = reglaDe(p.custodioId)
  const cta = cuentaDe(p.cuentaId)
  const pr = precioDe(p.instrumentoId)
  const px = extraDe(p.instrumentoId)
  const fx = p.fxRateId ? DATOS.tiposDeCambio.find((t) => t.id === p.fxRateId) : undefined
  const fxEtq = fx?.par === 'UF/CLP' ? 'valor de la UF' : 'dólar observado'
  const caja = i.tipo === 'caja'
  const unidad = UNIDAD[i.tipo]
  const qty = cantidad(p.cantidad, i.decimalesCantidad)
  const pxTxt = precio(p.precio, p.monedaInstrumento)
  const valor = cifraUnidad(p.valor, moneda)
  const clase = ETIQUETA_CLASE[p.clase]
  const cd = DATOS.cuentasDia.find((x) => x.cuentaId === p.cuentaId)
  const conc = cd ? CONCILIACION[cd.veredicto].t : 'Por conciliar'
  const snap = DATOS.snapshot

  // Rentabilidad: precio, ingresos y moneda se componen.
  const r = l.rent[ventana]!
  const rv = rentabilidad(p.carteraId, ventana)
  const per = periodoDe(p.carteraId, ventana)
  const lineas: NonNullable<LinajeVista['rent']>['lineas'] = []
  if (!caja) lineas.push({ l: 'Precio', v: `${precio(r[7], p.monedaInstrumento)} → ${pxTxt}`, d: porcentaje(r[3], 2, true), neg: signo(r[3]) < 0 })
  lineas.push({ l: `${INGRESO[i.tipo] ?? 'Ingresos'} y otros`, v: signo(r[4]) === 0 ? 'sin efecto en el período' : 'devengo, compras y ventas, y gastos del período', d: porcentaje(r[4], 2, true), neg: signo(r[4]) < 0 })
  if (p.monedaInstrumento !== moneda && rv && fx) {
    const f0 = tc(fx.par, rv.desde)
    const f1 = tc(fx.par, rv.hasta)
    lineas.push({ l: fx.par === 'UF/CLP' ? 'Valor de la UF' : 'Tipo de cambio', v: `$ ${numero(f0?.valor ?? fx.valor, 2)} → $ ${numero(f1?.valor ?? fx.valor, 2)}`, d: porcentaje(r[5], 2, true), neg: signo(r[5]) < 0 })
  }
  const partes = [...(caja ? [] : [r[3]]), r[4], ...(p.monedaInstrumento !== moneda ? [r[5]] : [])]
  const n = DATOS.posiciones.filter((x) => x.carteraId === p.carteraId).length
  const twr = twrCartera(p.carteraId, ventana)
  const suma = lc.sumaContrib[ventana] ?? '0'

  const nodos: Nodo[] = [
    {
      k: '1 · Archivo original',
      t: arch.nombre,
      id: artefactoDe(e.id) ?? '',
      cur: false,
      lineas: [
        { l: 'Recibido', v: `${fechaHora(e.recibidoEn!)} · ${regla?.via ?? ''}` },
        { l: 'Filas', v: numero(String(arch.filas)) },
        { l: 'Huella SHA-256', v: huella(arch.sha256), title: arch.sha256 },
        { l: 'Custodio', v: nombreCustodio(p.custodioId) },
      ],
    },
    {
      k: '2 · Fila del archivo',
      t: `Fila ${numero(String(l.fila))} · cuenta ${cta?.referencia ?? ''}`,
      id: l.filaId,
      cur: false,
      lineas: [
        { l: 'Nemotécnico', v: l.nemotecnico },
        { l: 'Cantidad', v: `${qty} ${unidad}` },
        { l: 'Precio', v: pxTxt },
        { l: 'Moneda', v: etiquetaMoneda(p.monedaInstrumento) },
      ],
    },
    {
      k: '3 · Regla de conversión',
      t: `${TIPO_TEXTO[i.tipo]} · ${i.subclase} → ${clase}`,
      id: regla?.id ?? '',
      cur: false,
      lineas: [
        { l: 'Versión', v: `${regla?.version ?? ''} · vigente desde ${fecha(regla?.vigenteDesde ?? null)}` },
        { l: 'Aprobada por', v: nombrePersona(regla?.aprobadaPor ?? null) },
        { l: 'Lectura', v: `${regla?.lector ?? ''} · ${fechaHora(l.tiempos.leida)}` },
      ],
    },
    {
      k: '4 · Precio',
      t: `${pxTxt} · ${fecha(p.fechaPrecio)}`,
      id: pr?.politica.version ?? '',
      cur: false,
      lineas: [
        { l: 'Fuente', v: pr?.fuente ?? 'Cartola del custodio' },
        { l: 'Control', v: ETIQUETA_CATEGORIA[p.categoriaPrecio] },
        { l: 'Política', v: pr ? `máximo ${plural(pr.politica.maxEdad, 'día hábil', 'días hábiles')} · tolerancia ${pr.politica.tolerancia}` : '' },
        { l: 'Testigo', v: px?.precio.testigo ? `${px.precio.testigo.fuente} · ${numero(px.precio.testigo.difPct, 2, true)} %` : 'una sola fuente' },
      ],
    },
    {
      k: '5 · Valorización',
      t: `${qty} × ${pxTxt}${fx ? ` × $ ${numero(fx.valor, 2)}` : ''}`,
      id: fx?.id ?? PROCESOS.valorizacion,
      cur: false,
      lineas: [
        { l: 'Proceso', v: `${PROCESOS.valorizacion} · ${fechaHora(l.tiempos.valorizada)}` },
        ...(fx ? [{ l: 'Tipo de cambio', v: `${fx.fuente} del ${fecha(fx.fecha)}` }] : []),
        { l: 'Conciliación', v: `${conc} · ${fechaHora(l.tiempos.conciliada)}` },
      ],
    },
    {
      k: '6 · Valor del cierre',
      t: `${valor} · ${porcentaje(p.peso, 2)} de la cartera`,
      id: l.hecho,
      cur: true,
      lineas: [
        { l: 'Corte', v: fecha(snap.corte) },
        { l: 'Estado', v: `${p.categoriaPrecio === 'OK' ? 'Valorizada' : 'Provisional'} · ${conc.toLowerCase()}` },
        { l: 'Corrida', v: `${snap.runId} · ${fechaHora(snap.generadoEn)}` },
        { l: 'Alimenta', v: `política (${clase.toLowerCase()}), posiciones, exposición y cartola` },
      ],
    },
  ]

  const ev = (id: string, en: string, que: string, quien: string, por: string): Evento => ({ id, cuando: fechaHora(en), en, que, quien, rol: 'proceso', humano: false, por, ev: '', ck: '', cur: false })
  const eventos: Evento[] = [
    ev(artefactoDe(e.id) ?? e.id, e.recibidoEn!, 'Archivo recibido', PROCESOS.ingesta, `${arch.nombre} por ${regla?.via ?? ''}; huella ${huella(arch.sha256)} verificada.`),
    ev(l.filaId, l.tiempos.leida, 'Fila leída', regla?.lector ?? '', `Fila ${numero(String(l.fila))} → cuenta ${cta?.referencia ?? ''}. ${e.controles.find((q) => q.qc === 'QC-01')?.detalle ?? 'Lectura según el contrato de la fuente'}.`),
    ev(regla?.id ?? '', l.tiempos.clasificada, 'Clasificada', PROCESOS.mapeo, `${TIPO_TEXTO[i.tipo]} · ${i.subclase} → ${clase} (${regla?.id ?? ''}).`),
    ev(
      pr?.politica.version ?? '',
      l.tiempos.precio,
      p.categoriaPrecio === 'OK' ? 'Precio validado' : 'Precio retenido',
      PROCESOS.precios,
      p.categoriaPrecio === 'OK' ? `Precio del ${fecha(p.fechaPrecio)} de ${pr?.fuente ?? 'la cartola'}: dentro de la política.` : `${ETIQUETA_CATEGORIA[p.categoriaPrecio]}: queda marcada hasta que se resuelva.`,
    ),
    ...eventosCola((it) => it.instrumentoId === p.instrumentoId && (it.carteraId === p.carteraId || it.cuentaId === p.cuentaId)),
    ev(fx?.id ?? l.hecho, l.tiempos.valorizada, 'Valorizada', PROCESOS.valorizacion, `${qty} ${unidad} × ${pxTxt}${fx ? ` × $ ${numero(fx.valor, 2)}` : ''} = ${valor}.`),
    ev(cd?.id ?? p.cuentaId, l.tiempos.conciliada, 'Conciliada', PROCESOS.conciliacion, `Cantidad y valor frente a la cartola de ${nombreCustodio(p.custodioId)}: ${conc.toLowerCase()}.`),
    ...eventosCierre(p.carteraId, ` con ${l.hecho}`),
  ]
  eventos.sort((a, b) => a.en.localeCompare(b.en))

  return {
    titulo: i.nombre,
    sub: `${TIPO_TEXTO[i.tipo]} · ${etiquetaMoneda(p.monedaInstrumento)} · ${clase} · ${nombreCustodio(p.custodioId)}`,
    calc: { unidad, cantidad: qty, precio: caja ? '1' : pxTxt, fx: fx ? { etiqueta: fxEtq, valor: `$ ${numero(fx.valor, 2)}` } : null, valor, nota: p.categoriaPrecio === 'OK' ? '' : `${ETIQUETA_CATEGORIA[p.categoriaPrecio]}: el valor queda provisional hasta resolverlo.` },
    rent: {
      periodo: `${per.rotulo.toLowerCase()} · ${per.rango}`,
      lineas,
      res: moneda === 'CLP' && p.monedaInstrumento !== 'CLP' ? 'Rentabilidad en pesos' : 'Rentabilidad',
      formula: `${partes.map(factor).join(' × ')} − 1`,
      resV: porcentaje(r[1], 2, true),
      resNeg: signo(r[1]) < 0,
      wp: porcentaje(r[0], 2),
      ret: porcentaje(r[1], 2, true),
      c: `${numero(r[2], 2, true)} pts`,
      suma: `Las ${numero(String(n))} contribuciones suman ${numero(suma, 2, true)} pts, igual a la rentabilidad de la cartera en el período (${twr === null ? '—' : porcentaje(twr, 2, true)}).`,
    },
    nodos,
    archivos: [],
    eventos,
  }
}

/** Carteras que se pueden auditar, en el orden del modelo. */
export const carterasAuditables = (ids: readonly string[]): string[] => ids.filter((id) => linajeCartera(id) !== undefined)
