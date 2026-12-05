// Riesgos · lecturas de Quillay Patrimonial al corte. Solo cuenta, filtra y da formato: no suma importes.
// Las incidencias (texto) y la grilla diaria del D+0 vienen de src/datos/extra/riesgos.json; la ventana de entrega,
// de @/datos/ventanas (única fuente).
import { DATOS } from '@/varenne/lectura'
import { fecha, mesLargo, numero } from '@/varenne/formato'
import type { Entrega } from '@/varenne/tipos'
import { SIN_DATO } from '@/datos/vistas'
import { conteoCuadre, etiquetaCuenta, hora, listaCustodios } from '@/datos/vistas-bpo'
import { textoVentana } from '@/datos/ventanas'
import RIESGOS from '@/datos/extra/riesgos.json'
import TENDENCIAS from '@/datos/extra/riesgos-tendencias.json'

const n = (x: number) => numero(String(x))
const CORTE = DATOS.firma.corte

/** Casos abiertos de la cola: todo lo que no está resuelto ni en borrador (del equipo y de la firma). */
export const casosAbiertos = () => DATOS.cola.filter((i) => i.estado !== 'resuelto' && i.estado !== 'borrador')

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
  n: string
  cli: string
  ventana: string
  d: { c: string; t: string }[]
  ok: string
  okCls: string
  p: string
  lbl: string
}

export function recepcion(): FilaRecepcion[] {
  return listaCustodios().flatMap((cu) =>
    (['movimientos', 'saldos'] as const).map((tipo) => {
      const xs = DATOS.entregas.filter((e) => e.custodioId === cu.id && e.tipoArchivo === tipo)
      const aTiempo = xs.filter((e) => e.recepcion === 'a_tiempo').length
      const fuera = xs.filter((e) => e.recepcion !== 'a_tiempo')
      const familias = new Set(xs.map((e) => DATOS.cuentas.find((c) => c.id === e.cuentaId)?.familiaId))
      const fallas = xs.filter((e) => e.controles.some((c) => c.resultado === 'falla')).length
      const nombre = `${cu.nombre} · ${tipo}`
      const d = xs.map((e) => ({
        c: MARCA[e.recepcion].c,
        t: `${etiquetaCuenta(e.cuentaId)} · ${MARCA[e.recepcion].l}${e.recibidoEn ? ` · ${fecha(e.recibidoEn.slice(0, 10))} ${hora(e.recibidoEn)}` : ''}`,
      }))
      const fueraTxt = fuera.map((e) => `${etiquetaCuenta(e.cuentaId)} ${MARCA[e.recepcion].l}`).join('; ')
      return {
        n: nombre,
        cli: `${n(xs.length)} cuentas · ${n(familias.size)} familias`,
        ventana: textoVentana(cu.id),
        d,
        ok: `${n(aTiempo)} de ${n(xs.length)}`,
        okCls: fuera.length > 0 ? 'neg' : '',
        p: `${fueraTxt || 'Todos a tiempo'} · ${fallas > 0 ? `${n(fallas)} con un control en falla` : 'controles sin falla'}`,
        lbl: `${nombre}: ${n(aTiempo)} de ${n(xs.length)} a tiempo${fueraTxt ? `; ${fueraTxt}` : ''}`,
      }
    }),
  )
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
  /** Diez cierres mensuales: los nueve anteriores (extra/riesgos-tendencias.json) y el corte (Quillay). */
  sp: Barra[]
  /** Variación frente al cierre anterior; «neg» cuando empeora. */
  d: string
  dCls: string
  /** Comparación y rótulo accesible de la tendencia. */
  ds: string
  lbl: string
}

const PREVIO = TENDENCIAS.puntos[TENDENCIAS.puntos.length - 1]
const DESDE = TENDENCIAS.puntos[0]?.corte ?? CORTE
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
function tendencia(serie: number[], esPct: boolean, subirEsMejor: boolean) {
  const hoy = serie[serie.length - 1] ?? 0
  const antes = serie[serie.length - 2] ?? hoy
  const dif = hoy - antes
  const r = Math.round(dif * 10) / 10
  const signo = r > 0 ? '+' : r < 0 ? '−' : ''
  const d = r === 0 ? 'sin cambio' : `${signo}${numero(String(Math.abs(r)), esPct ? 1 : 0)}${esPct ? ' pp' : ''}`
  const empeora = subirEsMejor ? r < 0 : r > 0
  const sube = serie[serie.length - 1] > serie[0]
  const baja = serie[serie.length - 1] < serie[0]
  return {
    sp: barras(serie, esPct),
    d,
    dCls: empeora ? 'neg' : '',
    ds: `frente al cierre de ${mesLargo(PREVIO?.corte ?? CORTE).replace(/ de \d{4}$/, '')}`,
    lbl: `Tendencia de 10 cierres mensuales, del ${fecha(DESDE)} al ${fecha(CORTE)}${sube ? ', al alza' : baja ? ', a la baja' : ''}`,
  }
}

export function indicadores(): Indicador[] {
  const ents = DATOS.entregas
  const aTiempo = ents.filter((e) => e.recepcion === 'a_tiempo').length
  const tarde = ents.filter((e) => e.recepcion === 'tarde').length
  const falta = ents.filter((e) => e.recepcion === 'faltante').length
  const abiertos = casosAbiertos()
  const sinDueno = abiertos.filter((i) => i.asignadoA === null).length
  const esperanFirma = abiertos.filter((i) => i.estado === 'esperando_cliente').length
  const porAprobar = abiertos.filter((i) => i.estado === 'esperando_aprobacion').length
  const k = conteoCuadre()
  const P = TENDENCIAS.puntos
  const pctArch = [...P.map((x) => pct(x.archivos.a, x.archivos.total)), pct(aTiempo, ents.length)]
  const pctCuad = [...P.map((x) => pct(x.cuentas.a, x.cuentas.total)), pct(k.cuadran, k.total)]
  return [
    {
      k: 'Archivos a tiempo',
      v: `${n(aTiempo)} de ${n(ents.length)}`,
      s: `${n(tarde)} con retraso · ${n(falta)} sin recibir`,
      ...tendencia(pctArch, true, true),
    },
    {
      k: 'Cuentas que cuadran',
      v: `${n(k.cuadran)} de ${n(k.total)}`,
      s: `${n(k.conAjuste)} con ajuste · ${n(k.porRevisar)} por revisar`,
      ...tendencia(pctCuad, true, true),
    },
    {
      k: 'Casos abiertos',
      v: n(abiertos.length),
      s: `${n(sinDueno)} sin responsable · ${n(porAprobar)} esperan aprobación`,
      ...tendencia([...P.map((x) => x.casosAbiertos), abiertos.length], false, false),
    },
    {
      k: 'Esperan a la firma',
      v: n(esperanFirma),
      s: 'preguntas y datos pedidos al cliente',
      ...tendencia([...P.map((x) => x.esperanFirma), esperanFirma], false, false),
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

export function motor(): { t: string; x: Etapa[] }[] {
  const ents = (tipo: Entrega['tipoArchivo']) => DATOS.entregas.filter((e) => e.tipoArchivo === tipo)
  const recibidas = (xs: Entrega[]) => xs.filter((e) => e.recibidoEn !== null)
  const sinFalla = (xs: Entrega[]) => xs.filter((e) => !e.controles.some((c) => c.resultado === 'falla'))
  const abiertos = casosAbiertos()
  const mov = ents('movimientos')
  const sal = ents('saldos')
  const map = abiertos.filter((i) => i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous').length
  const cds = DATOS.cuentasDia
  const k = conteoCuadre()
  const definitivas = cds.filter((c) => c.estadoDato === 'reconciled').length
  const px = DATOS.precios
  const alCorte = px.filter((p) => p.fecha === CORTE).length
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

// ───────────────────────── cumplimiento D+0 (grilla propia de ejemplo) ─────────────────────────

/** Días en que no se cumplió el D+0: procesado otro día o sin procesar. «En proceso» no cuenta. */
const INCUMPLE = new Set(['ok2', 'err'])

export function titularD0(): { t: string; sub: string } {
  const g = RIESGOS.grilla
  const cerrados = g[0]?.d.filter((d) => d.c !== 'proc').length ?? 0
  const peor = g
    .map((f) => ({ n: f.n, k: f.d.filter((d) => INCUMPLE.has(d.c)).length }))
    .sort((a, b) => b.k - a.k)[0]
  const dias = RIESGOS.dias
  const enProceso = g[0]?.d.some((d) => d.c === 'proc') ?? false
  const t =
    peor && peor.k > 0
      ? `${peor.n} no cumplió el D+0 en ${n(peor.k)} de los ${n(cerrados)} días hábiles cerrados.`
      : `Todas las familias cumplieron el D+0 en los ${n(cerrados)} días hábiles cerrados.`
  const rango = dias.length > 0 ? `Del ${dias[0]} al ${dias[dias.length - 1]} de ${mesLargo(CORTE)}` : SIN_DATO
  return {
    t,
    sub: `${rango} · días hábiles de Chile${enProceso ? ` · el ${dias[dias.length - 1]} (día del corte ${fecha(CORTE)}) sigue en proceso` : ''} · registro de cierre del día.`,
  }
}

