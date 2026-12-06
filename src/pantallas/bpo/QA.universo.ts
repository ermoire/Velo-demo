// QA de las 4 firmas que atiende el BPO, con las decisiones de la sesión encima (aceptar con justificación, corregir,
// escalar, reabrir; y los ajustes de precio aprobados en /bpo/precios). Lo leen /bpo/qa y /bpo/riesgos.
// Solo cuenta y filtra: no hay importes que sumar.
import { FIRMAS, claveGlobal, datosDe, extraDe, firmaCatalogo, precargarExtras } from '@/datos/firmas'
import type { CajaCuentaDia } from '@/datos/operacion'
import { escribirSesion, hacer, DECISIONES_QA, type DecisionAjuste, type DecisionQA } from '@/comp/sesion'
import { construirQA, type Excepcion, type FuenteQA, type Pestana, type QaFirma } from './QA.datos'

const EXTRAS = ['qa', 'referencias', 'operacion'] as const
await Promise.all(FIRMAS.map((f) => precargarExtras(f.id, EXTRAS)))

const CACHE = new Map<string, QaFirma>()

/** Controles y excepciones de una firma tal como los dejó la corrida (sin la sesión). */
export function qaDe(firmaId: string): QaFirma {
  let q = CACHE.get(firmaId)
  if (!q) {
    q = construirQA({
      d: datosDe(firmaId),
      qa: extraDe<FuenteQA['qa']>(firmaId, 'qa'),
      ref: extraDe<FuenteQA['ref']>(firmaId, 'referencias'),
      cajas: extraDe<{ cuentasDia: Record<string, CajaCuentaDia> }>(firmaId, 'operacion').cuentasDia,
    })
    CACHE.set(firmaId, q)
  }
  return q
}

export const PESTANAS: readonly Pestana[] = ['pre', 'ren', 'pos']
/** Estado que se ve: el de la corrida o el de la última decisión de la sesión. «fix» = corregida, se recalcula. */
export type EstadoVisto = 'open' | 'esc' | 'jus' | 'fix' | 'ok'
export const ABIERTAS: readonly EstadoVisto[] = ['open', 'esc']

export interface ExcepcionVista extends Excepcion {
  firmaId: string
  /** Nombre corto del cliente (firma). */
  firma: string
  /** claveGlobal(firmaId, id): key de React y de DECISIONES_QA. */
  gid: string
  estado: EstadoVisto
  decision?: DecisionQA
  /** Ajuste de precio aprobado en /bpo/precios que resuelve la excepción. */
  ajuste?: DecisionAjuste
}

type Decisiones = Readonly<Record<string, DecisionQA>>
type Ajustes = Readonly<Record<string, DecisionAjuste>>

/** Superpone la sesión a una excepción. La decisión más reciente manda (QA o ajuste aprobado en Precios). */
export function conSesion(firmaId: string, x: Excepcion, decisiones: Decisiones, ajustes: Ajustes): ExcepcionVista {
  const gid = claveGlobal(firmaId, x.id)
  const dec = decisiones[gid]
  const aj = x.precio && x.id.startsWith('p-') ? ajustes[x.id.slice(2)] : undefined
  const ajusteVale = aj?.estado === 'Aprobado' && (!dec || aj.en > dec.en)
  const estado: EstadoVisto = ajusteVale ? 'fix' : dec ? dec.estado : x.base
  return {
    ...x,
    firmaId,
    firma: firmaCatalogo(firmaId)?.corto ?? firmaId,
    gid,
    estado,
    ...(dec ? { decision: dec } : {}),
    ...(ajusteVale && aj ? { ajuste: aj } : {}),
  }
}

/** Excepciones de una pestaña para las firmas dadas, en el orden del catálogo. */
export function excepciones(firmaIds: readonly string[], tab: Pestana, decisiones: Decisiones, ajustes: Ajustes): ExcepcionVista[] {
  return firmaIds.flatMap((f) => qaDe(f).excepciones[tab].map((x) => conSesion(f, x, decisiones, ajustes)))
}

export interface ResumenQA {
  firmaId: string
  abiertas: number
  porPestana: Record<Pestana, number>
  aceptadas: number
  corregidas: number
  escaladas: number
  /** Carteras con la cartola retenida por una excepción abierta. */
  retenidas: number
  carteras: number
}

/** Conteos por firma con la sesión encima (los usa /bpo/riesgos para el bosque de clientes). */
export function resumenQA(firmaId: string, decisiones: Decisiones, ajustes: Ajustes): ResumenQA {
  const porPestana = { pre: 0, ren: 0, pos: 0 } as Record<Pestana, number>
  const ret = new Set<string>()
  let aceptadas = 0
  let corregidas = 0
  let escaladas = 0
  for (const t of PESTANAS)
    for (const x of excepciones([firmaId], t, decisiones, ajustes)) {
      if (ABIERTAS.includes(x.estado)) {
        porPestana[t]++
        for (const c of x.carts) ret.add(c[0])
      }
      if (x.estado === 'jus') aceptadas++
      if (x.estado === 'fix') corregidas++
      if (x.estado === 'esc') escaladas++
    }
  return {
    firmaId,
    abiertas: porPestana.pre + porPestana.ren + porPestana.pos,
    porPestana,
    aceptadas,
    corregidas,
    escaladas,
    retenidas: ret.size,
    carteras: qaDe(firmaId).carteras,
  }
}

/**
 * Decide varias excepciones a la vez (p. ej. aceptar con justificación todas las abiertas del filtro) en una sola
 * acción: un aviso y un «Deshacer» que devuelve cada una a lo que tenía antes.
 */
export function decidirVarias(gids: readonly string[], valor: DecisionQA, texto: string, detalle?: string) {
  const antes = new Map(gids.map((g) => [g, DECISIONES_QA.get(g)]))
  return hacer({
    texto,
    ...(detalle ? { detalle } : {}),
    clave: DECISIONES_QA.clave,
    aplicar: () => escribirSesion(DECISIONES_QA.clave, { ...DECISIONES_QA.todos(), ...Object.fromEntries(gids.map((g) => [g, valor])) }),
    deshacer: () => {
      const sig: Record<string, DecisionQA> = { ...DECISIONES_QA.todos() }
      for (const [g, v] of antes) {
        if (v === undefined) delete sig[g]
        else sig[g] = v
      }
      escribirSesion(DECISIONES_QA.clave, Object.keys(sig).length ? sig : undefined)
    },
  })
}
