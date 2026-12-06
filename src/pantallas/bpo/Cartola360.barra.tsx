// Partes de la barra superior de /bpo/cartola360 que dependen del cliente elegido (SelectorClienteBpo): migas,
// grupos del buscador y «Por aprobar». Los datos salen de ./Cartola360.barra.datos.ts. Un resultado de otra firma
// abre la página ya en esa firma (abrirEnFirma); uno de la firma activa deja elegido ese cliente y navega.
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { abrirEnFirma } from '@/comp/firma-bpo'
import { useClienteBpo } from '@/datos/cliente-bpo'
import { FIRMA_ACTIVA } from '@/datos/firma-activa'
import { barraCartola360, type ResultadoBarra } from './Cartola360.barra.datos'

function useBarra() {
  const [elegido, elegir] = useClienteBpo()
  const navegar = useNavigate()
  const barra = useMemo(() => barraCartola360(elegido), [elegido])
  const abrir = (r: ResultadoBarra) => (e: React.MouseEvent) => {
    e.preventDefault()
    if (r.firmaId !== FIRMA_ACTIVA) return abrirEnFirma(r.firmaId, r.ruta)
    elegir(r.firmaId)
    navegar(r.ruta)
  }
  return { barra, abrir }
}

export function MigasCartola360() {
  const { barra } = useBarra()
  return (
    <div className="crumbs gx">
      {`Equipo › Carteras · ${barra.cliente} › `}
      <b>Cartola 360</b>
    </div>
  )
}

function Grupo({
  titulo,
  k,
  filas,
  abrir,
}: {
  titulo: string
  k: string
  filas: ResultadoBarra[]
  abrir: (r: ResultadoBarra) => (e: React.MouseEvent) => void
}) {
  if (!filas.length) return null
  return (
    <>
      <div className="gh">{titulo}</div>
      {filas.map((r) => (
        <a key={r.clave} className="gr" href={r.ruta} data-k={k} onClick={abrir(r)}>
          <b>{r.titulo}</b>
          <span>{r.sub}</span>
        </a>
      ))}
    </>
  )
}

/** Grupos «Cartolas», «Clientes» y «Archivos» del buscador, del cliente elegido. */
export function ResultadosCartola360() {
  const { barra, abrir } = useBarra()
  return (
    <>
      <Grupo titulo="Cartolas" k="cartolas" filas={barra.cartolas} abrir={abrir} />
      <Grupo titulo="Clientes" k="clientes familias" filas={barra.clientes} abrir={abrir} />
      <Grupo titulo="Archivos" k="archivos" filas={barra.archivos} abrir={abrir} />
    </>
  )
}

/** Botón y panel «Por aprobar» del cliente elegido. */
export function PorAprobarCartola360() {
  const { barra, abrir } = useBarra()
  const n = barra.porAprobar.length
  const que =
    n === 0
      ? 'Nada espera al Head del BPO'
      : `${n} ${n === 1 ? 'caso espera' : 'casos esperan'} al Head del BPO`
  return (
    <div className="gi gw">
      <button
        className="gl"
        type="button"
        aria-haspopup="menu"
        aria-expanded="false"
        aria-label={`Por aprobar, ${que}`}
      >
        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3.5 6.5h13v2.2a1.3 1.3 0 0 0 0 2.6v2.2h-13v-2.2a1.3 1.3 0 0 0 0-2.6z" />
          <path d="M8.5 7.2v5.6" />
        </svg>
        {n ? <span className="gb">{n}</span> : null}
      </button>
      <div className="gp gp-R gp-w" role="menu">
        <span className="gp-h">
          <b>Por aprobar</b>
          <em>{que}</em>
        </span>
        {n ? (
          <div className="gp-list">
            {barra.porAprobar.slice(0, 5).map((r) => (
              <a key={r.clave} className="gp-s" role="menuitem" href={r.ruta} onClick={abrir(r)}>
                <b>{r.titulo}</b>
                <span>{r.sub}</span>
              </a>
            ))}
          </div>
        ) : null}
        <a className="gp-cta" role="menuitem" href="/bpo/main">
          Abrir mi día
        </a>
        <span className="gp-ft">Corte 30-11-2026 · {barra.cliente}</span>
      </div>
    </div>
  )
}
