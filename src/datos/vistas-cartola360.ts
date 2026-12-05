// Vista «Cartola 360» del lado BPO. Solo busca, ordena y da formato lo que ya trae src/datos/quillay.json y, para la
// rentabilidad frente a la referencia, la política, el riesgo, los costos, la renta fija y los flujos esperados,
// src/datos/referencias: ninguna cifra se suma, pondera ni convierte aquí.
import { DATOS, SIN_DATO, alcance, conDato, rotuloCorte } from '@/datos/vistas'
import {
  ETIQUETA_CLASE,
  alcancePorClave,
  compararDecimal,
  custodio,
  instrumento,
  nombrePersona,
  perfilDe,
  posicionesDe,
  rentabilidad,
} from '@/varenne/lectura'
import {
  etiquetaMoneda,
  fecha,
  fechaHora,
  fechaCorta,
  mesCorto,
  millones,
  monto,
  numero,
  porcentaje,
  signo,
} from '@/varenne/formato'
import { CLASES_RAIZ } from '@/varenne/tipos'
import {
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
} from '@/datos/referencias'
import { atribucionDe, cifra, costosDe, cumplimiento, type VistaCartola } from '@/datos/vistas-cartola-cliente'
import type { Alcance, CategoriaPrecio, ClaseRaiz, Posicion, ResumenMoneda } from '@/varenne/tipos'

export interface OpcionAlcance {
  grupo: string
  items: { clave: string; nombre: string }[]
}

/** Opciones del selector de alcance: la firma, las familias y las carteras (tal como las trae el modelo). */
export function opcionesAlcance(): OpcionAlcance[] {
  const claves = Object.keys(DATOS.alcances)
  const de = (tipo: Alcance['tipo']) =>
    claves
      .map((c) => DATOS.alcances[c])
      .filter((a): a is Alcance => a !== undefined && a.tipo === tipo)
      .map((a) => ({ clave: a.clave, nombre: a.nombre }))
  return [
    { grupo: 'Firma', items: de('organizacion') },
    { grupo: 'Familias', items: de('familia') },
    { grupo: 'Carteras', items: de('cartera') },
  ]
}

export const opcionesVentana = () => DATOS.ventanas.map((v) => ({ id: v.id, rotulo: v.rotulo }))

/** «5.796,5» y «MM CLP» por separado (para la cifra grande y su unidad). */
export function cifraMM(valor: string | null | undefined, moneda: string): { n: string; u: string } {
  if (valor === null || valor === undefined) return { n: SIN_DATO, u: '' }
  const t = millones(valor, moneda)
  const i = t.indexOf(' MM ')
  return { n: t.slice(0, i), u: t.slice(i + 1) }
}

/** Millones con signo explícito para variaciones («+12,4 MM CLP»); el negativo ya trae «−». */
export function mmConSigno(valor: string | null | undefined, moneda: string): string {
  if (valor === null || valor === undefined) return SIN_DATO
  const t = millones(valor, moneda)
  return signo(valor) > 0 ? `+${t}` : t
}

const ETIQUETA_CATEGORIA: Record<CategoriaPrecio, string> = {
  OK: 'Precio al día',
  SIN_PRECIO: 'Sin precio',
  INCOHERENTE: 'Precio incoherente',
  DESFASADO: 'Precio desfasado',
  ARRASTRADO: 'Precio arrastrado',
  SIN_TESTIGO: 'Sin testigo',
}

export interface Kpi {
  l: string
  n: string
  u?: string
  s: string
}

export interface FilaPeriodo {
  etiqueta: string
  cartera: string
  referencia: string
  exceso: string
}

export interface CeldaCalor {
  texto: string
  /** 'p' positivo (tinta), 'n' negativo (rojo de estado), 'e' vacío. */
  tipo: 'p' | 'n' | 'e'
  /** Magnitud en % del color (solo presentación). */
  intensidad: number
}

export interface FilaClase {
  clave: ClaseRaiz
  etiqueta: string
  peso: string | null
  objetivo: string | null
  /** «rango 25–55 %», o «» si el alcance no tiene un perfil único. */
  rango: string
  /** Posición (0–100) para dibujar la marca, a una escala de 0 a 70 %. */
  posPeso: number
  posObjetivo: number
  /** Rango de la política (min y max en %) y su posición en la misma escala; null si el alcance no tiene perfil único. */
  min: string | null
  max: string | null
  posMin: number
  posMax: number
  /** Dónde queda el peso frente al rango («dentro», «sobre», «bajo»); null sin perfil único. */
  estado: 'dentro' | 'sobre' | 'bajo' | null
}

export interface TramoApilado {
  etiqueta: string
  peso: string
}

export interface FilaPosicion {
  id: string
  nombre: string
  sub: string
  clase: string
  valor: string
  peso: string
  variacion: string
  noRealizado: string
  estado: string
  estadoOk: boolean
}

export interface FilaAlternativo {
  nombre: string
  sub: string
  comprometido: string
  llamado: string
  distribuido: string
  nav: string
  valor: string
  tvpi: string
  tir: string
}

export interface Senal {
  pill: string
  titulo: string
  detalle: string
  href: string
  verbo: string
}

export interface Calidad {
  tono: 'ok' | 'warn' | 'info'
  titulo: string
  detalle: string
}

export interface ModeloCartola360 {
  alcance: Alcance
  r: ResumenMoneda
  moneda: string
  ventanaId: string
  ventanaRotulo: string
  esCartera: boolean
  titulo: string
  /** Título con la comparación frente a la referencia (cuando hay cierre suficiente). */
  tituloRef: string
  meta: string
  kpis: Kpi[]
  kpis2: Kpi[]
  evolucion: { titulo: string; sub: string; puntos: { etiqueta: string; valor: string }[] }
  puente: { sub: string; lineas: { etiqueta: string; monto: string | null; motivo: string | null; total: boolean }[] }
  meses: { titulo: string; sub: string; barras: { etiqueta: string; pct: string | null; ref: string | null }[] } | null
  periodos: { titulo: string; sub: string; col1: string; filas: FilaPeriodo[] }
  calor: { anios: { anio: string; celdas: CeldaCalor[]; total: string }[] } | null
  composicion: { titulo: string; sub: string; filas: FilaClase[]; perfil: string | null }
  exposicion: { moneda: TramoApilado[]; region: TramoApilado[]; custodio: TramoApilado[]; cartera: TramoApilado[] }
  movedores: { titulo: string; sub: string; filas: { nombre: string; pct: string; positivo: boolean }[] }
  concentracion: { titulo: string; sub: string; filas: { nombre: string; peso: string }[]; cinco: string; diez: string }
  alternativos: FilaAlternativo[]
  alternativosSub: string
  costos: { gastos: string; ingresos: string }
  costosRef: VistaCartola['costosRef']
  ter: string
  capitalAportado: string
  benchmark: { nombre: string; s: string }
  atribucion: VistaCartola['atribucion']
  caida: { titulo: string; sub: string; puntos: AlcanceRef['riesgo']['caidas'] } | null
  liquidez: { titulo: string; plazos: AlcanceRef['liquidez']['plazos'] } | null
  esperados: { titulo: string; sub: string; meses: AlcanceRef['flujosEsperados']['meses'] } | null
  rentaFija: { titulo: string; sub: string; rf: RentaFija } | null
  posiciones: { total: number; filas: FilaPosicion[]; pesoDiez: string | null }
  senales: Senal[]
  calidad: Calidad[]
  metodo: string
  referencia: string
}

const claveColor = (i: number) => `var(--p-d-${Math.min(i + 1, 6)})`
export { claveColor }

const ventanaDe = (r: ResumenMoneda, v: string) => r.ventanas[v]

/** Resumen por moneda elegido (cae al primero si el alcance no tiene esa moneda). */
export function resumenDe(a: Alcance, moneda: string): ResumenMoneda | undefined {
  return a.monedas.find((m) => m.moneda === moneda) ?? a.monedas[0]
}

const hastaDe = (a: Alcance, r: ResumenMoneda, v: string): string | null => {
  const id = r.carterasIds[0]
  const rent = id === undefined ? undefined : rentabilidad(id, v)
  return rent?.hasta ?? (a.tipo === 'cartera' ? null : null)
}

const pesoClase = (r: ResumenMoneda, c: ClaseRaiz): string | null => r.asignacion.clase.find((l) => l.clave === c)?.peso ?? null

function itemsDelAlcance(a: Alcance) {
  return DATOS.cola.filter((i) => {
    if (i.ownerSide !== 'bpo' || i.estado === 'resuelto') return false
    if (a.tipo === 'organizacion') return true
    if (a.tipo === 'familia') return i.familiaId === a.id
    return i.carteraId === a.id
  })
}

const HREF_TIPO: Record<string, [string, string]> = {
  reconciliation_break: ['/bpo/conciliacion', 'Ver conciliación'],
  quality_control_failed: ['/bpo/qa', 'Ver QA'],
  mapping_required: ['/bpo/equivalencias', 'Ver equivalencias'],
  mapping_ambiguous: ['/bpo/equivalencias', 'Ver equivalencias'],
  price_stale_over_policy: ['/bpo/precios', 'Ver precios'],
  file_missing: ['/bpo/flujo', 'Ver flujo de ingesta'],
  valuation_blocked: ['/bpo/precios', 'Ver precios'],
}

/** «rango 25–55 %» del perfil, con la marca si la clase está fuera; sin perfil único, el rango es de cada cartera. */
function rangoTexto(perfilId: string | undefined, c: ClaseRaiz, extra: AlcanceRef | undefined): string {
  const rgo = perfilId ? rangoPolitica(perfilId, c) : undefined
  if (!rgo) return 'rango de cada cartera'
  const est = extra?.desvios?.[c]?.estado
  return `rango ${rgo.min}–${rgo.max} %${est === 'sobre' ? ' · sobre el máximo' : est === 'bajo' ? ' · bajo el mínimo' : ''}`
}

export function modeloCartola360(claveAlcance: string, ventanaId: string, moneda: string): ModeloCartola360 | null {
  const a = alcance(claveAlcance)
  if (!a) return null
  const r = resumenDe(a, moneda)
  if (!r) return null
  const mon = r.moneda
  const ven = DATOS.ventanas.find((x) => x.id === ventanaId) ?? DATOS.ventanas[0]
  const vId = ven?.id ?? ventanaId
  const vRot = ven?.rotulo ?? vId
  const w = ventanaDe(r, vId)
  const esCartera = a.tipo === 'cartera'
  const idCartera = esCartera ? a.id : null
  const rent = idCartera ? rentabilidad(idCartera, vId) : undefined
  const cartera = idCartera ? DATOS.carteras.find((c) => c.id === idCartera) : undefined
  const perfil = cartera ? perfilDe(cartera.perfilId) : undefined
  const ref = perfil ? DATOS.referencias.find((x) => x.id === perfil.referenciaId) : undefined
  const hasta = hastaDe(a, r, vId)
  const puenteC = puenteCompleto(w?.puente ?? [], a.clave, mon, vId)
  const pu = (clave: string) => puenteC.find((p) => p.clave === clave)
  const twr = twrAlcance(a.clave, mon, vId)
  const refV = referenciaAlcance(a.clave, mon, vId)
  const extra = refAlcance(a.clave, mon)
  const rg = extra?.riesgo

  const titulo = twr !== null
    ? `${a.nombre} rindió ${porcentaje(twr, 2, true)} en ${vRot.toLowerCase()}.`
    : `${a.nombre}: patrimonio de ${millones(r.patrimonio, mon)} al corte.`
  const nCart = r.carteras
  const meta = [
    a.nombre,
    `${numero(String(nCart))} ${nCart === 1 ? 'cartera' : 'carteras'}`,
    perfil ? `perfil ${perfil.nombre.toLowerCase()}` : null,
    vRot,
    etiquetaMoneda(mon),
    `corrida ${DATOS.snapshot.runId}`,
    rotuloCorte(),
  ]
    .filter((x): x is string => x !== null)
    .join(' · ')

  const inicial = pu('inicial')?.monto ?? null
  const final = pu('final')?.monto ?? null
  const ap = pu('aportes')?.monto ?? null
  const re = pu('retiros')?.monto ?? null
  const ing = pu('ingresos')?.monto ?? null
  const gas = pu('gastos')?.monto ?? null
  const val = pu('valorizacion')?.monto ?? null

  const patr = cifraMM(final, mon)
  const res = cifraMM(w?.resultado ?? null, mon)
  const flu = cifraMM(w?.flujosNetos ?? null, mon)
  const kpis: Kpi[] = [
    {
      l: hasta ? `Patrimonio al ${fechaCorta(hasta)}` : 'Patrimonio al cierre',
      n: patr.n,
      u: patr.u,
      s: inicial === null ? SIN_DATO : `inicial ${millones(inicial, mon)}`,
    },
    {
      l: `Rentabilidad (TWR) · ${vRot.toLowerCase()}`,
      n: conDato(twr, (x) => numero(x, 2, true)),
      u: twr !== null ? '%' : '',
      s: esCartera ? `${rent?.estado ?? 'Preliminar'} · pondera por tiempo` : 'encadena sus carteras, ponderadas por patrimonio',
    },
    {
      l: 'Frente a la referencia',
      n: conDato(refV?.exceso, (x) => numero(x, 2, true)),
      u: refV ? 'pts' : '',
      s: refV ? `${refV.nombre} ${porcentaje(refV.pct, 2, true)}` : 'sin cierre suficiente',
    },
    {
      l: 'Rentabilidad del dinero (TIR)',
      n: conDato(extra?.tirDinero[vId], (x) => numero(x, 2, true)),
      u: extra?.tirDinero[vId] !== undefined ? '%' : '',
      s: 'pondera aportes y retiros · sin anualizar',
    },
    {
      l: 'Resultado del período',
      n: res.n,
      u: res.u,
      s: `valorización ${mmConSigno(val, mon)} · rentas ${mmConSigno(ing, mon)} · gastos ${mmConSigno(gas, mon)}`,
    },
    {
      l: 'Aportes netos',
      n: flu.n,
      u: flu.u,
      s: `aportes ${mmConSigno(ap, mon)} · retiros ${mmConSigno(re, mon)}`,
    },
  ]
  const kpis2: Kpi[] = [
    { l: 'Volatilidad anualizada', n: conDato(rg?.volatilidad, (x) => porcentaje(x, 2)), s: '12 meses, mensual' },
    { l: 'Máxima caída', n: conDato(rg?.maximaCaida, (x) => porcentaje(x, 2)), s: rg ? `desde el máximo previo · ${numero(rg.mesesCaida)} ${rg.mesesCaida === '1' ? 'mes' : 'meses'}` : '' },
    { l: 'Sharpe', n: conDato(rg?.sharpe, (x) => numero(x, 2)), s: rg ? `12 meses · tasa libre ${porcentaje(rg.tasaLibre, 2)}` : '' },
    { l: 'Beta frente a la referencia', n: conDato(rg?.beta, (x) => numero(x, 2)), s: '12 meses, mensual' },
    { l: 'Liquidez a 7 días', n: conDato(extra?.liquidez.sieteDias, (x) => porcentaje(x, 1)), s: 'del patrimonio, en una semana' },
    {
      l: 'Rentas próximas 12 meses',
      n: extra ? millones(extra.flujosEsperados.rentas, mon) : millones(r.dividendosPeriodo, mon),
      s: extra ? 'cupones y dividendos proyectados' : `dividendos del período · ${numero(String(r.posiciones))} posiciones`,
    },
    { l: 'Costo total (TER)', n: conDato(extra?.ter, (x) => porcentaje(x, 2)), s: '12 meses, sobre el patrimonio medio' },
    { l: 'Cumplimiento de política', n: cumplimiento(a, mon).v, s: cumplimiento(a, mon).s },
  ]

  const puntos = r.serie.map((p) => ({ etiqueta: mesCorto(p.fecha), valor: p.valor }))
  const primero = r.serie[0]
  const ultimo = r.serie[r.serie.length - 1]
  const evolucion = {
    titulo:
      primero && ultimo
        ? `El patrimonio pasó de ${millones(primero.valor, mon)} a ${millones(ultimo.valor, mon)}.`
        : 'Evolución del patrimonio',
    sub: `Patrimonio al cierre de cada mes · últimos ${numero(String(r.serie.length))} cierres · ${etiquetaMoneda(mon)}`,
    puntos,
  }

  const puente = {
    sub: `Puente del patrimonio · ${vRot} · ${etiquetaMoneda(mon)} · ${rotuloCorte()}`,
    lineas: puenteC.map((p) => ({
      etiqueta: p.etiqueta,
      monto: p.monto,
      motivo: p.motivo,
      total: p.clave === 'inicial' || p.clave === 'final',
    })),
  }

  const serieCartera = idCartera ? DATOS.series.find((s) => s.carteraId === idCartera) : undefined
  const tm = twrMesesAlcance(a.clave, mon)
  const nombreRef = nombreReferencia(a.clave, mon)
  const meses =
    tm.length > 0
      ? {
          titulo: 'Rentabilidad mes a mes.',
          sub: `TWR mensual${esCartera ? ' de la cartera' : ''}, últimos ${numero(String(tm.length))} cierres · la marca es ${nombreRef}`,
          barras: tm.map((m) => ({ etiqueta: mesCorto(`${m.mes}-01`).slice(0, 3), pct: m.pct, ref: extra?.referenciaMeses[m.mes] ?? null })),
        }
      : null

  // Tabla de períodos: una cartera → sus ventanas; una familia o la firma → sus carteras en la ventana elegida.
  const periodos = esCartera
    ? {
        titulo: 'Rentabilidad por período.',
        sub: `TWR de la cartera · referencia: ${nombreRef}`,
        col1: 'Período',
        filas: DATOS.ventanas.map((v) => {
          const x = rentabilidad(a.id ?? '', v.id)
          const rv = referenciaAlcance(a.clave, mon, v.id)
          return {
            etiqueta: x?.rotulo ?? v.rotulo,
            cartera: porcentaje(twrAlcance(a.clave, mon, v.id), 2, true),
            referencia: conDato(rv?.pct, (t) => porcentaje(t, 2, true)),
            exceso: conDato(rv?.exceso, (t) => numero(t, 2, true)),
          }
        }),
      }
    : {
        titulo: 'Rentabilidad por cartera.',
        sub: `TWR de cada cartera · ${vRot} · referencia del perfil de cada una`,
        col1: 'Cartera',
        filas: r.carterasIds.map((id) => {
          const c = DATOS.carteras.find((x) => x.id === id)
          const rv = referenciaAlcance(`cartera:${id}`, mon, vId)
          return {
            etiqueta: c?.nombre ?? id,
            cartera: porcentaje(twrAlcance(`cartera:${id}`, mon, vId), 2, true),
            referencia: conDato(rv?.pct, (t) => porcentaje(t, 2, true)),
            exceso: conDato(rv?.exceso, (t) => numero(t, 2, true)),
          }
        }),
      }

  // Mapa de calor: solo con una cartera (la rentabilidad mensual se persiste por cartera).
  let calor: ModeloCartola360['calor'] = null
  if (serieCartera) {
    const porAnio = new Map<string, Map<number, string | null>>()
    for (const m of serieCartera.meses) {
      const anio = m.fecha.slice(0, 4)
      const mes = Number(m.fecha.slice(5, 7)) - 1
      const pct = pctMesCartera(serieCartera.carteraId, m.fecha)
      if (pct === null) continue
      const fila = porAnio.get(anio) ?? new Map<number, string | null>()
      fila.set(mes, pct)
      porAnio.set(anio, fila)
    }
    calor = {
      anios: [...porAnio.keys()]
        .sort()
        .reverse()
        .map((anio) => {
          const fila = porAnio.get(anio)
          const celdas: CeldaCalor[] = Array.from({ length: 12 }, (_, i) => {
            const pct = fila?.get(i) ?? null
            if (pct === null) return { texto: '', tipo: 'e' as const, intensidad: 0 }
            const s = signo(pct)
            // Intensidad solo de presentación (color), no es una cifra.
            const mag = Math.min(Math.abs(Number(pct)) * 14, 46)
            return { texto: numero(pct, 1, true), tipo: s < 0 ? ('n' as const) : ('p' as const), intensidad: mag }
          })
          return { anio, celdas, total: porcentaje(extra?.anual?.[anio]?.twr ?? null, 1, true) }
        }),
    }
  }

  const objetivo = perfil?.objetivo
  const escala = 70
  const pos = (p: string | null) => (p === null ? 0 : Math.min((Number(p) / escala) * 100, 100))
  const filas: FilaClase[] = CLASES_RAIZ.map((c) => ({
    clave: c,
    etiqueta: ETIQUETA_CLASE[c],
    peso: pesoClase(r, c),
    objetivo: objetivo ? (objetivo[c] ?? null) : null,
    rango: rangoTexto(perfil?.id, c, extra),
    posPeso: pos(pesoClase(r, c)),
    posObjetivo: pos(objetivo ? (objetivo[c] ?? null) : null),
    min: perfil ? (rangoPolitica(perfil.id, c)?.min ?? null) : null,
    max: perfil ? (rangoPolitica(perfil.id, c)?.max ?? null) : null,
    posMin: pos(perfil ? (rangoPolitica(perfil.id, c)?.min ?? null) : null),
    posMax: pos(perfil ? (rangoPolitica(perfil.id, c)?.max ?? null) : null),
    estado: perfil ? (extra?.desvios?.[c]?.estado ?? null) : null,
  }))
  const composicion = {
    titulo: perfil ? `Peso por clase frente al objetivo del perfil ${perfil.nombre.toLowerCase()}.` : 'Peso por clase de activo.',
    sub: perfil
      ? `Peso actual, objetivo y rango del perfil · política ${politicaDe(perfil.id)?.version ?? ''} · ${cumplimiento(a, mon).v} ${cumplimiento(a, mon).s} · ${rotuloCorte()}`
      : `Peso actual · objetivo y rango son del perfil de cada cartera · ${cumplimiento(a, mon).v} ${cumplimiento(a, mon).s} · ${rotuloCorte()}`,
    filas,
    perfil: perfil?.nombre ?? null,
  }

  const tramos = (lineas: ResumenMoneda['asignacion']['moneda']): TramoApilado[] =>
    lineas.map((l) => ({ etiqueta: l.etiqueta, peso: l.peso }))
  const exposicion = {
    moneda: tramos(r.asignacion.moneda),
    region: (extra?.region ?? []).map((l) => ({ etiqueta: l.etiqueta, peso: l.peso })),
    custodio: tramos(r.asignacion.custodio),
    cartera: r.componentes.map((c) => ({
      etiqueta: alcancePorClave(c.clave)?.nombre ?? c.clave,
      peso: c.peso,
    })),
  }

  const pos0 = posicionesDe(r)
  const nombreI = (p: Posicion) => instrumento(p.instrumentoId)?.nombre ?? 'Instrumento no encontrado'
  const conVar = pos0.filter((p) => p.variacionPrecioPct !== null)
  const ordVar = [...conVar].sort((x, y) => compararDecimal(y.variacionPrecioPct ?? '0', x.variacionPrecioPct ?? '0'))
  const top = ordVar.slice(0, 5)
  const bajo = ordVar.slice(-3).reverse().filter((p) => signo(p.variacionPrecioPct) < 0)
  const movedores = {
    titulo: 'Qué subió y qué bajó de precio.',
    sub: 'Variación de precio del mes por posición, % · no es contribución a la rentabilidad',
    filas: [...top, ...bajo].map((p) => ({
      nombre: nombreI(p),
      pct: p.variacionPrecioPct ?? SIN_DATO,
      positivo: signo(p.variacionPrecioPct) >= 0,
    })),
  }

  const porPeso = [...pos0].sort((x, y) => compararDecimal(r.pesoPosicion[y.id] ?? '0', r.pesoPosicion[x.id] ?? '0')).slice(0, 7)
  const mayor = r.concentracion.mayorInstrumento
  const concentracion = {
    titulo: mayor
      ? `El instrumento mayor pesa ${porcentaje(mayor.peso, 1)}.`
      : 'Peso por posición.',
    sub: `Peso por posición dentro del alcance · siete mayores · límite por emisor: ${cartera ? `${politicaDe(cartera.perfilId)?.limiteEmisor ?? ''} % (la Tesorería no tiene límite)` : 'según el perfil de cada cartera, de 10 % a 20 %'}`,
    filas: porPeso.map((p) => ({ nombre: nombreI(p), peso: r.pesoPosicion[p.id] ?? SIN_DATO })),
    cinco: conDato(extra?.concentracion.cinco, (x) => porcentaje(x, 1)),
    diez: conDato(extra?.concentracion.diez, (x) => porcentaje(x, 1)),
  }

  const alternativos: FilaAlternativo[] = pos0
    .filter((p) => instrumento(p.instrumentoId)?.fondo?.tipo === 'privado')
    .map((p) => {
      const ins = instrumento(p.instrumentoId)
      const f = ins?.fondo
      const mi = ins?.moneda ?? 'CLP'
      return {
        nombre: ins?.nombre ?? 'Instrumento no encontrado',
        sub: `${f?.administradora ?? ''} · cifras en ${etiquetaMoneda(mi)} · valor en la cartera en ${etiquetaMoneda(mon)}`,
        comprometido: conDato(f?.compromiso, (x) => monto(x, mi)),
        llamado: conDato(f?.llamado, (x) => monto(x, mi)),
        distribuido: conDato(f?.distribuido, (x) => monto(x, mi)),
        nav: conDato(f?.nav, (x) => monto(x, mi)),
        valor: monto(p.valor, mon),
        tvpi: conDato(fondoPrivado(p.instrumentoId)?.tvpi, (x) => `${numero(x, 2)}×`),
        tir: conDato(fondoPrivado(p.instrumentoId)?.tir, (x) => porcentaje(x, 1, true)),
      }
    })

  const costos = {
    gastos: gas === null ? SIN_DATO : mmConSigno(gas, mon),
    ingresos: ing === null ? SIN_DATO : mmConSigno(ing, mon),
  }

  const filasPos: FilaPosicion[] = pos0.slice(0, 10).map((p) => {
    const ins = instrumento(p.instrumentoId)
    const cus = custodio(p.custodioId)
    return {
      id: p.id,
      nombre: nombreI(p),
      sub: [ins?.nemotecnico ?? ins?.isin ?? null, etiquetaMoneda(p.monedaInstrumento), cus?.nombre ?? null]
        .filter((x): x is string => x !== null)
        .join(' · '),
      clase: ETIQUETA_CLASE[p.clase],
      valor: monto(p.valor, p.monedaBase),
      peso: porcentaje(r.pesoPosicion[p.id] ?? null, 1),
      variacion: p.variacionPrecioPct === null ? '—' : porcentaje(p.variacionPrecioPct, 2, true),
      noRealizado: conDato(p.noRealizado, (x) => monto(x, p.monedaBase)),
      estado: ETIQUETA_CATEGORIA[p.categoriaPrecio],
      estadoOk: p.categoriaPrecio === 'OK',
    }
  })

  const senales: Senal[] = itemsDelAlcance(a)
    .slice(0, 4)
    .map((i) => {
      const [href, verbo] = HREF_TIPO[i.tipo] ?? ['/bpo/main', 'Abrir mi día']
      return {
        pill: i.clase,
        titulo: i.titulo,
        detalle: i.propuesta ? `${i.detalle} varenne propone (certeza ${i.propuesta.certeza}): ${i.propuesta.texto}` : i.detalle,
        href,
        verbo,
      }
    })

  const noOk = pos0.filter((p) => p.categoriaPrecio !== 'OK')
  const fx = DATOS.tiposDeCambio.filter((t) => t.fecha === DATOS.firma.corte)
  const snap = DATOS.snapshot
  const calidad: Calidad[] = [
    {
      tono: snap.estado === 'approved' || snap.estado === 'published' ? 'ok' : 'warn',
      titulo: `Corrida ${snap.runId} · estado ${snap.estado}, generada el ${fechaHora(snap.generadoEn)}.`,
      detalle: `Preparada por ${nombrePersona(snap.preparadoPor)} y revisada por ${nombrePersona(snap.revisadoPor)}. Todas las cifras salen de esa corrida; nada se recalcula en pantalla.`,
    },
    noOk.length === 0
      ? { tono: 'ok', titulo: 'Todos los precios de este alcance están al día.', detalle: `Precios al corte ${fecha(DATOS.firma.corte)}.` }
      : {
          tono: 'warn',
          titulo: `${numero(String(noOk.length))} ${noOk.length === 1 ? 'posición con precio que no está al día' : 'posiciones con precio que no está al día'}.`,
          detalle: noOk
            .slice(0, 3)
            .map((p) => `${nombreI(p)} (${ETIQUETA_CATEGORIA[p.categoriaPrecio].toLowerCase()})`)
            .join('; '),
        },
    {
      tono: 'info',
      titulo: 'Tipo de cambio y UF al corte.',
      detalle:
        fx.length === 0
          ? SIN_DATO
          : fx.map((t) => `${t.par} ${numero(t.valor, 2)} al ${fecha(t.fecha)}`).join(' · '),
    },
    {
      tono: 'info',
      titulo: 'Pendiente de confirmar.',
      detalle: w?.puente.find((p) => p.clave === 'pendiente')?.motivo ?? millones(pu('pendiente')?.monto ?? '0', mon),
    },
  ]

  return {
    alcance: a,
    r,
    moneda: mon,
    ventanaId: vId,
    ventanaRotulo: vRot,
    esCartera,
    titulo,
    tituloRef:
      twr !== null && refV
        ? `${a.nombre} rindió ${porcentaje(twr, 2, true)} en ${vRot.toLowerCase()} y ${
            signo(refV.exceso) < 0 ? 'queda bajo' : signo(refV.exceso) > 0 ? 'supera a' : 'iguala a'
          } su referencia${signo(refV.exceso) === 0 ? '' : ` por ${numero(refV.exceso.replace('-', ''), 2)} ${refV.exceso.replace('-', '') === '1.00' ? 'punto' : 'puntos'}`}.`
        : titulo,
    meta,
    kpis,
    kpis2,
    evolucion,
    puente,
    meses,
    periodos,
    calor,
    composicion,
    exposicion,
    movedores,
    concentracion,
    alternativos,
    alternativosSub: 'Fondos privados del alcance · cada cifra en la moneda del fondo · TVPI y TIR del informe trimestral',
    costos,
    costosRef: costosDe(extra, vId, mon),
    ter: conDato(extra?.ter, (x) => porcentaje(x, 2)),
    capitalAportado: extra ? cifra(extra.capitalAportado, mon) : SIN_DATO,
    benchmark: { nombre: nombreRef, s: refV ? `${porcentaje(refV.pct, 2, true)} en ${vRot.toLowerCase()}` : '' },
    atribucion: atribucionDe(extra, vId, vRot, twr),
    caida: rg
      ? {
          titulo: `La mayor caída fue de ${porcentaje(rg.maximaCaida.replace('-', ''), 2)} y duró ${numero(rg.mesesCaida)} ${rg.mesesCaida === '1' ? 'mes' : 'meses'}.`,
          sub: 'Caída desde el máximo previo · últimos doce cierres',
          puntos: rg.caidas,
        }
      : null,
    liquidez: extra ? { titulo: `El ${porcentaje(extra.liquidez.sieteDias, 1)} puede ser caja en una semana.`, plazos: extra.liquidez.plazos } : null,
    esperados: extra
      ? {
          titulo: `Se esperan ${cifra(extra.flujosEsperados.total, mon)} de caja en los próximos doce meses.`,
          sub: `Cupones, dividendos y vencimientos proyectados · ${mon === 'CLP' ? 'MM CLP' : etiquetaMoneda(mon)} · proyectado no es caja disponible`,
          meses: extra.flujosEsperados.meses,
        }
      : null,
    rentaFija: extra?.rentaFija
      ? {
          titulo: `La renta fija rinde ${porcentaje(extra.rentaFija.tir, 2)} con duración ${numero(extra.rentaFija.duracion, 1)}.`,
          sub: `Renta fija · ${cifra(extra.rentaFija.valor, mon)} · ${porcentaje(extra.rentaFija.peso, 1)} del patrimonio`,
          rf: extra.rentaFija,
        }
      : null,
    posiciones: {
      total: pos0.length,
      filas: filasPos,
      pesoDiez: extra?.concentracion.diez ?? null,
    },
    senales,
    calidad,
    metodo: snap.metodo,
    referencia: ref ? `${ref.nombre}: ${ref.composicion}.` : `${nombreReferencia(a.clave, mon)}: la referencia del perfil de cada cartera, ponderada por su patrimonio al inicio de cada mes.`,
  }
}

