// Vista de «Carteras» del cliente armada solo con lecturas del conjunto de ejemplo de Quillay.
// No calcula: busca, filtra, ordena y da formato. La referencia, el riesgo, los rangos de política, la concentración y
// la TWR de familias y firma vienen de src/datos/referencias (los mismos de Cartola y Cartola 360).
import {
  DATOS,
  ETIQUETA_CLASE,
  alcancePorClave,
  cartera,
  carterasDe,
  compararDecimal,
  custodio,
  instrumento,
  nombreCartera,
  nombreCustodio,
  nombreInstrumento,
  perfilDe,
  posicionesDe,
  rentabilidad,
} from '@/varenne/lectura'
import { etiquetaMoneda, fecha, mesCorto, mesLargo, monto, numero, plural, porcentaje, signo } from '@/varenne/formato'
import { CLASES_RAIZ, type Alcance, type ClaseRaiz, type PuenteLinea, type ResumenMoneda } from '@/varenne/tipos'
import { SIN_DATO, conDato, rotuloCorte } from './vistas'
import { cifra, partirMM, type FilaCelda, type LineaPuente } from './vistas-cartola-cliente'
import { nombreReferencia, pctMesCartera, puenteCompleto, rangoPolitica, refAlcance, referenciaAlcance, twrAlcance, twrCartera, twrMesesAlcance } from './referencias'

export { SIN_DATO }

export type PestanaCarteras = 'res' | 'ren' | 'expo' | 'pos'
export type VistaExposicion = 'clase' | 'moneda' | 'custodio'

export interface SelCarteras {
  scope: string
  tab: PestanaCarteras
  exView: VistaExposicion
  /** Muestra todas las filas del mapa y de la tabla por cartera. */
  todas: boolean
}

export const SEL_CARTERAS: SelCarteras = { scope: 'organizacion', tab: 'expo', exView: 'clase', todas: false }

export interface OpcionAlcance {
  valor: string
  nombre: string
  sub: string
  meta: string
  grupo: 'firma' | 'familia' | 'cartera'
}

export function opcionesAlcance(): OpcionAlcance[] {
  const out: OpcionAlcance[] = []
  const org = alcancePorClave('organizacion')
  if (org) out.push({ valor: org.clave, nombre: 'Toda la firma', sub: `${DATOS.carteras.length} carteras · ${DATOS.familias.length} familias`, meta: metaAlcance(org), grupo: 'firma' })
  for (const f of DATOS.familias) {
    const a = alcancePorClave(`familia:${f.id}`)
    if (a) out.push({ valor: a.clave, nombre: f.nombre, sub: plural(a.hijos.length, 'cartera', 'carteras'), meta: metaAlcance(a), grupo: 'familia' })
  }
  for (const c of DATOS.carteras) {
    const a = alcancePorClave(`cartera:${c.id}`)
    if (a) out.push({ valor: a.clave, nombre: c.nombre, sub: `${c.codigo} · ${perfilDe(c.perfilId)?.nombre ?? ''}`, meta: metaAlcance(a), grupo: 'cartera' })
  }
  return out
}

function metaAlcance(a: Alcance): string {
  return a.monedas.map((m) => cifra(m.patrimonio, m.moneda)).join(' · ')
}

export interface Kpi {
  k: string
  kSub: string
  v: string
  u: string
  s: string
  s2: string
}

export interface FilaMapa {
  id: string
  nombre: string
  sub: string
  mandato: string
  custodios: string
  aum: string
  moneda: string
  celdas: { v: string; obj: string; rango: string; fuera: boolean }[]
  total: string
  /** Clases fuera del rango de la política. */
  desvios: string
  fuera: boolean
}

export interface FilaRent {
  id: string
  nombre: string
  sub: string
  aum: string
  ytd: string
  doce: string
  inicio: string
  neg: boolean
}

export interface TramoApilado {
  etiqueta: string
  peso: string
  tono: string
}

export interface FilaExposicion {
  nombre: string
  sub: string
  peso: string
  valor: string
  tono: string
}

export interface FilaPosicion {
  id: string
  nombre: string
  sub: string
  valor: string
  peso: string
  variacion: string
  neg: boolean
  noRealizado: string
}

export interface VistaCarteras {
  pill: { nombre: string; sub: string }
  titulo: string
  meta: string
  rotulo: string
  strip: { l: string; v: string; s: string }[]
  kpis: Kpi[]
  tabs: { id: PestanaCarteras; nombre: string }[]
  moneda: string
  esCartera: boolean
  nCarteras: number
  res: { serie: { fecha: string; valor: string }[]; sub: string; puente: LineaPuente[]; subPuente: string; cuadra: string }
  ren: {
    filas: FilaRent[]
    mostradas: number
    total: number
    mensual: { fecha: string; pct: string; ref: string | null }[] | null
    subMensual: string
    subPeriodos: string
    subCarteras: string
    periodos: { etiqueta: string; sub: string; pct: string; ref: string; dif: string }[] | null
    mapa: FilaCelda[] | null
  }
  expo: {
    clases: { clave: string; etiqueta: string }[]
    subMapa: string
    subExposicion: string
    filas: FilaMapa[]
    mostradas: number
    total: number
    vistas: { clave: VistaExposicion; etiqueta: string; lineas: FilaExposicion[] }[]
    inicio: { rotulo: string; tramos: TramoApilado[] }
    cierre: { rotulo: string; tramos: TramoApilado[] }
  }
  pos: { kpis: Kpi[]; filas: FilaPosicion[]; total: string; todas: number; valorTotal: string }
  notas: { cierre: string; corte: string }
}

const TONOS = ['#212E42', '#3E4E66', '#5A6B84', '#8393AB', '#A9B5C8', '#CAD2DD', '#E8EAED']
const TINTA_EN_TONO = (i: number): string => (i < 4 ? '#FFFFFF' : '#0B0B0C')

const firmado = (v: string, f: (x: string) => string): string => (signo(v) > 0 ? `+${f(v)}` : f(v))
const resumenCLP = (a: Alcance): ResumenMoneda | undefined => a.monedas.find((m) => m.moneda === 'CLP') ?? a.monedas[0]

function kpiMM(k: string, kSub: string, valor: string | null, moneda: string, s: string, s2: string, conSigno = false): Kpi {
  if (valor === null) return { k, kSub, v: SIN_DATO, u: '', s, s2 }
  const t = conSigno ? firmado(valor, (x) => cifra(x, moneda)) : cifra(valor, moneda)
  return { k, kSub, ...partirMM(t), s, s2 }
}

const lineaPuente = (p: readonly PuenteLinea[], clave: PuenteLinea['clave']): PuenteLinea | undefined => p.find((x) => x.clave === clave)

export function vistaCarteras(sel: SelCarteras): VistaCarteras {
  const a = alcancePorClave(sel.scope) ?? alcancePorClave('organizacion')!
  const r = resumenCLP(a)!
  const moneda = r.moneda
  const otras = a.monedas.filter((m) => m.moneda !== moneda)
  const car = a.tipo === 'cartera' && a.id !== null ? cartera(a.id) : undefined
  const snap = DATOS.snapshot
  const w = r.ventanas['ytd']
  const puente = puenteCompleto(w?.puente ?? [], a.clave, moneda, 'ytd')
  const rent = car ? rentabilidad(car.id, 'ytd') : undefined
  const twrAnio = twrAlcance(a.clave, moneda, 'ytd')
  const refAnio = referenciaAlcance(a.clave, moneda, 'ytd')
  const extra = refAlcance(a.clave, moneda)
  const carteras = carterasDe(a)

  const nombre = a.tipo === 'organizacion' ? 'Toda la firma' : a.nombre
  const titulo = twrAnio !== null ? `${nombre}: ${porcentaje(twrAnio, 2, true)} en lo que va del año.` : `${nombre}: ${cifra(r.patrimonio, moneda)} al cierre de ${mesCorto(snap.corte)}.`
  const meta = [`En el año`, rent ? `${fecha(rent.desde)} – ${fecha(rent.hasta)}` : `corte ${fecha(snap.corte)}`, etiquetaMoneda(moneda), `al cierre de ${mesLargo(snap.corte)}`].join(' · ')

  const usd = otras.map((m) => `${etiquetaMoneda(m.moneda)} ${cifra(m.patrimonio, m.moneda)} aparte`).join(' · ')
  const strip = [
    { l: 'Alcance', v: nombre, s: a.tipo === 'cartera' ? (car?.codigo ?? '') : `${plural(carteras.length, 'cartera', 'carteras')} incluidas` },
    { l: 'Período', v: 'En el año', s: rent ? `${fecha(rent.desde)} – ${fecha(rent.hasta)}` : `hasta el ${fecha(snap.corte)}` },
    { l: 'Moneda base', v: etiquetaMoneda(moneda), s: `cifras en MM ${etiquetaMoneda(moneda)}${usd ? ` · ${usd}` : ''}` },
    { l: 'Corte', v: `Cierre de ${mesLargo(snap.corte).split(' de ')[0]}`, s: `${fecha(snap.corte)} · ${snap.estado === 'reconciled' ? 'conciliado' : snap.estado}` },
    { l: 'Benchmark', v: nombreReferencia(a.clave, moneda), s: refAnio ? `${porcentaje(refAnio.pct, 2, true)} en el año` : '' },
  ]

  const kpis: Kpi[] = [
    kpiMM('Patrimonio (AUM)', 'al cierre', r.patrimonio, moneda, `inicial ${lineaPuente(puente, 'inicial')?.monto != null ? cifra(lineaPuente(puente, 'inicial')!.monto!, moneda) : SIN_DATO}`, `resultado ${w ? firmado(w.resultado, (x) => cifra(x, moneda)) : SIN_DATO}`),
    twrAnio !== null
      ? { k: 'Rentabilidad TWR', kSub: 'en el año', ...splitPct(porcentaje(twrAnio, 2, true)), s: `Benchmark ${refAnio ? porcentaje(refAnio.pct, 2, true) : SIN_DATO}`, s2: refAnio ? `${numero(refAnio.exceso, 2, true)} pts frente al benchmark · preliminar` : 'preliminar' }
      : { k: 'Rentabilidad TWR', kSub: 'en el año', v: SIN_DATO, u: '', s: '', s2: 'sin cierre suficiente' },
    kpiMM('Aporte neto', 'en el año', w?.flujosNetos ?? null, moneda, `aportes ${lineaPuente(puente, 'aportes')?.monto != null ? cifra(lineaPuente(puente, 'aportes')!.monto!, moneda) : SIN_DATO}`, `retiros ${lineaPuente(puente, 'retiros')?.monto != null ? firmado(lineaPuente(puente, 'retiros')!.monto!, (x) => cifra(x, moneda)) : SIN_DATO}`, true),
    extra
      ? { k: 'Riesgo', kSub: '12 m al cierre', ...splitPct(porcentaje(extra.riesgo.volatilidad, 2)), s: 'Volatilidad anualizada', s2: `máxima caída ${porcentaje(extra.riesgo.maximaCaida, 2)}` }
      : { k: 'Riesgo', kSub: '12 m al cierre', v: SIN_DATO, u: '', s: 'Volatilidad anualizada', s2: '' },
  ]

  const lineas: LineaPuente[] = puente.map((l) => ({
    clave: l.clave,
    etiqueta: l.etiqueta,
    texto: l.monto === null ? SIN_DATO : l.clave === 'inicial' || l.clave === 'final' ? cifra(l.monto, moneda) : firmado(l.monto, (x) => cifra(x, moneda)),
    monto: l.monto,
    motivo: l.motivo,
  }))

  // Rentabilidad por cartera (la rentabilidad existe por cartera, en su moneda base).
  const todasFilas: FilaRent[] = carteras
    .map((c) => ({ c, res: alcancePorClave(`cartera:${c.id}`)?.monedas[0] }))
    .filter((x): x is { c: NonNullable<typeof x.c>; res: ResumenMoneda } => x.res !== undefined)
    .sort((x, y) => (x.res.moneda === y.res.moneda ? compararDecimal(y.res.patrimonio, x.res.patrimonio) : x.res.moneda.localeCompare(y.res.moneda)))
    .map(({ c, res }) => {
      const y = twrCartera(c.id, 'ytd')
      return {
        id: c.id,
        nombre: c.nombre,
        sub: `${c.codigo} · ${perfilDe(c.perfilId)?.nombre ?? ''}`,
        aum: cifra(res.patrimonio, res.moneda),
        ytd: conDato(y, (t) => porcentaje(t, 2, true)),
        doce: conDato(twrCartera(c.id, '12m'), (t) => porcentaje(t, 2, true)),
        inicio: conDato(twrCartera(c.id, 'inicio'), (t) => porcentaje(t, 2, true)),
        neg: (y ?? '0').startsWith('-'),
      }
    })
  const limite = sel.todas ? todasFilas.length : 8

  const serie = car ? DATOS.series.find((s) => s.carteraId === car.id) : undefined
  const anual = extra?.anual ?? {}
  const mapa: FilaCelda[] | null = serie
    ? ['2024', '2025', '2026'].map((anio) => ({
        anio,
        celdas: Array.from({ length: 12 }, (_, i) => {
          const mm = String(i + 1).padStart(2, '0')
          const f = serie.meses.find((x) => x.fecha.startsWith(`${anio}-${mm}`))?.fecha
          return { mes: mm, pct: f ? pctMesCartera(car!.id, f) : null }
        }),
        anual: conDato(anual[anio]?.twr, (t) => porcentaje(t, 1, true)),
        bench: conDato(anual[anio]?.referencia, (t) => porcentaje(t, 1, true)),
      }))
    : null

  // Mapa de política: peso por clase de cada cartera junto al objetivo de su perfil (el rango no está en el ejemplo).
  const filasMapa: FilaMapa[] = todasFilas.map((f) => {
    const c = cartera(f.id)!
    const res = alcancePorClave(`cartera:${f.id}`)!.monedas[0]!
    const perfil = perfilDe(c.perfilId)
    const desv = refAlcance(`cartera:${f.id}`, res.moneda)
    const fuera = Number(desv?.fueraDeRango ?? '0')
    return {
      id: f.id,
      nombre: c.nombre,
      sub: c.codigo,
      mandato: perfil?.nombre ?? SIN_DATO,
      custodios: res.porCustodio.map((x) => nombreCustodio(x.custodioId)).join(', '),
      aum: cifra(res.patrimonio, res.moneda),
      moneda: res.moneda,
      celdas: CLASES_RAIZ.map((k) => {
        const rg = perfil ? rangoPolitica(perfil.id, k) : undefined
        const est = desv?.desvios?.[k]?.estado
        return {
          v: numero(res.asignacion.clase.find((l) => l.clave === k)?.peso ?? '0', 1),
          obj: perfil ? numero(perfil.objetivo[k], 0) : SIN_DATO,
          rango: rg ? `rango ${rg.min}–${rg.max} %` : '',
          fuera: est !== undefined && est !== 'dentro',
        }
      }),
      total: numero(res.coherencia.pesosSuman, 1),
      desvios: fuera === 0 ? 'En rango' : `${fuera} fuera`,
      fuera: fuera > 0,
    }
  })

  const vistas: VistaCarteras['expo']['vistas'] = [
    {
      clave: 'clase',
      etiqueta: 'Clase de activo',
      lineas: r.asignacion.clase.map((l, i) => {
        const rg = car ? rangoPolitica(car.perfilId, l.clave as ClaseRaiz) : undefined
        return { nombre: l.etiqueta, sub: `valor ${monto(l.valor, moneda)} ${etiquetaMoneda(moneda)}${rg ? ` · rango ${rg.min}–${rg.max} %` : ''}`, peso: l.peso, valor: porcentaje(l.peso, 1), tono: TONOS[i % TONOS.length]! }
      }),
    },
    { clave: 'moneda', etiqueta: 'Moneda', lineas: r.asignacion.moneda.map((l, i) => ({ nombre: l.etiqueta, sub: `valor ${monto(l.valor, moneda)} ${etiquetaMoneda(moneda)}`, peso: l.peso, valor: porcentaje(l.peso, 1), tono: TONOS[i % TONOS.length]! })) },
    { clave: 'custodio', etiqueta: 'Custodio', lineas: r.asignacion.custodio.map((l, i) => ({ nombre: l.etiqueta, sub: `valor ${monto(l.valor, moneda)} ${etiquetaMoneda(moneda)}`, peso: l.peso, valor: porcentaje(l.peso, 1), tono: TONOS[i % TONOS.length]! })) },
  ]

  const ev = r.evolucion
  const tramos = (p: Readonly<Record<ClaseRaiz, string>>): TramoApilado[] => CLASES_RAIZ.filter((k) => p[k] !== '0.0').map((k, i) => ({ etiqueta: ETIQUETA_CLASE[k], peso: p[k], tono: TONOS[i % TONOS.length]! }))
  const primero = ev[0]
  const ultimo = ev[ev.length - 1]

  const posiciones = posicionesDe(r)
  const filasPos: FilaPosicion[] = posiciones.slice(0, 10).map((p) => ({
    id: p.id,
    nombre: nombreInstrumento(p.instrumentoId),
    sub: `${instrumento(p.instrumentoId)?.nemotecnico ?? instrumento(p.instrumentoId)?.isin ?? p.instrumentoId} · ${custodio(p.custodioId)?.nombre ?? ''} · ${nombreCartera(p.carteraId)}`,
    valor: monto(p.valor, p.monedaBase),
    peso: conDato(r.pesoPosicion[p.id], (x) => porcentaje(x, 1)),
    variacion: p.variacionPrecioPct === null ? '—' : porcentaje(p.variacionPrecioPct, 2, true),
    neg: (p.variacionPrecioPct ?? '0').startsWith('-'),
    noRealizado: conDato(p.noRealizadoPct, (x) => porcentaje(x, 2, true)),
  }))
  const mayor = r.concentracion.mayorInstrumento
  const posKpis: Kpi[] = [
    { k: 'Cinco mayores', kSub: '', v: conDato(extra?.concentracion.cinco, (x) => porcentaje(x, 1)), u: '', s: '', s2: 'del patrimonio del alcance' },
    { k: 'Diez mayores', kSub: '', v: conDato(extra?.concentracion.diez, (x) => porcentaje(x, 1)), u: '', s: '', s2: 'del patrimonio del alcance' },
    { k: 'Mayor instrumento', kSub: '', v: mayor ? porcentaje(mayor.peso, 1) : SIN_DATO, u: '', s: '', s2: mayor ? nombreInstrumento(mayor.id) : '' },
    { k: 'Posiciones listadas', kSub: '', v: numero(String(r.concentracion.posicionesListadas)), u: '', s: '', s2: 'del alcance, en esta moneda' },
  ]

  return {
    pill: { nombre, sub: a.tipo === 'organizacion' ? plural(carteras.length, 'cartera', 'carteras') : '' },
    titulo,
    meta,
    rotulo: rotuloCorte(),
    strip,
    kpis,
    tabs: [
      { id: 'res', nombre: 'Resumen' },
      { id: 'ren', nombre: 'Rentabilidad' },
      { id: 'expo', nombre: 'Exposición' },
      { id: 'pos', nombre: 'Posiciones' },
    ],
    moneda,
    esCartera: car !== undefined,
    nCarteras: carteras.length,
    res: {
      serie: r.serie.map((p) => ({ fecha: p.fecha, valor: p.valor })),
      sub: `Patrimonio a fin de mes · últimos ${r.serie.length} cierres · ${etiquetaMoneda(moneda)}`,
      puente: lineas,
      subPuente: `Puente del patrimonio · en el año · ${etiquetaMoneda(moneda)}`,
      cuadra: w ? (w.cuadra ? 'El puente cuadra con el patrimonio final.' : 'El puente no cuadra con el patrimonio final.') : SIN_DATO,
    },
    ren: {
      filas: todasFilas.slice(0, limite),
      mostradas: Math.min(limite, todasFilas.length),
      total: todasFilas.length,
      mensual: mensualCon(a.clave, moneda),
      subMensual: `TWR mensual · la marca es ${nombreReferencia(a.clave, moneda)}`,
      subPeriodos: `TWR en ${etiquetaMoneda(moneda)} · benchmark: ${nombreReferencia(a.clave, moneda)}`,
      subCarteras: `TWR de cada cartera en su moneda base · de mayor a menor patrimonio · ${sobreRef(carteras)} sobre el benchmark de su perfil en el año`,
      periodos: DATOS.ventanas.map((v) => {
        const ref = referenciaAlcance(a.clave, moneda, v.id)
        return {
          etiqueta: car ? (rentabilidad(car.id, v.id)?.rotulo ?? v.rotulo) : v.rotulo,
          sub: v.id,
          pct: conDato(twrAlcance(a.clave, moneda, v.id), (t) => porcentaje(t, 2, true)),
          ref: conDato(ref?.pct, (t) => porcentaje(t, 2, true)),
          dif: conDato(ref?.exceso, (t) => `${numero(t, 2, true)} pts`),
        }
      }),
      mapa,
    },
    expo: {
      clases: CLASES_RAIZ.map((k) => ({ clave: k, etiqueta: ETIQUETA_CLASE[k] })),
      subMapa: 'peso de cada clase al corte y, debajo, el objetivo de su perfil · en rojo, la clase fuera del rango de la política (el rango, en el detalle de cada celda)',
      subExposicion: car ? `al corte · ${nombre} · rango de política del perfil ${perfilDe(car.perfilId)?.nombre.toLowerCase() ?? ''} en cada clase` : `al corte · ${nombre} · el rango de política es de cada cartera: está en el mapa de arriba`,
      filas: filasMapa.slice(0, limite),
      mostradas: Math.min(limite, filasMapa.length),
      total: filasMapa.length,
      vistas,
      inicio: { rotulo: primero ? `Al inicio · cierre del ${fecha(primero.fecha)}` : SIN_DATO, tramos: primero ? tramos(primero.pesos) : [] },
      cierre: { rotulo: ultimo ? `Al cierre del ${fecha(ultimo.fecha)}` : SIN_DATO, tramos: ultimo ? tramos(ultimo.pesos) : [] },
    },
    pos: { kpis: posKpis, filas: filasPos, total: cifra(r.patrimonio, moneda), todas: posiciones.length, valorTotal: monto(r.patrimonio, moneda) },
    notas: { cierre: `${mesLargo(snap.corte)}, con la corrida ${snap.runId} (${snap.estado === 'reconciled' ? 'conciliada' : snap.estado}).`, corte: fecha(snap.corte) },
  }
}

/** TWR mensual de los últimos 12 cierres del alcance con la referencia de cada mes. */
function mensualCon(clave: string, moneda: string): { fecha: string; pct: string; ref: string | null }[] | null {
  const refs = refAlcance(clave, moneda)?.referenciaMeses ?? {}
  const xs = twrMesesAlcance(clave, moneda).map((m) => ({ fecha: m.mes, pct: m.pct, ref: refs[m.mes] ?? null }))
  return xs.length > 0 ? xs : null
}

/** «12 de 19 carteras»: cuántas superan su referencia en el año. */
function sobreRef(cs: readonly { id: string; monedaBase: string }[]): string {
  const xs = cs.map((c) => referenciaAlcance(`cartera:${c.id}`, c.monedaBase, 'ytd')).filter((x) => x !== null)
  return `${xs.filter((x) => signo(x.exceso) > 0).length} de ${plural(xs.length, 'cartera', 'carteras')}`
}

function splitPct(t: string): { v: string; u: string } {
  const i = t.lastIndexOf(' ')
  return { v: t.slice(0, i), u: t.slice(i + 1) }
}

export const TONO_TINTA = TINTA_EN_TONO
