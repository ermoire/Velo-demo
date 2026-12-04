// Vista de la Cartola 360 del cliente (cliente/Cartola) armada solo con lecturas del conjunto de ejemplo de Quillay.
// Regla de la pantalla: no calcula. Busca, filtra, ordena y da formato. Referencia, riesgo, política, costos, renta fija
// y flujos esperados vienen de src/datos/referencias (los mismos de Carteras y de la Cartola 360 del equipo).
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
import type { Alcance, CategoriaPrecio, ClaseRaiz, Posicion, PuenteLinea, ResumenMoneda } from '@/varenne/tipos'
import { SIN_DATO, conDato, rotuloCorte } from './vistas'
import {
  CONCEPTOS_COSTO,
  fondoPrivado,
  nombreReferencia,
  pctMesCartera,
  politicaDe,
  puenteCompleto,
  rangoPolitica,
  refAlcance,
  referenciaAlcance,
  twrAlcance,
  twrMesesAlcance,
  type AlcanceRef,
  type RentaFija,
} from './referencias'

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
  /** Año calendario de la referencia del perfil. */
  bench: string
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
  mensual: { sub: string; barras: { fecha: string; pct: string; ref: string | null }[] } | null
  periodos: { etiqueta: string; pct: string; ref: string; exceso: string }[] | null
  subPeriodos: string
  mapa: FilaCelda[] | null
  composicion: { titulo: string; sub: string; filas: (Parte & { objetivo: string; rango: string; indice: number })[] }
  exposicion: { moneda: Parte[]; region: Parte[]; custodio: Parte[]; cartera: Parte[] | null }
  capitalAportado: string
  atribucion: { titulo: string; sub: string; filas: { clase: ClaseRaiz; puntos: string }[] }
  caida: { titulo: string; sub: string; puntos: AlcanceRef['riesgo']['caidas'] } | null
  liquidez: { titulo: string; plazos: AlcanceRef['liquidez']['plazos'] } | null
  limiteEmisor: string
  esperados: { titulo: string; sub: string; meses: AlcanceRef['flujosEsperados']['meses'] } | null
  rentaFija: { titulo: string; sub: string; rf: RentaFija } | null
  costosRef: { titulo: string; lineas: { concepto: string; como: string; monto: string; pct: string }[]; total: string; pct: string } | null
  ter: string
  mayoresPorPeso: { etiqueta: string; peso: string }[]
  movedores: { etiqueta: string; pct: string }[]
  flujos: { mes: string; cartera: string; aportes: string; retiros: string; ingresos: string; gastos: string; caja: string }[]
  alternativos: { nombre: string; sub: string; compromiso: string; llamado: string; distribuido: string; nav: string; tvpi: string; tir: string }[]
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
    variacion: p.variacionPrecioPct === null ? '—' : porcentaje(p.variacionPrecioPct, 2, true),
    variacionPct: p.variacionPrecioPct,
    noRealizadoPct: conDato(p.noRealizadoPct, (x) => porcentaje(x, 2, true)),
    estado: ETIQUETA_CATEGORIA[p.categoriaPrecio],
    estadoOk: p.categoriaPrecio === 'OK',
  }
}

/** Contribución de cada clase a la TWR de la ventana; la suma es la TWR. */
export function atribucionDe(extra: AlcanceRef | undefined, ventana: string, rotulo: string, twr: string | null): VistaCartola['atribucion'] {
  const filas = Object.entries(extra?.atribucion[ventana] ?? {}).map(([clase, puntos]) => ({ clase: clase as ClaseRaiz, puntos: puntos ?? '0' }))
  const orden = [...filas].sort((x, y) => compararDecimal(y.puntos.replace('-', ''), x.puntos.replace('-', '')))
  const mayor = orden[0]
  return {
    titulo: mayor ? `${ETIQUETA_CLASE[mayor.clase]} explica ${numero(mayor.puntos, 2, true)} puntos del resultado.` : 'Atribución por clase de activo.',
    sub: `Contribución a la rentabilidad por clase · ${rotulo.toLowerCase()} · suma ${twr === null ? SIN_DATO : numero(twr, 2, true)} puntos`,
    filas,
  }
}

/** Gastos del puente por concepto, más la administración implícita de los fondos, y el costo total sobre el patrimonio medio. */
export function costosDe(extra: AlcanceRef | undefined, ventana: string, moneda: string): VistaCartola['costosRef'] {
  const c = extra?.costos[ventana]
  if (!c) return null
  return {
    titulo: `El costo total es ${porcentaje(c.pct, 2)} del patrimonio en el período.`,
    lineas: CONCEPTOS_COSTO.map((k, i) => ({ concepto: k.concepto, como: k.como, monto: cifra(c.montos[i] ?? '0', moneda), pct: porcentaje(c.pcts[i] ?? '0', 2) })),
    total: cifra(c.total, moneda),
    pct: porcentaje(c.pct, 2),
  }
}

/** Cumplimiento de la política: clases dentro del rango (una cartera) o carteras dentro del rango (varias). */
export function cumplimiento(a: Alcance, moneda: string): { v: string; s: string } {
  if (a.tipo === 'cartera') {
    const fuera = Number(refAlcance(a.clave, moneda)?.fueraDeRango ?? '0')
    return { v: `${7 - fuera} de 7`, s: fuera === 0 ? 'clases dentro del rango del perfil' : `clases en rango · ${plural(fuera, 'clase fuera', 'clases fuera')}` }
  }
  const ids = a.monedas.find((m) => m.moneda === moneda)?.carterasIds ?? []
  const dentro = ids.filter((id) => refAlcance(`cartera:${id}`, moneda)?.fueraDeRango === '0').length
  return { v: `${dentro} de ${ids.length}`, s: 'carteras con todas sus clases en rango' }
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
  const puente = puenteCompleto(w?.puente ?? [], a.clave, moneda, ven.id)
  const rent = car ? rentabilidad(car.id, ven.id) : undefined
  const twr = twrAlcance(a.clave, moneda, ven.id)
  const ref = referenciaAlcance(a.clave, moneda, ven.id)
  const extra = refAlcance(a.clave, moneda)
  const perfil = car ? perfilDe(car.perfilId) : undefined
  const snap = DATOS.snapshot
  const posiciones = posicionesDe(r)
  const rotulo = rotuloCorte()

  const titulo =
    twr !== null ? `${car?.nombre ?? a.nombre} rindió ${porcentaje(twr, 2, true)} en ${ven.rotulo.toLowerCase()}.` : `${car?.nombre ?? a.nombre} tiene un patrimonio de ${cifra(r.patrimonio, moneda)}.`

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
    twr !== null
      ? { l: `Rentabilidad ${ven.rotulo.toLowerCase()} (TWR)`, ...partirPct(porcentaje(twr, 2, true)), s: `${(rent?.estado ?? 'Preliminar').toLowerCase()} · neta de gastos` }
      : sinDato(`Rentabilidad ${ven.rotulo.toLowerCase()} (TWR)`, 'sin cierre suficiente'),
    ref ? { l: 'Frente a la referencia', v: numero(ref.exceso, 2, true), u: 'pts', s: `${ref.nombre} ${porcentaje(ref.pct, 2, true)}` } : sinDato('Frente a la referencia', 'sin cierre suficiente'),
    extra?.tirDinero[ven.id] !== undefined
      ? { l: 'Rentabilidad del dinero (TIR)', ...partirPct(porcentaje(extra.tirDinero[ven.id]!, 2, true)), s: 'pondera los aportes y retiros · sin anualizar' }
      : sinDato('Rentabilidad del dinero (TIR)', 'sin cierre suficiente'),
    kpiMM(`Resultado, ${ven.rotulo.toLowerCase()}`, w?.resultado ?? null, moneda, resumenPuente, true),
    kpiMM(
      'Aportes netos',
      w?.flujosNetos ?? null,
      moneda,
      `aportes ${montoPuente(lineaPuente(puente, 'aportes'), moneda, false)} · retiros ${montoPuente(lineaPuente(puente, 'retiros'), moneda)}`,
      true,
    ),
  ]

  const nada = 'sin cierre suficiente'
  const pctK = (l: string, v: string | undefined, s: string, dp = 2): Kpi => (v === undefined ? sinDato(l, nada) : { l, ...partirPct(porcentaje(v, dp)), s })
  const rg = extra?.riesgo
  const enRango = cumplimiento(a, moneda)
  const kpis2: Kpi[] = [
    pctK('Volatilidad anualizada', rg?.volatilidad, '12 meses, mensual'),
    pctK('Máxima caída', rg?.maximaCaida, rg ? `desde el máximo previo · ${plural(Number(rg.mesesCaida), 'mes', 'meses')}` : ''),
    rg ? { l: 'Sharpe', v: numero(rg.sharpe, 2), u: '', s: `12 meses · tasa libre ${porcentaje(rg.tasaLibre, 2)}` } : sinDato('Sharpe', nada),
    rg ? { l: 'Beta frente a la referencia', v: numero(rg.beta, 2), u: '', s: '12 meses, mensual' } : sinDato('Beta frente a la referencia', nada),
    pctK('Liquidez a 7 días', extra?.liquidez.sieteDias, 'del patrimonio puede ser caja en una semana', 1),
    extra ? kpiMM('Rentas próximas 12 meses', extra.flujosEsperados.rentas, moneda, 'cupones, intereses y dividendos esperados') : sinDato('Rentas próximas 12 meses', nada),
    pctK('Costo total (TER)', extra?.ter ?? undefined, '12 meses, sobre el patrimonio medio'),
    { l: 'Cumplimiento de política', v: enRango.v, u: '', s: enRango.s },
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

  // TWR mensual del alcance (las familias y la firma encadenan la de sus carteras) y su referencia.
  const serie = car ? DATOS.series.find((s) => s.carteraId === car.id) : undefined
  const refMeses = extra?.referenciaMeses ?? {}
  const meses = twrMesesAlcance(a.clave, moneda)
  const nombreRef = nombreReferencia(a.clave, moneda)
  const mensual =
    meses.length > 0
      ? { sub: `TWR mensual neta de gastos · últimos ${meses.length} meses · la marca es ${nombreRef}`, barras: meses.map((m) => ({ fecha: m.mes, pct: m.pct, ref: refMeses[m.mes] ?? null })) }
      : null

  const periodos = DATOS.ventanas.map((v) => {
    const x = car ? rentabilidad(car.id, v.id) : undefined
    const rv = referenciaAlcance(a.clave, moneda, v.id)
    return {
      etiqueta: x?.rotulo ?? v.rotulo,
      pct: conDato(twrAlcance(a.clave, moneda, v.id), (t) => porcentaje(t, 2, true)),
      ref: conDato(rv?.pct, (t) => porcentaje(t, 2, true)),
      exceso: conDato(rv?.exceso, (t) => numero(t, 2, true)),
    }
  })

  const anios = ['2024', '2025', '2026']
  const mapa: FilaCelda[] | null = serie
    ? anios.map((anio) => ({
        anio,
        celdas: Array.from({ length: 12 }, (_, i) => {
          const mm = String(i + 1).padStart(2, '0')
          const m = serie.meses.find((x) => x.fecha.startsWith(`${anio}-${mm}`))
          return { mes: mm, pct: m ? pctMesCartera(car!.id, m.fecha) : null }
        }),
        anual: conDato(extra?.anual?.[anio]?.twr, (t) => porcentaje(t, 1, true)),
        bench: conDato(extra?.anual?.[anio]?.referencia, (t) => porcentaje(t, 1, true)),
      }))
    : null

  const composicion = {
    titulo: perfil ? `Peso actual frente al objetivo del perfil ${perfil.nombre.toLowerCase()}.` : 'Peso actual por clase de activo.',
    sub: perfil
      ? `Peso al corte, peso objetivo y rango del perfil · política ${politicaDe(perfil.id)?.version ?? ''}`
      : 'El objetivo y el rango son de cada cartera: elige una cartera para compararlos',
    filas: r.asignacion.clase.map((l, i) => {
      const rgo = perfil ? rangoPolitica(perfil.id, l.clave as ClaseRaiz) : undefined
      const est = extra?.desvios?.[l.clave as ClaseRaiz]?.estado
      return {
        clave: l.clave,
        etiqueta: l.etiqueta,
        peso: l.peso,
        objetivo: perfil ? conDato(perfil.objetivo[l.clave as keyof typeof perfil.objetivo], (x) => porcentaje(x, 0)) : SIN_DATO,
        rango: rgo ? `rango ${rgo.min}–${rgo.max} %${est === 'sobre' ? ' · sobre el máximo' : est === 'bajo' ? ' · bajo el mínimo' : ''}` : 'según el perfil de cada cartera',
        indice: i,
      }
    }),
  }

  const exposicion = {
    moneda: r.asignacion.moneda.map((l) => ({ clave: l.clave, etiqueta: l.etiqueta, peso: l.peso })),
    region: (extra?.region ?? []).map((l) => ({ clave: l.etiqueta, etiqueta: l.etiqueta, peso: l.peso })),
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
        tvpi: conDato(fondoPrivado(ins!.id)?.tvpi, (x) => `${numero(x, 2)}×`),
        tir: conDato(fondoPrivado(ins!.id)?.tir, (x) => porcentaje(x, 1, true)),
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
    subPeriodos: `TWR neta de gastos · referencia: ${nombreRef} · exceso en puntos`,
    mapa,
    capitalAportado: extra ? cifra(extra.capitalAportado, moneda) : SIN_DATO,
    atribucion: atribucionDe(extra, ven.id, ven.rotulo, twr),
    caida: rg
      ? {
          titulo: `La mayor caída fue de ${porcentaje(rg.maximaCaida.replace('-', ''), 2)} y duró ${plural(Number(rg.mesesCaida), 'mes', 'meses')}.`,
          sub: 'Caída desde el máximo previo · últimos doce cierres',
          puntos: rg.caidas,
        }
      : null,
    liquidez: extra ? { titulo: `El ${porcentaje(extra.liquidez.sieteDias, 1)} puede ser caja en una semana.`, plazos: extra.liquidez.plazos } : null,
    limiteEmisor: car ? `${politicaDe(car.perfilId)?.limiteEmisor ?? ''} % por emisor (la Tesorería no tiene límite)` : 'según el perfil de cada cartera, de 10 % a 20 %',
    esperados: extra
      ? {
          titulo: `Se esperan ${cifra(extra.flujosEsperados.total, moneda)} de caja en los próximos doce meses.`,
          sub: `Cupones, dividendos y vencimientos proyectados · ${moneda === 'CLP' ? 'MM CLP' : etiquetaMoneda(moneda)} · proyectado no es caja disponible`,
          meses: extra.flujosEsperados.meses,
        }
      : null,
    rentaFija: extra?.rentaFija
      ? {
          titulo: `La renta fija rinde ${porcentaje(extra.rentaFija.tir, 2)} con duración ${numero(extra.rentaFija.duracion, 1)}.`,
          sub: `Renta fija · ${cifra(extra.rentaFija.valor, moneda)} · ${porcentaje(extra.rentaFija.peso, 1)} del patrimonio`,
          rf: extra.rentaFija,
        }
      : null,
    costosRef: costosDe(extra, ven.id, moneda),
    ter: extra?.ter ? porcentaje(extra.ter, 2) : SIN_DATO,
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
