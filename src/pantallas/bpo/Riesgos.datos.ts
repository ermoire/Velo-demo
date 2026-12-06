// Riesgos · lecturas de las 4 firmas que atiende el BPO al corte. Cada selector recibe las fuentes visibles (una firma
// o todas, según el selector «Cliente») y solo cuenta, filtra y da formato: no suma importes.
// Por firma: su DatosApex (@/datos/firmas), la grilla diaria del D+0 y, en Quillay, las incidencias redactadas
// (extra «riesgos»), las tendencias (extra «riesgos-tendencias») y la ventana de entrega por custodio (extra «ventanas»,
// la misma fuente que @/datos/ventanas). Las incidencias de las demás firmas se cuentan de sus datos
// (./Riesgos.incidencias).
import { FIRMAS, claveGlobal, datosDe, extraDe, firmaCatalogo, precargarExtras } from '@/datos/firmas'
import { FIRMA_POR_DEFECTO } from '@/datos/firma-seleccion'
import { fecha, mesLargo, numero } from '@/varenne/formato'
import type { DatosApex, Entrega } from '@/varenne/tipos'
import { conteoCuadre } from '@/datos/vistas-bpo'
import type { Ventana } from '@/datos/ventanas'
import type RIESGOS_Q from '@/datos/extra/riesgos.json'
import type TENDENCIAS_Q from '@/datos/extra/riesgos-tendencias.json'
import { incidenciasDe, type Incidencia } from './Riesgos.incidencias'

await Promise.all(FIRMAS.map((f) => precargarExtras(f.id, ['riesgos', 'riesgos-tendencias', 'ventanas'])))

type Riesgos = typeof RIESGOS_Q
type Tendencias = typeof TENDENCIAS_Q
interface Ventanas {
  rotulo: string
  dia: string
  custodios: Ventana[]
}

export interface Fuente {
  id: string
  nombre: string
  corto: string
  d: DatosApex
  riesgos: Riesgos
  tendencias: Tendencias
  ventanas: Ventanas
  incidencias: Incidencia[]
}

const CACHE = new Map<string, Fuente>()
export function fuente(id: string): Fuente {
  let f = CACHE.get(id)
  if (!f) {
    const cat = firmaCatalogo(id)!
    const d = datosDe(id)
    const riesgos = extraDe<Riesgos>(id, 'riesgos')
    f = {
      id,
      nombre: cat.nombre,
      corto: cat.corto,
      d,
      riesgos,
      tendencias: extraDe<Tendencias>(id, 'riesgos-tendencias'),
      ventanas: extraDe<Ventanas>(id, 'ventanas'),
      // Quillay trae sus incidencias redactadas; las otras firmas se cuentan de sus datos.
      incidencias: id === FIRMA_POR_DEFECTO ? (riesgos.incidencias as Incidencia[]) : incidenciasDe(d),
    }
    CACHE.set(id, f)
  }
  return f
}
export const fuentes = (ids: readonly string[]): Fuente[] => ids.map(fuente)

const n = (x: number) => numero(String(x))
const suma = (fs: readonly Fuente[], f: (x: Fuente) => number) => fs.reduce((a, x) => a + f(x), 0)
const corteDe = (fs: readonly Fuente[]) => fs[0]?.d.firma.corte ?? ''
const varias = (fs: readonly Fuente[]) => fs.length > 1

/** Casos abiertos de la cola: todo lo que no está resuelto ni en borrador (del equipo y de la firma). */
export const casosAbiertos = (d: DatosApex) => d.cola.filter((i) => i.estado !== 'resuelto' && i.estado !== 'borrador')

// ───────────────────────── encabezado ─────────────────────────

export function encabezado(fs: readonly Fuente[]): { meta: string; nota: string } {
  const corte = corteDe(fs)
  const recibidas = [
    ...new Set(fs.flatMap((f) => f.d.entregas.flatMap((e) => (e.recibidoEn ? [e.recibidoEn.slice(0, 10)] : [])))),
  ].sort()
  const custodios = new Set(fs.flatMap((f) => f.d.custodios.map((c) => c.id)))
  const familias = suma(fs, (f) => f.d.familias.length)
  const perimetro = varias(fs) ? 'familias y clientes' : (fs[0]?.d.firma.perimetro.plural ?? 'familias')
  const quien = varias(fs) ? `${n(fs.length)} clientes · ` : ''
  return {
    meta: `Corte ${fecha(corte)} · cartolas de ${mesLargo(corte).replace(/ de \d{4}$/, '')} recibidas ${recibidas.map((x) => `el ${fecha(x)}`).join(' y ')} · ${quien}${n(familias)} ${perimetro} · ${n(suma(fs, (f) => f.d.carteras.length))} carteras · ${n(suma(fs, (f) => f.d.cuentas.length))} cuentas · ${n(custodios.size)} custodios`,
    nota: `Fuentes: entregas, cola de casos, precios y conciliación de ${fs.map((f) => f.nombre).join(', ')} al corte ${fecha(corte)}.`,
  }
}

// ───────────────────────── recepción por custodio y tipo de archivo ─────────────────────────

const MARCA: Record<Entrega['recepcion'], { c: string; l: string }> = {
  a_tiempo: { c: 'ok', l: 'recibido a tiempo' },
  tarde: { c: 'late', l: 'recibido con retraso' },
  faltante: { c: 'miss', l: 'no recibido' },
  pendiente: { c: 'delay', l: 'pendiente' },
  sin_actividad: { c: '', l: 'sin actividad' },
  sin_configurar: { c: '', l: 'sin configurar' },
}

export interface FilaRecepcion {
  key: string
  n: string
  cli: string
  ventana: string
  d: { c: string; t: string }[]
  ok: string
  okCls: string
  p: string
  lbl: string
}

const hora = (iso: string) => iso.slice(11, 16)

function textoVentana(f: Fuente, custodioId: string): string {
  const v = f.ventanas.custodios.find((x) => x.custodioId === custodioId)
  return v ? `${v.canal} · ${v.desde} a ${v.hasta} · corte ${v.corte}` : 'ventana por acordar'
}

export function recepcion(fs: readonly Fuente[]): FilaRecepcion[] {
  return fs.flatMap((f) => {
    const D = f.d
    const etiquetaCuenta = (id: string) => {
      const c = D.cuentas.find((x) => x.id === id)
      return c ? `${D.custodios.find((x) => x.id === c.custodioId)?.nombre ?? c.custodioId} ${c.referencia}` : id
    }
    return D.custodios.flatMap((cu) =>
      (['movimientos', 'saldos'] as const).map((tipo) => {
        const xs = D.entregas.filter((e) => e.custodioId === cu.id && e.tipoArchivo === tipo)
        const aTiempo = xs.filter((e) => e.recepcion === 'a_tiempo').length
        const fuera = xs.filter((e) => e.recepcion !== 'a_tiempo')
        const familias = new Set(xs.map((e) => D.cuentas.find((c) => c.id === e.cuentaId)?.familiaId))
        const fallas = xs.filter((e) => e.controles.some((c) => c.resultado === 'falla')).length
        const nombre = `${varias(fs) ? `${f.corto} · ` : ''}${cu.nombre} · ${tipo}`
        const d = xs.map((e) => ({
          c: MARCA[e.recepcion].c,
          t: `${etiquetaCuenta(e.cuentaId)} · ${MARCA[e.recepcion].l}${e.recibidoEn ? ` · ${fecha(e.recibidoEn.slice(0, 10))} ${hora(e.recibidoEn)}` : ''}`,
        }))
        const fueraTxt = fuera.map((e) => `${etiquetaCuenta(e.cuentaId)} ${MARCA[e.recepcion].l}`).join('; ')
        return {
          key: claveGlobal(f.id, `${cu.id}-${tipo}`),
          n: nombre,
          cli: `${n(xs.length)} cuentas · ${n(familias.size)} ${familias.size === 1 ? D.firma.perimetro.singular : D.firma.perimetro.plural}`,
          ventana: textoVentana(f, cu.id),
          d,
          ok: `${n(aTiempo)} de ${n(xs.length)}`,
          okCls: fuera.length > 0 ? 'neg' : '',
          p: `${fueraTxt || 'Todos a tiempo'} · ${fallas > 0 ? `${n(fallas)} con un control en falla` : 'controles sin falla'}`,
          lbl: `${nombre}: ${n(aTiempo)} de ${n(xs.length)} a tiempo${fueraTxt ? `; ${fueraTxt}` : ''}`,
        }
      }),
    )
  })
}

/** «Ventana de entrega pactada con cada custodio, primer día hábil después del cierre». */
export const notaVentanas = (fs: readonly Fuente[]) => {
  const v = fs[0]?.ventanas
  return v ? `${v.rotulo}, ${v.dia}` : ''
}

// ───────────────────────── indicadores ─────────────────────────

export interface Barra {
  h: string
  c: string
}
export interface Indicador {
  k: string
  v: string
  s: string
  /** Diez cierres mensuales: los nueve anteriores (extra riesgos-tendencias) y el corte. */
  sp: Barra[]
  /** Variación frente al cierre anterior; «neg» cuando empeora. */
  d: string
  dCls: string
  /** Comparación y rótulo accesible de la tendencia. */
  ds: string
  lbl: string
}

const pct = (a: number, b: number) => (b > 0 ? (a / b) * 100 : 0)

/** Barras de la tendencia. Los porcentajes se escalan entre el mínimo y 100 %; los conteos, contra el máximo. */
function barras(serie: number[], esPct: boolean): Barra[] {
  const max = esPct ? 100 : Math.max(...serie, 1)
  const min = esPct ? Math.min(...serie) - 5 : 0
  return serie.map((x, k) => ({
    h: `${Math.max(8, Math.round(((x - min) / (max - min || 1)) * 100))}%`,
    c: k === serie.length - 1 ? 'f' : '',
  }))
}

/** Tendencia y variación de un indicador. `subirEsMejor` decide cuándo la variación se marca como negativa. */
function tendencia(serie: number[], esPct: boolean, subirEsMejor: boolean, desde: string, previo: string, corte: string) {
  const hoy = serie[serie.length - 1] ?? 0
  const antes = serie[serie.length - 2] ?? hoy
  const r = Math.round((hoy - antes) * 10) / 10
  const signo = r > 0 ? '+' : r < 0 ? '−' : ''
  const d = r === 0 ? 'sin cambio' : `${signo}${numero(String(Math.abs(r)), esPct ? 1 : 0)}${esPct ? ' pp' : ''}`
  const empeora = subirEsMejor ? r < 0 : r > 0
  const sube = serie[serie.length - 1]! > serie[0]!
  const baja = serie[serie.length - 1]! < serie[0]!
  return {
    sp: barras(serie, esPct),
    d,
    dCls: empeora ? 'neg' : '',
    ds: `frente al cierre de ${mesLargo(previo).replace(/ de \d{4}$/, '')}`,
    lbl: `Tendencia de ${n(serie.length)} cierres mensuales, del ${fecha(desde)} al ${fecha(corte)}${sube ? ', al alza' : baja ? ', a la baja' : ''}`,
  }
}

export function indicadores(fs: readonly Fuente[]): Indicador[] {
  const corte = corteDe(fs)
  const P0 = fs[0]?.tendencias.puntos ?? []
  const largo = Math.min(...fs.map((f) => f.tendencias.puntos.length))
  const punto = (k: number, g: (p: Tendencias['puntos'][number]) => number) => suma(fs, (f) => g(f.tendencias.puntos[k]!))
  const serieDe = (g: (p: Tendencias['puntos'][number]) => number) => Array.from({ length: largo }, (_, k) => punto(k, g))
  const ents = fs.flatMap((f) => f.d.entregas)
  const aTiempo = ents.filter((e) => e.recepcion === 'a_tiempo').length
  const tarde = ents.filter((e) => e.recepcion === 'tarde').length
  const falta = ents.filter((e) => e.recepcion === 'faltante').length
  const abiertos = fs.flatMap((f) => casosAbiertos(f.d))
  const sinDueno = abiertos.filter((i) => i.asignadoA === null).length
  const esperanFirma = abiertos.filter((i) => i.estado === 'esperando_cliente').length
  const porAprobar = abiertos.filter((i) => i.estado === 'esperando_aprobacion').length
  const k = conteoCuadre(fs.flatMap((f) => f.d.cuentasDia))
  const desde = P0[0]?.corte ?? corte
  const previo = P0[largo - 1]?.corte ?? corte
  const t = (serie: number[], esPct: boolean, sube: boolean) => tendencia(serie, esPct, sube, desde, previo, corte)
  const aA = serieDe((x) => x.archivos.a)
  const aT = serieDe((x) => x.archivos.total)
  const cA = serieDe((x) => x.cuentas.a)
  const cT = serieDe((x) => x.cuentas.total)
  return [
    {
      k: 'Archivos a tiempo',
      v: `${n(aTiempo)} de ${n(ents.length)}`,
      s: `${n(tarde)} con retraso · ${n(falta)} sin recibir`,
      ...t([...aA.map((a, i) => pct(a, aT[i]!)), pct(aTiempo, ents.length)], true, true),
    },
    {
      k: 'Cuentas que cuadran',
      v: `${n(k.cuadran)} de ${n(k.total)}`,
      s: `${n(k.conAjuste)} con ajuste · ${n(k.porRevisar)} por revisar`,
      ...t([...cA.map((a, i) => pct(a, cT[i]!)), pct(k.cuadran, k.total)], true, true),
    },
    {
      k: 'Casos abiertos',
      v: n(abiertos.length),
      s: `${n(sinDueno)} sin responsable · ${n(porAprobar)} esperan aprobación`,
      ...t([...serieDe((x) => x.casosAbiertos), abiertos.length], false, false),
    },
    {
      k: 'Esperan a la firma',
      v: n(esperanFirma),
      s: 'preguntas y datos pedidos al cliente',
      ...t([...serieDe((x) => x.esperanFirma), esperanFirma], false, false),
    },
  ]
}

// ───────────────────────── motor de ingesta al corte ─────────────────────────

export interface Etapa {
  k: string
  v: string
  c: string
  s: string
  sq: string
}
const etapa = (k: string, a: number, b: number, s: string): Etapa => {
  const tono = a === b ? 'ok' : a === 0 ? 'err' : 'warn'
  return { k, v: `${n(a)} de ${n(b)}`, c: tono, s, sq: tono === 'warn' ? 'wait' : tono }
}

export function motor(fs: readonly Fuente[]): { t: string; x: Etapa[] }[] {
  const corte = corteDe(fs)
  const todas = fs.flatMap((f) => f.d.entregas)
  const ents = (tipo: Entrega['tipoArchivo']) => todas.filter((e) => e.tipoArchivo === tipo)
  const recibidas = (xs: Entrega[]) => xs.filter((e) => e.recibidoEn !== null)
  const sinFalla = (xs: Entrega[]) => xs.filter((e) => !e.controles.some((c) => c.resultado === 'falla'))
  const abiertos = fs.flatMap((f) => casosAbiertos(f.d))
  const mov = ents('movimientos')
  const sal = ents('saldos')
  const map = abiertos.filter((i) => i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous').length
  const cds = fs.flatMap((f) => f.d.cuentasDia)
  const k = conteoCuadre(cds)
  const definitivas = cds.filter((c) => c.estadoDato === 'reconciled').length
  const px = fs.flatMap((f) => f.d.precios)
  const alCorte = px.filter((p) => p.fecha === corte).length
  const ok = px.filter((p) => p.categoria === 'OK').length
  const casosPx = abiertos.filter((i) => i.tipo === 'price_stale_over_policy' || i.tipo === 'quality_control_failed').length
  return [
    {
      t: 'Movimientos',
      x: [
        etapa('Archivo recibido', recibidas(mov).length, mov.length, `${n(mov.length - recibidas(mov).length)} sin recibir`),
        etapa('Controles sin falla', sinFalla(recibidas(mov)).length, recibidas(mov).length, 'de los archivos recibidos'),
        { k: 'Equivalencias', v: `${n(map)} abiertos`, c: map > 0 ? 'warn' : 'ok', s: 'casos de glosa sin regla única', sq: map > 0 ? 'wait' : 'ok' },
      ],
    },
    {
      t: 'Saldos y posiciones',
      x: [
        etapa('Archivo recibido', recibidas(sal).length, sal.length, `${n(sal.filter((e) => e.recepcion === 'tarde').length)} con retraso`),
        etapa('Controles sin falla', sinFalla(recibidas(sal)).length, recibidas(sal).length, 'de los archivos recibidos'),
        etapa('Dato definitivo', definitivas, cds.length, `${n(cds.length - definitivas)} provisionales`),
      ],
    },
    {
      t: 'Precios',
      x: [
        etapa('Precio al corte', alCorte, px.length, `${n(px.length - alCorte)} de otra fecha`),
        etapa('Sin observación', ok, px.length, `${n(px.length - ok)} con observación`),
        { k: 'Casos de precio', v: `${n(casosPx)} abiertos`, c: casosPx > 0 ? 'warn' : 'ok', s: 'desfasados, arrastrados o con salto', sq: casosPx > 0 ? 'wait' : 'ok' },
      ],
    },
    {
      t: 'Conciliación',
      x: [
        etapa('Cuadran', k.cuadran, k.total, `${n(k.sinAjuste)} sin ajuste · ${n(k.conAjuste)} con ajuste`),
        { k: 'No cuadran', v: n(k.noCuadran), c: k.noCuadran > 0 ? 'err' : 'ok', s: 'con causa en la cola', sq: k.noCuadran > 0 ? 'err' : 'ok' },
        { k: 'Sin evaluar', v: n(k.sinEvaluar), c: k.sinEvaluar > 0 ? 'warn' : 'ok', s: 'no se completan con cero', sq: k.sinEvaluar > 0 ? 'wait' : 'ok' },
      ],
    },
  ]
}

// ───────────────────────── insights (incidencias) ─────────────────────────

export interface IncidenciaVista extends Incidencia {
  gid: string
  firmaId: string
  firma: string
}
const ORDEN_NIVEL = { alto: 0, medio: 1, bajo: 2 } as const

/** Incidencias de las firmas visibles, ordenadas por nivel y luego por firma. */
export function incidencias(fs: readonly Fuente[]): IncidenciaVista[] {
  return fs
    .flatMap((f, kf) => f.incidencias.map((i, k) => ({ ...i, gid: claveGlobal(f.id, i.id), firmaId: f.id, firma: f.corto, o: kf * 100 + k })))
    .sort((a, b) => ORDEN_NIVEL[a.lvl] - ORDEN_NIVEL[b.lvl] || a.o - b.o)
    .map(({ o: _o, ...x }) => x)
}

// ───────────────────────── cumplimiento D+0 ─────────────────────────

/** Días en que no se cumplió el D+0: procesado otro día o sin procesar. «En proceso» no cuenta. */
const INCUMPLE = new Set(['ok2', 'err'])
export type Periodo = 'hoy' | 'sem' | 'mes'
/** Días hábiles que muestra cada período: el día del corte, la última semana (5) o el registro completo. */
const DIAS_PERIODO: Record<Periodo, number> = { hoy: 1, sem: 5, mes: 10 }

export interface FilaD0 {
  key: string
  n: string
  s: string
  lbl: string
  d: { c: string; t: string }[]
}

export function d0(fs: readonly Fuente[], per: Periodo = 'mes'): { t: string; sub: string; dias: string[]; filas: FilaD0[] } {
  const corte = corteDe(fs)
  const todos = fs[0]?.riesgos.dias ?? []
  const k = Math.min(DIAS_PERIODO[per], todos.length)
  const dias = todos.slice(todos.length - k)
  const filas = fs.flatMap((f) =>
    f.riesgos.grilla.map((g) => {
      const d = g.d.slice(g.d.length - k)
      const sin = d.filter((x) => x.c === 'err').length
      const otro = d.filter((x) => x.c === 'ok2').length
      const s = sin
        ? `${n(sin)} sin procesar`
        : otro
          ? `${n(otro)} ${otro === 1 ? 'procesado' : 'procesados'} fuera del día`
          : 'al día'
      const nombre = varias(fs) ? `${g.n} · ${f.corto}` : g.n
      return { key: claveGlobal(f.id, g.n), n: nombre, s, lbl: `${nombre}: ${s}`, d }
    }),
  )
  const cerrados = filas[0]?.d.filter((x) => x.c !== 'proc').length ?? 0
  const peor = filas.map((f) => ({ n: f.n, k: f.d.filter((x) => INCUMPLE.has(x.c)).length })).sort((a, b) => b.k - a.k)[0]
  const enProceso = filas[0]?.d.some((x) => x.c === 'proc') ?? false
  const quienes = varias(fs) ? 'Todas las familias y clientes' : `Todas las ${fs[0]?.d.firma.perimetro.plural ?? 'familias'}`
  const diasTxt = cerrados === 1 ? 'el día hábil cerrado' : `los ${n(cerrados)} días hábiles cerrados`
  const t =
    peor && peor.k > 0
      ? `${peor.n} no cumplió el D+0 en ${n(peor.k)} de ${diasTxt}.`
      : cerrados === 0
        ? `El día del corte (${fecha(corte)}) sigue en proceso.`
        : `${quienes} cumplieron el D+0 en ${diasTxt}.`
  const rango = dias.length > 1 ? `Del ${dias[0]} al ${dias[dias.length - 1]} de ${mesLargo(corte)}` : `${dias[0] ?? ''} de ${mesLargo(corte)}`
  return {
    t,
    sub: `${rango} · días hábiles de Chile${enProceso ? ` · el ${dias[dias.length - 1]} (día del corte ${fecha(corte)}) sigue en proceso` : ''} · registro de cierre del día.`,
    dias,
    filas,
  }
}

/** Compatibilidad: titular y bajada del D+0 de las fuentes dadas (registro completo). */
export const titularD0 = (fs: readonly Fuente[]) => {
  const x = d0(fs, 'mes')
  return { t: x.t, sub: x.sub }
}
