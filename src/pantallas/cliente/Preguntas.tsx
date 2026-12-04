// Origen: Preguntas.dc.html (G1 · Grow · Mensajes)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Preguntas.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Preguntas.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Preguntas.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Preguntas(props: any) {
  const dc_ = useDC(Component, props)
  const {
    autos,
    ch,
    chans,
    draft,
    goAuto,
    goCanales,
    onDraft,
    send,
    showAuto,
    showCanales,
    tAuto,
    tCanales,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="app dense gnav" style={{ minHeight: '980px' }}>
        <div className="app-main">
          <h1 className="sr-only vk-h1">Mensajes</h1>
          <div className="gbar">
            <div className="gb-l">
              <input type="checkbox" id="gmt" className="gmt" tabIndex={-1} aria-hidden="true" />
              <label
                className="gv"
                htmlFor="gmt"
                role="button"
                tabIndex={0}
                aria-label="Abrir el menú de varenne"
              >
                <img src="/recursos/wordmark-negro.svg" alt="varenne" />
                <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 8l4 4 4-4" />
                </svg>
              </label>
              <label className="gveil" htmlFor="gmt" aria-hidden="true" />
              <nav className="vk" aria-label="Menú principal">
                <div className="vk-list" style={{ '--y0': '277px' }}>
                  <i className="vk-dot" aria-hidden="true" />
                  <a
                    className="vk-r"
                    href="/cliente/insights"
                    data-i="0"
                    data-n="1"
                    style={{ '--i': '0' }}
                  >
                    <span className="vk-l">Insights</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/home"
                    data-i="1"
                    data-n="2"
                    style={{ '--i': '1' }}
                  >
                    <span className="vk-l">Ask varenne</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/cartola"
                    data-i="2"
                    data-n="3"
                    style={{ '--i': '2' }}
                  >
                    <span className="vk-l">Cartola 360</span>
                    <span className="vk-s vk-d">reporte completo</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/crm"
                    data-i="3"
                    data-n="4"
                    style={{ '--i': '3' }}
                  >
                    <span className="vk-l">CRM</span>
                    <span className="vk-s vk-d">en construcción</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/propuestas"
                    data-i="4"
                    data-n="5"
                    style={{ '--i': '4' }}
                  >
                    <span className="vk-l">Propuestas</span>
                    <span className="vk-s vk-d">en construcción</span>
                  </a>
                  <a
                    className="vk-r"
                    href="/cliente/cubo"
                    data-i="5"
                    data-n="6"
                    style={{ '--i': '5' }}
                  >
                    <span className="vk-l">Cubo</span>
                  </a>
                  <a
                    className="vk-r cur"
                    href="/cliente/preguntas"
                    data-i="6"
                    data-n="7"
                    style={{ '--i': '6' }}
                    aria-current="page"
                  >
                    <span className="vk-l">Mensajes</span>
                    <span className="vk-s">
                      <b>4</b>
                      {' sin responder'}
                    </span>
                  </a>
                </div>
                <div className="vk-f">
                  <a href="/cliente/ajustes">Ajustes</a>
                  <a href="#ayuda">Ayuda</a>
                  <span className="vk-h">Teclas 1 a 7 abren una opción</span>
                </div>
              </nav>
            </div>
            <div className="crumbs gx">
              <a href="/cliente/home" style={{ textDecoration: 'none' }}>
                Gerencial
              </a>
              {' › '}
              <b>Mensajes</b>
              {' › '}
              {ch?.name}
            </div>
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
                  <div className="gh">Pantallas</div>
                  <a className="gr" href="/cliente/insights" data-k="pantallas ir a">
                    <b>Insights</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/home" data-k="pantallas ir a">
                    <b>Ask varenne</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/cartola" data-k="pantallas ir a">
                    <b>Cartola 360</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="pantallas ir a">
                    <b>CRM</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/propuestas" data-k="pantallas ir a">
                    <b>Propuestas</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/cubo" data-k="pantallas ir a">
                    <b>Cubo</b>
                    <span>Pantalla</span>
                  </a>
                  <a className="gr" href="/cliente/preguntas" data-k="pantallas ir a">
                    <b>Mensajes</b>
                    <span>Pantalla</span>
                  </a>
                  <a
                    className="gr"
                    href="/cliente/ajustes"
                    data-k="pantallas ajustes apariencia color"
                  >
                    <b>Ajustes</b>
                    <span>Tu cuenta y tu color</span>
                  </a>
                  <div className="gh">Clientes</div>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Rojas</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Fundación Lirquén</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Aliaga</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Undurraga</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Inversiones Pehuén</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <div className="gh">Mensajes</div>
                  <a className="gr" href="/cliente/preguntas" data-k="mensajes">
                    <b>Familia Rojas</b>
                    <span>2 sin responder</span>
                  </a>
                  <a className="gr" href="/cliente/preguntas" data-k="mensajes">
                    <b>Familia Aliaga</b>
                    <span>1 pregunta pendiente</span>
                  </a>
                  <div className="gnone" hidden>
                    Sin resultados. Prueba con un cliente o una pantalla.
                  </div>
                  <div className="gres-f">Resultados de ejemplo · corte 21 sep 2026</div>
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
                    aria-label="Mensajes, 4 sin responder"
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M4 5.5h12v8H9.5L6 16v-2.5H4z" />
                    </svg>
                    <span className="gb">4</span>
                  </button>
                  <div className="gp gp-R gp-w" role="menu">
                    <span className="gp-h">
                      <b>Mensajes</b>
                      <em>4 sin responder</em>
                    </span>
                    <div className="gp-list">
                      <span className="gp-s">
                        <b>Familia Rojas</b>
                        <span>2 sin responder</span>
                      </span>
                      <span className="gp-s">
                        <b>Familia Aliaga</b>
                        <span>1 pregunta pendiente</span>
                      </span>
                      <span className="gp-s">
                        <b>Inversiones Pehuén</b>
                        <span>1 sin responder</span>
                      </span>
                    </div>
                    <a className="gp-cta" role="menuitem" href="/cliente/preguntas">
                      Abrir Mensajes
                    </a>
                    <span className="gp-ft">Datos de ejemplo · corte 21 sep 2026</span>
                  </div>
                </div>
              </div>
              <div className="gi gav">
                <button
                  className="gl"
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Macarena Vial · Gerencia · menú de tu cuenta"
                >
                  <span className="gm">MV</span>
                </button>
                <div className="gp gp-R" role="menu">
                  <div className="gp-top">
                    <span className="gp-h">
                      <b>Macarena Vial · Gerencia</b>
                    </span>
                    <span className="gp-d">
                      Sesión de ejemplo. Ves la firma completa y tus clientes.
                    </span>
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
                    <a className="gp-s" role="menuitem" href="#ayuda">
                      <b>Ayuda</b>
                      <span>Guías y contacto con el equipo de varenne.</span>
                    </a>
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
          <div className="ms">
            <aside className="ms-l">
              <div className="hd2">
                <b>Mensajes</b>
                <button className="icon-btn" type="button" aria-label="Nuevo canal">
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 5v10M5 10h10" />
                  </svg>
                </button>
              </div>{' '}
              <div className="ms-tabs">
                <button type="button" aria-pressed={tCanales} onClick={goCanales}>
                  Canales
                </button>
                <button type="button" aria-pressed={tAuto} onClick={goAuto}>
                  Automatizaciones
                </button>
              </div>{' '}
              <div className="ms-list">
                <div className="ms-g">Familias</div>{' '}
                {(chans ?? []).map((c: any, i184: number) => (
                  <button
                    key={i184}
                    className="ch-i"
                    type="button"
                    aria-current={c?.onStr}
                    onClick={c?.pick}
                  >
                    <span
                      className="av"
                      style={{
                        background: `var(--${c?.tint ?? ''})`,
                        color: `var(--${c?.ink ?? ''})`,
                      }}
                    >
                      {c?.ini}
                    </span>
                    <span>
                      <b>{c?.name}</b>
                      <small>{c?.last}</small>
                    </span>
                    <span className={`cnt ${c?.cntCls ?? ''}`}>{c?.cnt}</span>
                  </button>
                ))}{' '}
                <div className="ms-g">Internos</div>{' '}
                <button className="ch-i" type="button" aria-current="false">
                  <span className="av" style={{ background: 'var(--surface-2)' }}>
                    #
                  </span>
                  <span>
                    <b>ops-cierres</b>
                    <small>Macarena: cuadrado Pehuén</small>
                  </span>
                  <span className="cnt off">·</span>
                </button>{' '}
                <button className="ch-i" type="button" aria-current="false">
                  <span className="av" style={{ background: 'var(--surface-2)' }}>
                    #
                  </span>
                  <span>
                    <b>varenne-soporte</b>
                    <small>Cristian: precio FIP cargado</small>
                  </span>
                  <span className="cnt off">·</span>
                </button>
              </div>
            </aside>{' '}
            {showCanales ? (
              <section className="ms-r" aria-label="Canal">
                <div className="ms-h">
                  <span
                    className="av"
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '10px',
                      display: 'grid',
                      placeItems: 'center',
                      background: `var(--${ch?.tint ?? ''})`,
                      color: `var(--${ch?.ink ?? ''})`,
                      font: '500 12px/1 var(--font-sans)',
                    }}
                  >
                    {ch?.ini}
                  </span>
                  <div style={{ display: 'grid' }}>
                    <b>{ch?.name}</b>
                    <span>{ch?.meta}</span>
                  </div>
                  <div className="mem" aria-label="Participantes">
                    <i>MV</i>
                    <i>CR</i>
                    <i>{ch?.ini}</i>
                    <i style={{ color: 'var(--fg-muted)' }}>v</i>
                  </div>
                  <a
                    className="btn btn-ghost"
                    href="/cliente/cartola"
                    style={{ height: '32px', padding: '0 10px' }}
                  >
                    Cartola
                  </a>
                  <a
                    className="btn btn-ghost"
                    href="/cliente/main"
                    style={{ height: '32px', padding: '0 10px' }}
                  >
                    Caso en Hoy
                  </a>
                </div>{' '}
                <div className="ms-feed">
                  {(ch?.msgs ?? []).map((m: any, i185: number) => (
                    <Fragment key={i185}>
                      {m?.isDay ? <div className="day">{m?.day}</div> : null}{' '}
                      {m?.isMsg ? (
                        <div className={`m ${m?.cls ?? ''}`}>
                          <span
                            className="av"
                            style={{
                              background: `var(--${m?.tint ?? ''})`,
                              color: `var(--${m?.ink ?? ''})`,
                            }}
                          >
                            {m?.ini}
                          </span>
                          <div>
                            <div className="who">
                              {m?.who}
                              {m?.auto ? (
                                <span className="tagauto">
                                  {'automático · '}
                                  {m?.rule}
                                </span>
                              ) : null}
                              <span>{m?.at}</span>
                            </div>{' '}
                            <div className="tx">{m?.text}</div>{' '}
                            {m?.hasCard ? (
                              <div className="card">
                                <b>{m?.card?.t}</b>
                                <small>{m?.card?.s}</small>
                                <div className="acts">
                                  <button
                                    className="btn btn-accent"
                                    type="button"
                                    onClick={m?.card?.ok}
                                    style={{ height: '32px', padding: '0 14px' }}
                                  >
                                    {m?.card?.cta}
                                  </button>
                                  <button
                                    className="btn btn-secondary"
                                    type="button"
                                    style={{ height: '32px', padding: '0 14px' }}
                                  >
                                    Adjuntar instrucción
                                  </button>
                                </div>
                              </div>
                            ) : null}{' '}
                            {m?.hasAtt ? (
                              <span className="att">
                                <svg viewBox="0 0 20 20" aria-hidden="true">
                                  <rect x="4" y="3" width="12" height="14" rx="2" />
                                  <path d="M7 8h6M7 11h6" />
                                </svg>
                                {m?.att}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </Fragment>
                  ))}
                </div>{' '}
                <div className="ms-in">
                  <form className="ms-box" onSubmit={send}>
                    <label className="sr-only" htmlFor="msg">
                      {'Escribe a '}
                      {ch?.name}
                    </label>{' '}
                    <textarea
                      id="msg"
                      value={draft}
                      onChange={onDraft}
                      placeholder={`Escribe a ${ch?.name ?? ''} · la familia lo ve en su portal y por correo`}
                    />{' '}
                    <div className="bar">
                      <button className="icon-btn" type="button" aria-label="Adjuntar">
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M13.5 8.5l-5 5a2.1 2.1 0 0 1-3-3l6-6a3.5 3.5 0 0 1 5 5l-6.5 6.5" />
                        </svg>
                      </button>
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label="Insertar cifra de varenne"
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M3 14l4-5 3 3 4-6 3 4" />
                        </svg>
                      </button>
                      <span className="sp" />
                      <span
                        style={{
                          font: '400 11px/1.3 var(--font-sans)',
                          color: 'var(--fg-muted)',
                          marginRight: '8px',
                        }}
                      >
                        varenne revisa cifras antes de enviar
                      </span>
                      <button className="send" type="submit" aria-label="Enviar">
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M10 15V5M5.5 9.5L10 5l4.5 4.5" />
                        </svg>
                      </button>
                    </div>
                  </form>
                </div>
              </section>
            ) : null}{' '}
            {showAuto ? (
              <section className="au" aria-label="Automatizaciones">
                <div className="au-h">
                  <h2 className="au-h1">
                    Lo que sale solo hacia las familias, con la regla a la vista.
                  </h2>
                  <p>
                    Cada automatización es un mensaje descendente: varenne lo redacta con la cifra y
                    su huella, lo publica en el canal de la familia y lo envía por el medio elegido.
                    Se configura aquí y en Operación › Ajustes › Comunicaciones; el analista puede
                    pausarla por familia.
                  </p>
                </div>{' '}
                <div className="au-where">
                  <b>Dónde se configura.</b>
                  {' Reglas de la firma (qué evento, qué plantilla, qué canal) en '}
                  <b>Operación › Ajustes › Comunicaciones</b>. Excepciones por familia (pausar,
                  cambiar destinatarios, idioma) en el canal de cada familia, con el interruptor de
                  abajo. Todo mensaje automático queda en el canal con la etiqueta «automático» y la
                  regla que lo originó.
                </div>{' '}
                <div className="au-grid">
                  {(autos ?? []).map((a: any, i186: number) => (
                    <div key={i186} className="au-c">
                      <span className="ik" style={{ background: `var(--${a?.tint ?? ''})` }}>
                        <svg
                          className="si"
                          viewBox="0 0 20 20"
                          aria-hidden="true"
                          style={{
                            '--ink': `var(--${a?.ink ?? ''})`,
                            '--dot': `var(--${a?.dot ?? ''})`,
                          }}
                        >
                          <path d={a?.path} />
                        </svg>
                      </span>{' '}
                      <div>
                        <b>{a?.title}</b>
                        <small>{a?.desc}</small>
                        <div className="flow">
                          <span>{a?.when}</span>
                          <i>→</i>
                          <span>{a?.what}</span>
                          <i>→</i>
                          <span>{a?.how}</span>
                        </div>
                        <div className="meta">
                          <span>{a?.n}</span>
                          <span>·</span>
                          <span>{a?.fams}</span>
                        </div>
                      </div>{' '}
                      <button
                        className="sw2"
                        type="button"
                        role="switch"
                        aria-checked={a?.onStr}
                        aria-label={`Activar ${a?.title ?? ''}`}
                        onClick={a?.toggle}
                      />
                    </div>
                  ))}
                </div>{' '}
                <span style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--fg-muted)' }}>
                  datos de ejemplo · envíos de sep 2026 · varenne prepara; la decisión es tuya.
                </span>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </>
  )
}
