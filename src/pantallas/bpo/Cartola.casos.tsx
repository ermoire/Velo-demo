// /bpo/cartola sin caso abierto: la lista de cartolas por trabajar del corte. Con «Todos los clientes», las 4 firmas
// (el bosque); con un cliente, sus casos. Con un caso abierto (`franja`), una franja sobre la slide para volver a la
// lista o al bosque. Lo hecho en la sesión (liberada, escalada…) se lee de CARTOLAS_BPO.
import { useNavigate, useSearchParams } from 'react-router-dom'
import BosqueBpo, { type EstadoFila } from '@/comp/BosqueBpo'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { abrirEnFirma, type FirmaBpo } from '@/comp/firma-bpo'
import { CARTOLAS_BPO, haceCuanto, useAhora, useMapa, type EstadoCartola } from '@/comp/sesion'
import { TODAS, useClienteBpo } from '@/datos/cliente-bpo'
import type { CasoBosque } from '@/datos/bosque-bpo'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import { claveCartola } from './Cartola.sesion'

const hojas = [hVkTokens, hVkComponents]

/** Estado de la sesión de un caso, para la columna «En la sesión». */
export function estadoSesion(s: EstadoCartola | undefined, ahora: number): EstadoFila | null {
  if (!s) return null
  if (s.rel) return { texto: `Liberada · ${haceCuanto(s.rel.en, ahora)}`, tono: 'ok' }
  if (s.esc) return { texto: `Escalada · ${haceCuanto(s.esc.en, ahora)}`, tono: 'warn' }
  const n = Object.keys(s.ap ?? {}).length + (s.add?.length ?? 0)
  const d = Object.keys(s.dev ?? {}).length
  if (n + d === 0) return s.resp ? { texto: `Reasignada · ${haceCuanto(s.resp.en, ahora)}`, tono: 'mut' } : null
  return { texto: [n ? `${n} ${n === 1 ? 'aplicada' : 'aplicadas'}` : '', d ? `${d} ${d === 1 ? 'devuelta' : 'devueltas'}` : ''].filter(Boolean).join(' · '), tono: d ? 'err' : 'mut' }
}

export default function CasosBpo({ firma, franja = false }: { firma: FirmaBpo; franja?: boolean }) {
  const [, setQs] = useSearchParams()
  const navegar = useNavigate()
  const [, elegir] = useClienteBpo()
  const casos = useMapa(CARTOLAS_BPO)
  const ahora = useAhora()

  if (franja)
    return (
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', padding: '10px clamp(16px, 3vw, 32px)', borderBottom: '1px solid var(--line, #e5e5e5)', fontSize: 14 }}>
        <span style={{ color: 'var(--fg-muted)' }}>Cliente</span>
        <b style={{ fontWeight: 500 }}>{firma.nombre}</b>
        <span style={{ flex: 1 }} />
        <button className="btn btn-secondary tk-sm" type="button" onClick={() => (firma.todas ? navegar('/bpo/cartola') : setQs((q) => (q.delete('cid'), q)))}>
          {firma.todas ? 'Casos de los 4 clientes' : `Casos de ${firma.nombre}`}
        </button>
        {!firma.todas ? (
          <button
            className="btn btn-secondary tk-sm"
            type="button"
            onClick={() => {
              elegir(TODAS)
              navegar('/bpo/cartola')
            }}
          >
            Todos los clientes
          </button>
        ) : null}
      </div>
    )

  if (firma.cargando)
    return (
      <div className="bq-vacio" role="status" style={{ padding: 32 }}>
        Abriendo el cliente elegido…
      </div>
    )

  const abrir = (c: CasoBosque) => {
    if (c.firmaId === firma.firmaId) {
      if (!firma.todas) setQs((q) => (q.set('cid', c.id), q))
      else navegar(`/bpo/cartola?cid=${encodeURIComponent(c.id)}`)
    } else abrirEnFirma(c.firmaId, `/bpo/cartola?cid=${encodeURIComponent(c.id)}`)
  }
  return (
    <>
      <EstilosPantalla hojas={hojas} />
      <BosqueBpo
        modo="casos"
        pantalla="Slide de cartola"
        onFirma={(id) => (id === firma.firmaId ? elegir(id) : abrirEnFirma(id, '/bpo/cartola'))}
        onCaso={abrir}
        estadoCaso={(c) => estadoSesion(casos[claveCartola(c.id, c.firmaId)], ahora)}
      />
    </>
  )
}
