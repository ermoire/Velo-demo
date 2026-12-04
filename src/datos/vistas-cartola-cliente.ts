// Vista de la Cartola 360 del cliente (cliente/Cartola) armada solo con lecturas del conjunto de ejemplo de Quillay.
// Regla de la pantalla: no calcula. Busca, filtra, ordena y da formato; lo que el JSON no trae es «Sin dato».
import {
  DATOS,
  ETIQUETA_CLASE,
  alcancePorClave,
  cartera,
  colaPara,
  compararDecimal,
  custodio,
  instrumento,
  movimientosDe,
  nombreCartera,
  nombreInstrumento,
  perfilDe,
  posicionesDe,
  precioDe,
  rentabilidad,
} from '@/varenne/lectura'
import { etiquetaMoneda, fecha, fechaHora, mesCorto, millones, montoConMoneda, monto, numero, plural, porcentaje, precio, signo } from '@/varenne/formato'
import type { Alcance, CategoriaPrecio, Posicion, PuenteLinea, ResumenMoneda } from '@/varenne/tipos'
import { SIN_DATO, conDato, rotuloCorte } from './vistas'

export { SIN_DATO }

export interface SelCartola {
  alcance: string
  ventana: string
  moneda: string
}

export const SEL_INICIAL: SelCartola = { alcance: 'cartera:C01', ventana: '2026-11', moneda: 'CLP' }

export interface Opcion {
  valor: string
  etiqueta: string
}

/** Familias y, bajo cada una, sus carteras. */
export function opcionesAlcance(): Opcion[] {
  const out: Opcion[] = []
  for (const f of DATOS.familias) {
    out.push({ valor: `familia:${f.id}`, etiqueta: f.nombre })
    for (const c of DATOS.carteras.filter((x) => x.familiaId === f.id)) {
      out.push({ valor: `cartera:${c.id}`, etiqueta: `${c.nombre} · ${c.codigo}` })
    }
  }
  return out
}

export const opcionesVentana = (): Opcion[] => DATOS.ventanas.map((v) => ({ valor: v.id, etiqueta: v.rotulo }))

export function opcionesMoneda(claveAlcance: string): string[] {
  return (alcancePorClave(claveAlcance)?.monedas ?? []).map((m) => m.moneda)
}

/** Ajusta la moneda si el alcance elegido no la tiene. */
export function normalizar(sel: SelCartola): SelCartola {
  const monedas = opcionesMoneda(sel.alcance)
  const moneda = monedas.includes(sel.moneda as 'CLP' | 'USD') ? sel.moneda : (monedas[0] ?? 'CLP')
  return { ...sel, moneda }
}

export interface Kpi {
  l: string
  /** Valor ya formateado, sin la unidad. */
  v: string
  u: string
  s: string
}

export interface LineaPuente {
  clave: PuenteLinea['clave']
  etiqueta: string
  /** Importe con signo y moneda, o «Sin dato». */
  texto: string
  monto: string | null
  motivo: string | null
}

export interface Parte {
  clave: string
  etiqueta: string
  peso: string
}

export interface FilaCelda {
  anio: string
  celdas: { mes: string; pct: string | null }[]
  anual: string
}

export interface Senal {
  etiqueta: string
  titulo: string
  detalle: string
  href: string
  enlace: string
}

export interface PuntoCalidad {
  tono: 'ok' | 'aviso' | 'neutro'
  titulo: string
  detalle: string
}

export interface FilaPosicion {
  id: string
  nombre: string
  sub: string
  clase: string
  valor: string
  peso: string
  variacion: string
  variacionPct: string | null
  noRealizadoPct: string
  estado: string
  estadoOk: boolean
}

export interface VistaCartola {
  moneda: string
  esCartera: boolean
  titulo: string
  meta: string
  rotulo: string
  kpis: Kpi[]
  kpis2: Kpi[]
  evo: { titulo: string; sub: string; puntos: { fecha: string; valor: string }[] }
  puente: { sub: string; lineas: LineaPuente[]; cuadra: string }
  mensual: { sub: string; barras: { fecha: string; pct: string }[] } | null
  periodos: { etiqueta: string; pct: string; estado: string }[] | null
  mapa: FilaCelda[] | null
  composicion: { titulo: string; sub: string; filas: (Parte & { objetivo: string; indice: number })[] }
  exposicion: { moneda: Parte[]; custodio: Parte[]; cartera: Parte[] | null }
  mayoresPorPeso: { etiqueta: string; peso: string }[]
  movedores: { etiqueta: string; pct: string }[]
  flujos: { mes: string; cartera: string; aportes: string; retiros: string; ingresos: string; gastos: string; caja: string }[]
  alternativos: { nombre: string; sub: string; compromiso: string; llamado: string; distribuido: string; nav: string }[]
  costos: { concepto: string; fecha: string; monto: string; sub: string }[]
  gastosPeriodo: string
  posiciones: { fila: FilaPosicion[]; total: string; carteraFilas: number }
  senales: Senal[]
  calidad: PuntoCalidad[]
  metodo: string
}

const ETIQUETA_CATEGORIA: Record<CategoriaPrecio, string> = {
  SIN_PRECIO: 'Sin precio',
  INCOHERENTE: 'Precio incoherente',
  DESFASADO: 'Precio desfasado',
  ARRASTRADO: 'Precio arrastrado',
  SIN_TESTIGO: 'Sin testigo del precio',
  OK: 'Precio al día',
}

const ETIQUETA_ESTADO: Record<string, string> = {
  provisional: 'Provisional',
  reconciled: 'Conciliado',
  approved: 'Aprobado',
  published: 'Publicado',
}

const firmado = (v: string, f: (x: string) => string): string => (signo(v) > 0 ? `+${f(v)}` : f(v))

/** CLP en millones («MM»); otras monedas con su importe completo, porque en millones se pierde la precisión. */
export function cifra(valor: string, moneda: string): string {
  return moneda === 'CLP' ? millones(valor, moneda) : montoConMoneda(valor, moneda)
}

/** «1.234,5 MM CLP» o «745.328,21 USD» → valor y unidad por separado, tal como los pinta el KPI. */
export function partirMM(texto: string): { v: string; u: string } {
  const i = texto.indexOf(' MM ')
  if (i >= 0) return { v: texto.slice(0, i), u: texto.slice(i + 1) }
  const j = texto.lastIndexOf(' ')
  return j < 0 ? { v: texto, u: '' } : { v: texto.slice(0, j), u: texto.slice(j + 1) }
}

const kpiMM = (l: string, valor: string | null, moneda: string, s: string, conSigno = false): Kpi => {
  if (valor === null) return { l, v: SIN_DATO, u: '', s }
  const t = conSigno ? firmado(valor, (x) => cifra(x, moneda)) : cifra(valor, moneda)
  const { v, u } = partirMM(t)
  return { l, v, u, s }
}

const sinDato = (l: string, s: string): Kpi => ({ l, v: SIN_DATO, u: '', s })

function resumenDe(a: Alcance, moneda: string): ResumenMoneda | undefined {
  return a.monedas.find((m) => m.moneda === moneda) ?? a.monedas[0]
}

const lineaPuente = (p: readonly PuenteLinea[], clave: PuenteLinea['clave']): PuenteLinea | undefined => p.find((x) => x.clave === clave)

const montoPuente = (l: PuenteLinea | undefined, moneda: string, conSigno = true): string =>
  l?.monto == null ? SIN_DATO : conSigno ? firmado(l.monto, (x) => cifra(x, moneda)) : cifra(l.monto, moneda)

function filaPosicion(p: Posicion, pesos: Readonly<Record<string, string>>): FilaPosicion {
  const ins = instrumento(p.instrumentoId)
  const cus = custodio(p.custodioId)
  return {
    id: p.id,
    nombre: ins?.nombre ?? nombreInstrumento(p.instrumentoId),
    sub: `${ins?.nemotecnico ?? ins?.isin ?? p.instrumentoId} · ${etiquetaMoneda(p.monedaInstrumento)} · ${cus?.nombre ?? p.custodioId}`,
    clase: ETIQUETA_CLASE[p.clase],
    valor: monto(p.valor, p.monedaBase),
    peso: conDato(pesos[p.id], (x) => porcentaje(x, 1)),
    variacion: conDato(p.variacionPrecioPct, (x) => porcentaje(x, 2, true)),
    variacionPct: p.variacionPrecioPct,
    noRealizadoPct: conDato(p.noRealizadoPct, (x) => porcentaje(x, 2, true)),
    estado: ETIQUETA_CATEGORIA[p.categoriaPrecio],
    estadoOk: p.categoriaPrecio === 'OK',
  }
}

function partirPct(t: string): { v: string; u: string } {
  const i = t.lastIndexOf(' ')
  return { v: t.slice(0, i), u: t.slice(i + 1) }
}

export function vistaCartola(entrada: SelCartola): VistaCartola {
  const sel = normalizar(entrada)
  const a = alcancePorClave(sel.alcance) ?? alcancePorClave(SEL_INICIAL.alcance)!
  const r = resumenDe(a, sel.moneda)!
  const moneda = r.moneda
  const car = a.tipo === 'cartera' && a.id !== null ? cartera(a.id) : undefined
  const ven = DATOS.ventanas.find((v) => v.id === sel.ventana) ?? DATOS.ventanas[0]!
  const w = r.ventanas[ven.id]
  const puente = w?.puente ?? []
  const rent = car ? rentabilidad(car.id, ven.id) : undefined
  const perfil = car ? perfilDe(car.perfilId) : undefined
  const snap = DATOS.snapshot
  const posiciones = posicionesDe(r)
  const rotulo = rotuloCorte()

  const titulo = car
    ? rent?.pct != null
      ? `${car.nombre} rindió ${porcentaje(rent.pct, 2, true)} en ${ven.rotulo.toLowerCase()}.`
      : `${car.nombre} tiene un patrimonio de ${cifra(r.patrimonio, moneda)}.`
    : `${a.nombre} tiene un patrimonio de ${cifra(r.patrimonio, moneda)}.`

  const meta = [
    a.nombre,
    car ? car.codigo : plural(r.carteras, 'cartera', 'carteras'),
    perfil ? `perfil ${perfil.nombre.toLowerCase()}` : null,
    rent ? `${fecha(rent.desde)} al ${fecha(rent.hasta)}` : `${ven.rotulo} · corte ${fecha(snap.corte)}`,
    etiquetaMoneda(moneda),
    `corrida ${snap.runId}`,
  ]
    .filter((x): x is string => x !== null)
    .join(' · ')

  const inicial = lineaPuente(puente, 'inicial')
  const resumenPuente = (['valorizacion', 'ingresos', 'gastos'] as const)
    .map((k) => {
      const l = lineaPuente(puente, k)
      return `${l?.etiqueta.toLowerCase() ?? k} ${montoPuente(l, moneda)}`
    })
    .join(' · ')

  const kpis: Kpi[] = [
    kpiMM(`Patrimonio al ${fecha(snap.corte)}`, r.patrimonio, moneda, `inicial ${montoPuente(inicial, moneda, false)}`),
    rent?.pct != null
      ? { l: `Rentabilidad ${ven.rotulo.toLowerCase()} (TWR)`, ...partirPct(porcentaje(rent.pct, 2, true)), s: `${rent.estado.toLowerCase()} · neta de gastos` }
      : sinDato(`Rentabilidad ${ven.rotulo.toLowerCase()} (TWR)`, car ? (rent?.motivo ?? 'sin cierre suficiente') : 'se calcula por cartera: elige una cartera'),
    sinDato('Frente a la referencia', 'el ejemplo no trae la serie de la referencia'),
    sinDato('Rentabilidad del dinero (TIR)', 'sin cálculo firmado en el ejemplo'),
    kpiMM(`Resultado, ${ven.rotulo.toLowerCase()}`, w?.resultado ?? null, moneda, resumenPuente, true),
    kpiMM(
      'Aportes netos',
      w?.flujosNetos ?? null,
      moneda,
      `aportes ${montoPuente(lineaPuente(puente, 'aportes'), moneda, false)} · retiros ${montoPuente(lineaPuente(puente, 'retiros'), moneda)}`,
      true,
    ),
  ]

  const nada = 'sin cálculo firmado en el ejemplo'
  const kpis2: Kpi[] = [
    sinDato('Volatilidad anualizada', nada),
    sinDato('Máxima caída', nada),
    sinDato('Sharpe', nada),
    sinDato('Beta frente a la referencia', nada),
    sinDato('Liquidez a 7 días', nada),
    sinDato('Rentas próximas 12 meses', nada),
    sinDato('Costo total (TER)', nada),
    sinDato('Cumplimiento de política', perfil ? 'el perfil solo trae el peso objetivo, sin rango' : 'se evalúa por cartera'),
  ]

  const evo = {
    titulo: `El patrimonio al ${fecha(snap.corte)} es ${cifra(r.patrimonio, moneda)}.`,
    sub: `Patrimonio a fin de mes · últimos ${r.serie.length} cierres · ${etiquetaMoneda(moneda)}`,
    puntos: r.serie.map((p) => ({ fecha: p.fecha, valor: p.valor })),
  }

  const lineas: LineaPuente[] = puente.map((l) => ({
    clave: l.clave,
    etiqueta: l.etiqueta,
    texto: l.monto === null ? SIN_DATO : l.clave === 'inicial' || l.clave === 'final' ? cifra(l.monto, moneda) : firmado(l.monto, (x) => cifra(x, moneda)),
    monto: l.monto,
    motivo: l.motivo,
  }))

  // Serie mensual de la cartera (rentabilidad por mes, persistida).
  const serie = car ? DATOS.series.find((s) => s.carteraId === car.id) : undefined
  const meses = serie ? serie.meses.filter((m) => m.pct !== null) : []
  const mensual = serie
    ? { sub: `TWR mensual neta de gastos · últimos ${Math.min(12, meses.length)} meses`, barras: meses.slice(-12).map((m) => ({ fecha: m.fecha, pct: m.pct as string })) }
    : null

  const periodos = car
    ? DATOS.ventanas.map((v) => {
        const x = rentabilidad(car.id, v.id)
        return { etiqueta: x?.rotulo ?? v.rotulo, pct: conDato(x?.pct ?? null, (t) => porcentaje(t, 2, true)), estado: x?.estado ?? SIN_DATO }
      })
    : null

  const anios = ['2024', '2025', '2026']
  const mapa: FilaCelda[] | null = serie
    ? anios.map((anio) => ({
        anio,
        celdas: Array.from({ length: 12 }, (_, i) => {
          const mm = String(i + 1).padStart(2, '0')
          const m = serie.meses.find((x) => x.fecha.startsWith(`${anio}-${mm}`))
          return { mes: mm, pct: m?.pct ?? null }
        }),
        anual: anio === '2026' ? conDato(rentabilidad(car!.id, 'ytd')?.pct ?? null, (t) => porcentaje(t, 1, true)) : SIN_DATO,
      }))
    : null

  const composicion = {
    titulo: perfil ? `Peso actual frente al objetivo del perfil ${perfil.nombre.toLowerCase()}.` : 'Peso actual por clase de activo.',
    sub: perfil ? 'Peso al corte y peso objetivo del perfil · el rango de política no está en el ejemplo' : 'El objetivo es por cartera: elige una cartera para compararlo',
    filas: r.asignacion.clase.map((l, i) => ({
      clave: l.clave,
      etiqueta: l.etiqueta,
      peso: l.peso,
      objetivo: perfil ? conDato(perfil.objetivo[l.clave as keyof typeof perfil.objetivo], (x) => porcentaje(x, 0)) : SIN_DATO,
      indice: i,
    })),
  }

  const exposicion = {
    moneda: r.asignacion.moneda.map((l) => ({ clave: l.clave, etiqueta: l.etiqueta, peso: l.peso })),
    custodio: r.asignacion.custodio.map((l) => ({ clave: l.clave, etiqueta: l.etiqueta, peso: l.peso })),
    cartera: a.tipo === 'cartera' ? null : r.componentes.map((c) => ({ clave: c.clave, etiqueta: nombreCartera(c.clave.replace('cartera:', '')), peso: c.peso })),
  }

  const mayoresPorPeso = posiciones.slice(0, 7).map((p) => ({ etiqueta: nombreInstrumento(p.instrumentoId), peso: r.pesoPosicion[p.id] ?? '' }))

  const conVariacion = posiciones.filter((p) => p.variacionPrecioPct !== null).sort((x, y) => compararDecimal(y.variacionPrecioPct as string, x.variacionPrecioPct as string))
  const arriba = conVariacion.slice(0, 4)
  const abajo = conVariacion.slice(Math.max(4, conVariacion.length - 4))
  const movedores = [...arriba, ...abajo].map((p) => ({ etiqueta: nombreInstrumento(p.instrumentoId), pct: p.variacionPrecioPct as string }))

  const ids = new Set(r.carterasIds)
  const flujos = DATOS.flujos
    .filter((f) => ids.has(f.carteraId))
    .sort((x, y) => (x.mes === y.mes ? x.carteraId.localeCompare(y.carteraId) : y.mes.localeCompare(x.mes)))
    .map((f) => ({
      mes: mesCorto(`${f.mes}-01`),
      cartera: nombreCartera(f.carteraId),
      aportes: monto(f.aportes, f.moneda),
      retiros: monto(f.retiros, f.moneda),
      ingresos: monto(f.ingresos, f.moneda),
      gastos: monto(f.gastos, f.moneda),
      caja: monto(f.cajaCierre, f.moneda),
    }))

  const alternativos = posiciones
    .map((p) => ({ p, ins: instrumento(p.instrumentoId) }))
    .filter((x) => x.ins?.fondo != null && x.ins.fondo.compromiso !== null)
    .map(({ p, ins }) => {
      const f = ins!.fondo!
      const mon = ins!.moneda
      return {
        nombre: ins!.nombre,
        sub: `NAV al ${fecha(p.fechaPrecio)} · ${etiquetaMoneda(mon)} · ${f.administradora}`,
        compromiso: conDato(f.compromiso, (x) => monto(x, mon)),
        llamado: conDato(f.llamado, (x) => monto(x, mon)),
        distribuido: conDato(f.distribuido, (x) => monto(x, mon)),
        nav: conDato(f.nav, (x) => monto(x, mon)),
      }
    })

  const mesVentana = /^\d{4}-\d{2}$/.test(ven.id) ? ven.id : null
  const costos = movimientosDe({ carteraIds: r.carterasIds, mes: mesVentana })
    .filter((m) => m.tipo === 'comision')
    .map((m) => ({
      concepto: 'Comisión',
      fecha: fecha(m.fecha),
      monto: monto(m.monto, m.moneda),
      sub: `${m.glosaOrigen} · ${nombreCartera(m.carteraId)}`,
    }))
  const gastosPeriodo = montoPuente(lineaPuente(puente, 'gastos'), moneda)

  const top10 = posiciones.slice(0, 10).map((p) => filaPosicion(p, r.pesoPosicion))

  // Señales: lo abierto para la firma en este alcance, más los precios que no son del día.
  const senales: Senal[] = []
  for (const it of colaPara('firma')) {
    const enAlcance = it.carteraId !== null ? ids.has(it.carteraId) : a.tipo === 'organizacion' || it.familiaId === a.id
    if (!enAlcance || it.estado === 'resuelto') continue
    senales.push({
      etiqueta: it.tipo === 'client_data_request' ? 'Dato' : 'Consulta',
      titulo: it.titulo,
      detalle: it.detalle,
      href: '/cliente/clivalidar',
      enlace: 'Ver pregunta',
    })
  }
  const conPrecioDudoso = posiciones.filter((p) => p.categoriaPrecio !== 'OK')
  for (const p of conPrecioDudoso.slice(0, 3)) {
    const pr = precioDe(p.instrumentoId)
    senales.push({
      etiqueta: 'Dato',
      titulo: `${nombreInstrumento(p.instrumentoId)}: ${ETIQUETA_CATEGORIA[p.categoriaPrecio].toLowerCase()}.`,
      detalle: pr ? `Precio ${precio(pr.precio, pr.moneda)} del ${fecha(pr.fecha)} · fuente: ${pr.fuente} · ${plural(pr.edad, 'día hábil', 'días hábiles')} de antigüedad.` : `Precio del ${fecha(p.fechaPrecio)}.`,
      href: '/cliente/precios',
      enlace: 'Ver precios',
    })
  }

  const nOk = posiciones.length - conPrecioDudoso.length
  const calidad: PuntoCalidad[] = [
    {
      tono: 'neutro',
      titulo: `Corrida ${snap.runId}, generada el ${fechaHora(snap.generadoEn)}.`,
      detalle: `Estado: ${ETIQUETA_ESTADO[snap.estado] ?? snap.estado}. Todas las cifras de esta cartola salen de esa corrida; nada se recalcula en pantalla.`,
    },
    {
      tono: conPrecioDudoso.length === 0 ? 'ok' : 'aviso',
      titulo: `${numero(String(nOk))} de ${plural(posiciones.length, 'posición', 'posiciones')} con precio al día.`,
      detalle: conPrecioDudoso.length === 0 ? 'Todos los precios están dentro de la política.' : `${plural(conPrecioDudoso.length, 'posición', 'posiciones')} con precio que no es del día; la lista está en las señales.`,
    },
  ]
  for (const l of puente) {
    if (l.monto === null && l.motivo) calidad.push({ tono: 'neutro', titulo: `${l.etiqueta}: ${SIN_DATO}.`, detalle: l.motivo })
  }
  const fxCorte = DATOS.tiposDeCambio.filter((t) => t.fecha === snap.corte)
  if (fxCorte.length > 0) {
    calidad.push({
      tono: 'neutro',
      titulo: 'Tipos de cambio del corte.',
      detalle: fxCorte.map((t) => `${t.par} ${numero(t.valor, 2)} (${t.fuente.toLowerCase()})`).join(' · ') + ` al ${fecha(snap.corte)}.`,
    })
  }

  return {
    moneda,
    esCartera: car !== undefined,
    titulo,
    meta,
    rotulo,
    kpis,
    kpis2,
    evo,
    puente: { sub: `Puente del patrimonio · ${ven.rotulo.toLowerCase()} · ${etiquetaMoneda(moneda)}`, lineas, cuadra: w ? (w.cuadra ? 'El puente cuadra con el patrimonio final.' : 'El puente no cuadra con el patrimonio final.') : SIN_DATO },
    mensual,
    periodos,
    mapa,
    composicion,
    exposicion,
    mayoresPorPeso,
    movedores,
    flujos,
    alternativos,
    costos,
    gastosPeriodo,
    posiciones: { fila: top10, total: plural(posiciones.length, 'posición', 'posiciones'), carteraFilas: posiciones.length },
    senales,
    calidad,
    metodo: snap.metodo,
  }
}
