// Origen: Head.dc.html (H1 · Head o socio · Hoy). Fase 2: las cifras salen de src/datos/vistas-head.ts (Quillay Patrimonial);
// la pantalla no calcula. Los patrimonios van por moneda, nunca sumados entre monedas.
import { useState } from 'react'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { CambiarOrganizacion } from './BarraCliente'
import EstadoAccion from '@/comp/EstadoAccion'
import { CIERRES_PUBLICADOS, haceCuanto, idEnFirma, useAhora, useMapa } from '@/comp/sesion'
import { firmaActiva } from '@/datos/firma-seleccion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { CORTE } from '@/datos/vistas'
import {
  MONEDAS,
  aprobacionCierre,
  clientesAMirar,
  composicion,
  familiasBuscador,
  fraseClientesAMirar,
  graficoPatrimonio,
  operacion,
  rotuloPie,
  sesion,
  tablaClientes,
  tablaRentabilidad,
  titular,
  type CifraMM,
  type Moneda,
} from '@/datos/vistas-head'
import { anchoBarra, fecha } from '@/varenne/formato'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Head.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]
const ROTULO_MUTED = { font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' } as const
const SUBTITULO_GRUPO = { font: '500 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)', marginBottom: '6px' } as const
const ROJO = { color: 'var(--err)' } as const

/** Celda numérica en MM: lleva la cifra exacta en millones (data-m) para el interruptor MM de la barra. */
function CeldaMM({ c, negativo = false }: { c: CifraMM; negativo?: boolean }) {
  return (
    <span role="cell" className="n" data-m={c.m || undefined} style={negativo ? ROJO : undefined}>
      {c.texto}
    </span>
  )
}

export default function Head() {
  const [moneda, setMoneda] = useState<Moneda>(MONEDAS[0] ?? 'CLP')
  const fechaCorte = fecha(CORTE)
  const yo = sesion()
  const familias = familiasBuscador()
  const tit = titular()
  const aprobacion = aprobacionCierre()
  // «Aprobar y publicar» queda en la sesión (con Deshacer): el panel pasa a «Publicado» y el contador de la barra baja.
  const publicaciones = useMapa(CIERRES_PUBLICADOS)
  const ahora = useAhora()
  const clavePub = aprobacion ? idEnFirma(firmaActiva(), aprobacion.corrida) : ''
  const publicado = aprobacion ? publicaciones[clavePub] : undefined
  const porAprobar = aprobacion && !publicado ? 1 : 0
  const publicar = () => {
    if (!aprobacion) return
    CIERRES_PUBLICADOS.hacer(
      clavePub,
      { corrida: aprobacion.corrida, mes: aprobacion.mes, personaId: USUARIO_ID, en: Date.now() },
      `Cierre de ${aprobacion.mes} publicado`,
      { detalle: `${aprobacion.cifras} · las familias lo ven en su cartola`, textoDeshecho: `Publicación del cierre de ${aprobacion.mes} anulada` },
    )
  }
  const grafico = graficoPatrimonio(moneda)
  const rent = tablaRentabilidad(moneda)
  const comp = composicion(moneda)
  const clientes = tablaClientes(moneda)
  const aMirar = clientesAMirar()
  const op = operacion()
  const signoClase = (negativo: boolean) => (negativo ? ROJO : undefined)
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="app dense gnav" style={{ minHeight: '1100px' }}>
        <div className="app-main">
          <div className="gbar">
            <div className="gb-l">
              <MenuCliente />
            </div>
            <MigasCliente />
            <i className="gsp" />
            <div className="gb-r gx-keep">
              <div className="gi gask">
                <a
                  className="gdp gask-b"
                  href="/cliente/home"
                  aria-label="Ask varenne: pregúntale a varenne"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" />
                    <circle className="d" cx="10" cy="8.5" r="1.1" />
                  </svg>
                  <span>Ask varenne</span>
                </a>
              </div>
              <div className="gi gs">
                <label className="gl" htmlFor="gq" aria-label="Buscar">
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="9" cy="9" r="5" />
                    <path d="M13 13l3.5 3.5" />
                  </svg>
                </label>
                <input
                  id="gq"
                  className="gq"
                  type="search"
                  placeholder="Buscar pantalla, cliente o mensaje"
                  autoComplete="off"
                  aria-label="Buscar pantalla, cliente o mensaje"
                />
                <kbd className="gk">esc</kbd>
                <div className="gres" role="listbox" aria-label="Resultados">
                  <PaletaPantallas />
                  <div className="gh">Clientes</div>
                  {familias.map((f) => (
                    <a className="gr" href="/cliente/carteras" data-k="clientes" key={f.id}>
                      <b>{f.nombre}</b>
                      <span>Cliente</span>
                    </a>
                  ))}
                  <div className="gnone" hidden>
                    Sin resultados. Prueba con un cliente o una pantalla.
                  </div>
                  <div className="gres-f">{rotuloPie()}</div>
                </div>
              </div>
              <div className="gi gmore">
                <button
                  className="gl"
                  type="button"
                  data-vk-more="1"
                  aria-haspopup="true"
                  aria-expanded="false"
                  aria-controls="gmo"
                  aria-label="Más controles"
                  title="Más"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="5" cy="10" r="1.2" />
                    <circle cx="10" cy="10" r="1.2" />
                    <circle cx="15" cy="10" r="1.2" />
                  </svg>
                </button>
              </div>
              <div className="gmo" id="gmo" role="group" aria-label="Más controles">
                <div className="gun" data-vk-un-host="1" />
                <div className="gi gdt" data-vk-fb-host="1" data-vk-fb-skip="cli por cus ccy" />
                <div className="gi gnt" data-vk-notes-host="1" />
                <div className="gi gxp">
                  <button
                    className="gl"
                    type="button"
                    data-vk-pgx="1"
                    aria-haspopup="menu"
                    aria-expanded="false"
                    aria-label="Exportar esta pantalla"
                    title="Exportar"
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M10 3.5v9M6.5 9l3.5 3.5L13.5 9M4 15.5h12" />
                    </svg>
                  </button>
                </div>
                <div className="gi gwd">
                  <button
                    className="gl"
                    type="button"
                    data-vk-wide-t="1"
                    aria-pressed="false"
                    aria-label="Pantalla completa (E)"
                    title="Pantalla completa"
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                    </svg>
                  </button>
                </div>
                <div className="gi gw">
                  <button
                    className="gl"
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded="false"
                    aria-label={porAprobar ? 'Aprobaciones, 1 por aprobar' : 'Aprobaciones, ninguna por aprobar'}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="10" cy="10" r="6.5" />
                      <path d="M7.2 10l2 2 3.6-4" />
                    </svg>
                    {porAprobar ? <span className="gb">1</span> : null}
                  </button>
                  <div className="gp gp-R gp-w" role="menu">
                    <span className="gp-h">
                      <b>Aprobaciones</b>
                      <em>{porAprobar ? '1 por aprobar' : 'Ninguna por aprobar'}</em>
                    </span>
                    <div className="gp-list">
                      {aprobacion && (
                        <span className="gp-s">
                          <b>{aprobacion.menuTitulo}</b>
                          <span>{publicado ? `Publicado por ti ${haceCuanto(publicado.en, ahora)}` : aprobacion.menuDetalle}</span>
                        </span>
                      )}
                    </div>
                    <a className="gp-cta" role="menuitem" href="#aprobaciones">
                      Abrir aprobaciones
                    </a>
                    <span className="gp-ft">Datos al corte {fechaCorte}</span>
                  </div>
                </div>
              </div>
              <div className="gi gav">
                <button
                  className="gl"
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label={`${yo.iniciales} · ${yo.nombre} · menú de tu cuenta`}
                >
                  <span className="gm">{yo.iniciales}</span>
                </button>
                <div className="gp gp-R" role="menu">
                  <div className="gp-top">
                    <span className="gp-h">
                      <b>{yo.nombre}</b>
                    </span>
                    <span className="gp-d">{yo.funcion}.</span>
                  </div>
                  <div className="gp-list">
                    <a className="gp-s" role="menuitem" href="/cliente/ajustes">
                      <b>Ajustes</b>
                      <span>Tu cuenta, avisos, idioma y seguridad.</span>
                    </a>
                    <a className="gp-s" role="menuitem" href="/cliente/ajustes">
                      <b>Apariencia</b>
                      <span>Tu color. Se aplica en todas las pantallas.</span>
                    </a>
                    <button className="gp-s" type="button" role="menuitem" data-vk-keys="1">
                      <b>Atajos de teclado</b>
                      <span>⌘K buscar · E expandir · ? ver todos</span>
                    </button>
                    <a className="gp-s" role="menuitem" href="/cliente/clisolic">
                      <b>Ayuda</b>
                      <span>Guías y contacto con el equipo de varenne.</span>
                    </a>
                    <CambiarOrganizacion />
                    <button
                      className="gp-s gp-out"
                      type="button"
                      role="menuitem"
                      data-vk-logout="1"
                    >
                      <b>Cerrar sesión</b>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>{' '}
          <div className="content" style={{ gap: '20px' }} data-vk-cur={moneda}>
            <div className="page-head" style={{ alignItems: 'center' }}>
              <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
                <h1 style={{ margin: '0', font: '400 24px/1.33 var(--font-sans)', letterSpacing: '-0.24px' }}>{`${tit.titulo} ${fraseClientesAMirar(aMirar.length)}`}</h1>{' '}
                <div style={ROTULO_MUTED}>{tit.subtitulo}</div>
              </div>{' '}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div role="group" aria-label="Moneda de los detalles" style={{ display: 'flex', gap: '8px' }}>
                  {MONEDAS.map((m) => (
                    <button
                      key={m}
                      className="select-pill moneda-pill"
                      type="button"
                      aria-pressed={m === moneda}
                      onClick={() => setMoneda(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>{' '}
                <button
                  data-vk-pgx="1"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  className="btn btn-secondary"
                  type="button"
                >
                  Exportar
                </button>
              </div>
            </div>{' '}
            {aprobacion && (
              <section
                id="aprobaciones"
                className="panel head-firma"
                style={{
                  padding: '16px 20px',
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: '16px',
                  alignItems: 'center',
                  background: 'var(--surface-1)',
                  border: '0',
                }}
                aria-label={publicado ? 'Cierre publicado' : 'Esperan tu firma'}
              >
                {publicado ? <EstadoAccion texto="Publicado" en={publicado.en} tono="c-ok" /> : <span className="chip c-wait">Espera tu firma</span>}{' '}
                <div style={{ display: 'grid', gap: '2px', minWidth: '0' }}>
                  <span style={{ font: '500 14px/1.3 var(--font-sans)' }}>
                    {publicado ? `Cierre de ${aprobacion.mes} publicado · ${aprobacion.cifras}` : aprobacion.titulo}
                  </span>{' '}
                  <span style={ROTULO_MUTED}>
                    {publicado
                      ? `Lo aprobaste y publicaste ${haceCuanto(publicado.en, ahora)} · corrida ${aprobacion.corrida} · las familias lo ven en su cartola`
                      : aprobacion.detalle}
                  </span>
                </div>{' '}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <a className="btn btn-secondary" href="/cliente/cartola">
                    Ver el cierre
                  </a>
                  {publicado ? null : (
                    <button className="btn btn-accent" type="button" onClick={publicar}>
                      Aprobar y publicar
                    </button>
                  )}
                </div>
              </section>
            )}{' '}
            <div
              className="head-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
                gap: '24px',
                alignItems: 'start',
              }}
            >
              <div style={{ display: 'grid', gap: '20px' }}>
                <section className="panel" style={{ padding: '20px', display: 'grid', gap: '12px' }} aria-labelledby="t-aum" data-vk-nounit="1">
                  {grafico ? (
                    <>
                      <div className="hd">
                        <h2 id="t-aum">{grafico.titulo}</h2>
                        <span>{grafico.rotulo}</span>
                      </div>{' '}
                      <svg
                        className="ch"
                        viewBox="0 0 760 240"
                        role="img"
                        aria-label={grafico.etiquetaAria}
                        style={{ width: '100%', height: 'auto' }}
                      >
                        {[20, 60, 100, 140].map((y) => (
                          <line key={y} className="grid" x1="56" y1={y} x2="740" y2={y} />
                        ))}
                        <text x="0" y="24">
                          {grafico.ejeSuperior}
                        </text>
                        <text x="0" y="144">
                          {grafico.ejeInferior}
                        </text>
                        <path className="area" d={grafico.area} />
                        <path className="focus" d={grafico.linea} />
                        <circle cx={grafico.ultimo.x} cy={grafico.ultimo.y} r="4" style={{ fill: 'var(--p-d-1)' }} />
                        <text className="v" x={grafico.ultimo.x + 4} y={Math.max(10, grafico.ultimo.y - 8)} textAnchor="end">
                          {grafico.ultimo.etiqueta}
                        </text>
                        <line className="grid" x1="56" y1="200" x2="740" y2="200" style={{ stroke: 'var(--line-2)' }} />
                        {grafico.barras.map((b, i) => (
                          <rect key={i} className={b.clase} x={b.x} y={b.y} width="9" height={b.alto} rx="2">
                            <title>{b.titulo}</title>
                          </rect>
                        ))}
                        {grafico.avisoBarras && (
                          <text x="56" y="192">
                            {grafico.avisoBarras}
                          </text>
                        )}
                        {grafico.meses.map((m, i) => (
                          <text key={i} x={m.x} y="228">
                            {m.etiqueta}
                          </text>
                        ))}
                      </svg>{' '}
                      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', ...ROTULO_MUTED }}>
                        <span>
                          <span className="pc-dot" style={{ background: 'var(--p-d-1)' }} />
                          Aportes netos (captación)
                        </span>
                        <span>
                          <span className="pc-dot" style={{ background: 'var(--chart-gray-2)' }} />
                          Efecto de mercado (resultado)
                        </span>
                        <span>
                          <span className="pc-dot err" />
                          Negativo
                        </span>
                        <span style={{ marginLeft: 'auto' }}>{grafico.resumenMes}</span>
                      </div>
                    </>
                  ) : (
                    <div className="hd">
                      <h2 id="t-aum">Todavía no hay un cierre que mostrar en {moneda}</h2>
                    </div>
                  )}
                </section>{' '}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="head-dos">
                  <section className="panel" style={{ padding: '20px', display: 'grid', gap: '12px', minWidth: 0 }} aria-labelledby="t-rent">
                    <div className="hd">
                      <h2 id="t-rent">{rent.titulo}</h2>
                      <span>{rent.cuenta}</span>
                    </div>{' '}
                    <div className="tbl-scroll" style={{ '--tbl-h': '400px' }}>
                      <div className="vk-w" data-vk-w="ux-head-1" key={`rent-${moneda}`}>
                        <div className="vk-tt" data-vk-for="ux-head-1" />
                        <div
                          className="vxt vxt-rent"
                          style={{ '--n': '5' }}
                          data-vk="ux-head-1"
                          data-vk-name={rent.titulo}
                          data-vk-h=".vxt-h"
                          data-vk-r=".vxt-r:not(.vxt-h):not(.vxt-t)"
                          role="table"
                          aria-label={rent.titulo}
                        >
                          <div className="vxt-r vxt-h" role="row">
                            <span role="columnheader">Cartera y perfil</span>
                            <span role="columnheader" className="n">
                              {rent.columnaMes}
                            </span>
                            <span role="columnheader" className="n">
                              Referencia
                            </span>
                            <span role="columnheader" className="n">
                              Brecha, pts
                            </span>
                            <span role="columnheader" className="n">
                              {rent.encabezadoPatrimonio}
                            </span>
                          </div>
                          {rent.filas.map((f) => (
                            <div className="vxt-r" role="row" key={f.id}>
                              <span role="cell" style={{ display: 'grid', gap: '2px', minWidth: 0 }}>
                                <span>{f.cartera}</span>
                                <span className="sub" style={ROTULO_MUTED}>
                                  {f.perfil}
                                </span>
                              </span>
                              <span role="cell" className="n" style={signoClase(f.twrMesNegativo)} title={f.nota ?? undefined}>
                                {f.twrMes}
                              </span>
                              <span role="cell" className="n">
                                {f.referencia}
                              </span>
                              <span role="cell" className="n" style={signoClase(f.brechaNegativa)}>
                                {f.brecha}
                              </span>
                              <CeldaMM c={f.patrimonio} />
                            </div>
                          ))}
                          {rent.total && (
                            <div className="vxt-r vxt-t" role="row">
                              <span role="cell">Consolidado</span>
                              <span role="cell" className="n" style={signoClase(rent.total.twrMesNegativo)}>
                                {rent.total.twrMes}
                              </span>
                              <span role="cell" className="n">
                                {rent.total.referencia}
                              </span>
                              <span role="cell" className="n" style={signoClase(rent.total.brechaNegativa)}>
                                {rent.total.brecha}
                              </span>
                              <CeldaMM c={rent.total.patrimonio} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>{' '}
                    <span style={ROTULO_MUTED}>{rent.nota}</span>
                  </section>{' '}
                  <section className="panel" style={{ padding: '20px', display: 'grid', gap: '12px', minWidth: 0 }} aria-labelledby="t-comp">
                    <div className="hd">
                      <h2 id="t-comp">{comp ? comp.titulo : `Todavía no hay un cierre que mostrar en ${moneda}`}</h2>
                    </div>{' '}
                    {comp && (
                      <div style={{ display: 'grid', gap: '14px' }}>
                        {comp.grupos.map((g) => (
                          <div key={g.titulo}>
                            <div style={SUBTITULO_GRUPO}>{g.titulo}</div>
                            <div className="alloc">
                              {g.items.map((it) => (
                                <div key={it.etiqueta} style={{ '--w': anchoBarra(it.ancho) }} className={it.pequeno ? 'small' : undefined}>
                                  <span className="lbl">
                                    {`${it.etiqueta} `}
                                    <b>{it.peso}</b>
                                  </span>
                                  <span className="bar" style={{ '--c': it.color }} />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                        <span className="alloc-note">
                          {comp.nota} {comp.rotulo}
                        </span>
                      </div>
                    )}
                  </section>
                </div>{' '}
                <section className="panel" style={{ padding: '20px', display: 'grid', gap: '12px' }} aria-labelledby="t-cli">
                  <div className="hd">
                    <h2 id="t-cli">{clientes.titulo}</h2>
                    <span>{clientes.rotulo}</span>
                  </div>{' '}
                  <div className="tbl-scroll" style={{ '--tbl-h': '440px' }}>
                    <div className="vk-w" data-vk-w="ux-head-2" key={`cli-${moneda}`}>
                      <div className="vk-tt" data-vk-for="ux-head-2" />
                      <div
                        className="vxt vxt-cli"
                        style={{ '--n': '7', minWidth: '820px' }}
                        data-vk="ux-head-2"
                        data-vk-name={clientes.titulo}
                        data-vk-h=".vxt-h"
                        data-vk-r=".vxt-r:not(.vxt-h):not(.vxt-t)"
                        role="table"
                        aria-label={clientes.titulo}
                      >
                        <div className="vxt-r vxt-h" role="row">
                          <span role="columnheader">Cliente</span>
                          <span role="columnheader">Perfil</span>
                          <span role="columnheader" className="n">
                            {clientes.encabezadoPatrimonio}
                          </span>
                          <span role="columnheader" className="n">
                            Peso
                          </span>
                          <span role="columnheader" className="n">
                            {clientes.encabezadoResultado}
                          </span>
                          <span role="columnheader" className="n">
                            {clientes.encabezadoAportes}
                          </span>
                          <span role="columnheader">Cierre nov</span>
                        </div>
                        {clientes.filas.map((f) => (
                          <div className="vxt-r" role="row" key={f.id}>
                            <span role="cell">{f.nombre}</span>
                            <span role="cell">{f.perfiles}</span>
                            <CeldaMM c={f.patrimonio} />
                            <span role="cell" className="n">
                              {f.peso}
                            </span>
                            <CeldaMM c={f.resultado} negativo={f.resultadoNegativo} />
                            <CeldaMM c={f.aportes} negativo={f.aportesNegativo} />
                            <span role="cell">
                              <span className={`chip ${f.cierre.clase}`.trim()}>{f.cierre.texto}</span>
                            </span>
                          </div>
                        ))}
                        {clientes.total && (
                          <div className="vxt-r vxt-t" role="row">
                            <span role="cell">{`Total en ${moneda}`}</span>
                            <span role="cell" />
                            <CeldaMM c={clientes.total.patrimonio} />
                            <span role="cell" className="n">
                              {clientes.total.peso}
                            </span>
                            <CeldaMM c={clientes.total.resultado} />
                            <CeldaMM c={clientes.total.aportes} />
                            <span role="cell" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </div>{' '}
              <div style={{ display: 'grid', gap: '20px' }}>
                <section className="panel" style={{ padding: '20px', display: 'grid', gap: '4px' }} aria-labelledby="t-watch">
                  <div className="hd" style={{ marginBottom: '8px' }}>
                    <h2 id="t-watch">Clientes a mirar</h2>
                    <span>{aMirar.length}</span>
                  </div>{' '}
                  {aMirar.length === 0 && <span style={ROTULO_MUTED}>Ninguna familia con diferencias ni preguntas abiertas</span>}
                  {aMirar.map((c, i) => (
                    <a
                      className="watch"
                      href="/cliente/carteras"
                      key={c.familiaId}
                      style={i === aMirar.length - 1 ? { borderBottom: '0' } : undefined}
                    >
                      <span className="t">
                        <span>{c.nombre}</span>
                        <span className="vk-chips">
                          {c.chips.map((ch) => (
                            <span className={`chip ${ch.clase}`.trim()} key={ch.texto}>
                              {ch.texto}
                            </span>
                          ))}
                        </span>
                      </span>
                      <span className="c">{c.detalle}</span>
                    </a>
                  ))}
                  {aMirar.length > 0 && <span style={{ ...ROTULO_MUTED, marginTop: '8px' }}>Al corte {fechaCorte}</span>}
                </section>{' '}
                <section className="panel" style={{ padding: '20px', display: 'grid', gap: '4px' }} aria-labelledby="t-op">
                  <div className="hd" style={{ marginBottom: '8px' }}>
                    <h2 id="t-op">{op.titulo}</h2>
                    <a href="/cliente/main" style={{ font: '500 14px/1.43 var(--font-sans)', textDecoration: 'none' }}>
                      Ver el detalle
                    </a>
                  </div>{' '}
                  <div className="oprow">
                    <span>{op.entregas.etiqueta}</span>
                    <span className="n">{op.entregas.valor}</span>
                    <span
                      style={{
                        gridColumn: '1 / -1',
                        font: '400 12px/1.33 var(--font-sans)',
                        color: 'var(--fg-muted)',
                        marginTop: '-6px',
                      }}
                    >
                      {op.entregas.detalle}
                    </span>
                  </div>{' '}
                  {op.filas.map((f, i) => (
                    <div className="oprow" key={f.etiqueta} style={i === op.filas.length - 1 ? { borderBottom: '0' } : undefined}>
                      <span>
                        {f.punto && <span className={`pc-dot ${f.punto}`} />}
                        {f.etiqueta}
                      </span>
                      <span className="n">{f.n}</span>
                    </div>
                  ))}
                  <span style={{ ...ROTULO_MUTED, marginTop: '8px' }}>{op.rotulo}</span>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
