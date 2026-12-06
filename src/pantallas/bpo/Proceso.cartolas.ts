// Proceso del día · «Por cartola» con lo hecho en la sesión. Superpone a las filas de la firma activa lo que el equipo
// hizo en esta sesión y que otras pantallas escriben (solo lectura de src/comp/sesion.ts):
//   RESOLUCIONES_CASO  → casos justificados, con tarea o escalados (mueve la cartola entre pestañas)
//   CARTOLAS_BPO       → cartola liberada o escalada desde su slide
//   ENVIOS_VALORIZACION→ cartolas enviadas a valorización (paso 4)
//   CIERRES_PUBLICADOS → cierre publicado por el Head en la firma
//   ENVIOS_CARTOLA     → cartola enviada a la familia desde /cliente/cartola
// Puro: recibe los datos de la firma y los mapas ya filtrados por firma (ids locales).
import { haceCuanto, type EnvioCartola, type EnvioValorizacion, type EstadoCartola, type PublicacionCierre } from '@/comp/sesion'
import { rotuloResolucion } from '@/datos/cola-sesion'
import type { DatosApex, EstadoItem } from '@/varenne/tipos'
import type { FilaCartola } from './Main.datos'
import { estadoDe, type ResolPorCodigo } from './Proceso.firmas'

type Tono = FilaCartola['pipe'][number]

export interface SesionCartolas {
  res: ResolPorCodigo
  /** Estado de la slide por id local de cuenta-día. */
  cartolas: Readonly<Record<string, EstadoCartola>>
  envio?: EnvioValorizacion
  publicado?: PublicacionCierre
  /** Envíos de cartola a la familia de esta firma. */
  enviadas: readonly EnvioCartola[]
  ahora: number
  /** Persona de la sesión: sus acciones se firman «Tú». */
  sesion: string
}

const ESPERA = new Set<EstadoItem>(['esperando_cliente', 'esperando_aprobacion'])
/** Etapas del flujo: recibida · validada · homologada · cuadrada · valorizada · liberada. */
const CUADRADA = 3
const VALORIZADA = 4
const LIBERADA = 5

const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`

/** Mapas de la sesión con clave «firmaId/x» → ids locales de esa firma. */
export function deFirma<T>(mapa: Readonly<Record<string, T>>, firmaId: string): Record<string, T> {
  const pre = `${firmaId}/`
  const out: Record<string, T> = {}
  for (const [k, v] of Object.entries(mapa)) if (k.startsWith(pre)) out[k.slice(pre.length)] = v
  return out
}

export function cartolasConSesion<T extends FilaCartola & { pr: 1 | 2 | 3 }>(
  d: DatosApex,
  filas: readonly T[],
  s: SesionCartolas,
): T[] {
  const quien = (id: string): string => (id === s.sesion ? 'Tú' : (d.personas.find((p) => p.id === id)?.nombre ?? id))
  const hace = (en: number): string => haceCuanto(en, s.ahora)
  const out = filas.map((r): T => {
    const cd = d.cuentasDia.find((c) => c.id === r.id)
    if (!cd) return r
    const items = d.cola.filter((i) => cd.itemIds.includes(i.codigo))
    const resueltos = items.filter((i) => s.res[i.codigo])
    const c = s.cartolas[r.id]
    const enviadaVal = s.envio?.cartolas.includes(r.id) ?? false
    const aFamilia = s.enviadas
      .filter((e) => e.alcance === `familia:${cd.familiaId}` || e.alcance === `cartera:${cd.carteraId}`)
      .sort((a, b) => b.en - a.en)[0]
    const toca = resueltos.length > 0 || !!c || enviadaVal || !!s.publicado || !!aFamilia
    if (!toca) return r

    let tab = r.tab
    const pipe: Tono[] = [...r.pipe]
    const notas: string[] = []
    let who = r.who
    let j = r.j

    if (resueltos.length > 0) {
      const ab = items.filter((i) => estadoDe(i, s.res) !== 'resuelto')
      tab = ab.length === 0 ? 'lib' : ab.every((i) => ESPERA.has(estadoDe(i, s.res))) ? 'esp' : 'res'
      if (ab.length === 0) pipe[CUADRADA] = 'ok'
      j = ab.length === 0 ? 'sin ítems abiertos' : plural(ab.length, 'ítem abierto', 'ítems abiertos')
      const ult = resueltos.map((i) => s.res[i.codigo]!).sort((a, b) => b.en - a.en)[0]!
      notas.push(`${rotuloResolucion(ult)} por ${quien(ult.personaId)} · ${hace(ult.en)}`)
      who = quien(ult.personaId)
    }
    if (c?.rel) {
      // Liberar desde la slide da por explicadas las etapas previas a la valorización.
      tab = 'lib'
      for (let i = 0; i <= CUADRADA; i++) pipe[i] = 'ok'
      pipe[LIBERADA] = 'ok'
      j = 'sin ítems pendientes'
      notas.push(`Liberada por ${quien(c.rel.personaId)} · ${hace(c.rel.en)}`)
      who = quien(c.rel.personaId)
    } else if (c?.esc) {
      tab = 'esp'
      pipe[CUADRADA] = 'warn'
      notas.push(`Escalada al supervisor por ${quien(c.esc.personaId)} · ${hace(c.esc.en)}`)
      who = quien(c.esc.personaId)
    } else if (c && (c.ap || c.add || c.dev)) {
      const n = Object.keys(c.ap ?? {}).length + (c.add?.length ?? 0)
      if (n > 0) notas.push(`${plural(n, 'justificación aprobada', 'justificaciones aprobadas')} en la slide`)
      const dv = Object.keys(c.dev ?? {}).length
      if (dv > 0) notas.push(plural(dv, 'justificación devuelta', 'justificaciones devueltas'))
    }
    if (enviadaVal && s.envio) {
      pipe[VALORIZADA] = pipe[VALORIZADA] === 'ok' ? 'ok' : 'run'
      notas.push(`Enviada a valorización · ${hace(s.envio.en)}`)
    }
    if (s.publicado && tab === 'lib') {
      for (let i = 0; i < pipe.length; i++) pipe[i] = 'ok'
      notas.push(`Publicada en el cierre de ${s.publicado.mes} · ${hace(s.publicado.en)}`)
    }
    if (aFamilia) notas.push(`Cartola enviada a la familia · ${hace(aFamilia.en)}`)

    return {
      ...r,
      tab,
      pipe,
      who,
      j: notas.length ? `${j} · ${notas.join(' · ')}` : j,
      pr: tab === 'lib' ? 3 : r.pr,
      vCls: tab === 'lib' ? '' : r.vCls,
    }
  })
  return out.sort(
    (a, b) =>
      Number(a.tab === 'lib') - Number(b.tab === 'lib') || a.pr - b.pr || (a.v < b.v ? -1 : a.v > b.v ? 1 : 0),
  )
}
