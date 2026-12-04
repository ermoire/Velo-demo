// Origen: Home.dc.html (G0 · Grow · Inicio y Ask varenne)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Home.logica.ts
import type { FormEvent } from 'react'
import { useDC } from '@/comp/dc'
import { abrirAsistente } from '@/comp/Asistente'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Home.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Home.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Home(props: any) {
  const dc_ = useDC(Component, props)
  const {
    cancelMic,
    chatting,
    draft,
    home,
    idle,
    listenCls,
    listening,
    msgs,
    onDraft,
    rootCls,
    sideAlt,
    sideCartola,
    sideCierres,
    sideLlamados,
    sideNone,
    sidePrecios,
    sndCls,
    startMic,
    stopMic,
    thinking,
    toggleDock,
    trHint,
    trShow,
    waves,
  } = dc_
  // La barra «Pregunta a varenne» abre Ask varenne (src/comp/Asistente.tsx) con la pregunta escrita.
  const preguntar = (e: FormEvent) => {
    e.preventDefault()
    abrirAsistente(draft ?? '')
    onDraft({ target: { value: '' } })
  }
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className={`app dk ${rootCls ?? ''}`} style={{ minHeight: '900px' }}>
        <div className="wallbox" aria-hidden="true">
          <img className="wall" src={import.meta.env.BASE_URL + 'recursos/foto-home.jpg'} alt="" /> <div className="glint a" />
          <div className="glint b" />
          <div className="veil" />
        </div>{' '}
        <div className="app-main">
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
                <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
                <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 8l4 4 4-4" />
                </svg>
              </label>
              <label className="gveil" htmlFor="gmt" aria-hidden="true" />
              <nav className="vk" aria-label="Menú principal">
                <div className="vk-list" style={{ '--y0': '67px' }}>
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
                    className="vk-r cur"
                    href="/cliente/home"
                    data-i="1"
                    data-n="2"
                    style={{ '--i': '1' }}
                    aria-current="page"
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
                    className="vk-r"
                    href="/cliente/preguntas"
                    data-i="6"
                    data-n="7"
                    style={{ '--i': '6' }}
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
              {'Gerencial › '}
              <b>Ask varenne</b>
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
                    <b>Familia Beltrán</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Altamira</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Cifuentes</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Garcés</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <a className="gr" href="/cliente/crm" data-k="clientes">
                    <b>Familia Donoso</b>
                    <span>Ficha en CRM</span>
                  </a>
                  <div className="gh">Mensajes</div>
                  <a className="gr" href="/cliente/preguntas" data-k="mensajes">
                    <b>Familia Beltrán</b>
                    <span>2 sin responder</span>
                  </a>
                  <a className="gr" href="/cliente/preguntas" data-k="mensajes">
                    <b>Familia Cifuentes</b>
                    <span>1 pregunta pendiente</span>
                  </a>
                  <div className="gnone" hidden>
                    Sin resultados. Prueba con un cliente o una pantalla.
                  </div>
                  <div className="gres-f">Resultados de ejemplo · corte 30 nov 2026</div>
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
                        <b>Familia Beltrán</b>
                        <span>2 sin responder</span>
                      </span>
                      <span className="gp-s">
                        <b>Familia Cifuentes</b>
                        <span>1 pregunta pendiente</span>
                      </span>
                      <span className="gp-s">
                        <b>Familia Donoso</b>
                        <span>1 sin responder</span>
                      </span>
                    </div>
                    <a className="gp-cta" role="menuitem" href="/cliente/preguntas">
                      Abrir Mensajes
                    </a>
                    <span className="gp-ft">Datos de ejemplo · corte 30 nov 2026</span>
                  </div>
                </div>
              </div>
              <div className="gi gav">
                <button
                  className="gl"
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Carla Ibáñez · Gerencia · menú de tu cuenta"
                >
                  <span className="gm">CI</span>
                </button>
                <div className="gp gp-R" role="menu">
                  <div className="gp-top">
                    <span className="gp-h">
                      <b>Carla Ibáñez · Gerencia</b>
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
          {home ? (
            <div className={`center ${listenCls ?? ''}`}>
              <h1 className="hello">Hola, Carla.</h1>{' '}
              {idle ? (
                <div style={{ display: 'grid', gap: '18px', justifyItems: 'center' }}>
                  <form className="cmp" onSubmit={preguntar}>
                    <label className="sr-only" htmlFor="ask">
                      Pregunta a varenne
                    </label>{' '}
                    <input
                      id="ask"
                      value={draft}
                      onChange={onDraft}
                      placeholder="Pregunta a varenne"
                      autoComplete="off"
                    />{' '}
                    <button
                      className="mic"
                      type="button"
                      aria-label="Hablar con varenne"
                      title="Hablar con varenne"
                      onClick={startMic}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="7.5" y="2.5" width="5" height="9.5" rx="2.5" />
                        <path d="M4.8 9.5a5.2 5.2 0 0 0 10.4 0M10 14.7V17.5" />
                      </svg>
                    </button>{' '}
                    <button className={`snd ${sndCls ?? ''}`} type="submit" aria-label="Enviar">
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M10 15V5M5.5 9.5L10 5l4.5 4.5" />
                      </svg>
                    </button>
                  </form>{' '}
                  <span className="hint">
                    Escribe o habla. varenne prepara; la decisión es tuya.
                  </span>
                </div>
              ) : null}{' '}
              {listening ? (
                <div className="listen">
                  <div className="vband">
                    <div className="glow" />{' '}
                    <svg viewBox="0 0 720 170" preserveAspectRatio="none" aria-hidden="true">
                      {(waves ?? []).map((w: any, i120: number) => (
                        <g
                          key={i120}
                          className="wv"
                          style={{
                            transformBox: 'view-box',
                            transformOrigin: '50% 50%',
                            animationDuration: `${w?.pulse ?? ''}s`,
                            animationDelay: `${w?.negDelay ?? ''}s`,
                          }}
                        >
                          <g
                            className="slide"
                            style={{
                              '--dx': `${w?.dx ?? ''}px`,
                              animationDuration: `${w?.slide ?? ''}s`,
                            }}
                          >
                            <path d={w?.path} stroke={w?.color} strokeWidth={w?.sw} />
                          </g>
                        </g>
                      ))}
                    </svg>
                  </div>{' '}
                  <div className="tr" aria-live="polite">
                    <span className="ph">{trHint}</span>
                    <span>{trShow}</span>
                    <span className="caret" />
                  </div>{' '}
                  <div className="lc">
                    <span className="lbl r">
                      <i
                        className="orb"
                        style={{
                          width: '12px',
                          height: '12px',
                          marginRight: '8px',
                          verticalAlign: '-2px',
                        }}
                      />
                      Escuchando
                    </span>{' '}
                    <button
                      className="stop"
                      type="button"
                      aria-label="Terminar y enviar"
                      title="Terminar y enviar"
                      onClick={stopMic}
                    >
                      <i />
                    </button>{' '}
                    <span className="lbl" style={{ display: 'flex', alignItems: 'center' }}>
                      <button
                        className="x"
                        type="button"
                        aria-label="Cancelar"
                        title="Cancelar"
                        onClick={cancelMic}
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                        </svg>
                      </button>
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}{' '}
          {chatting ? (
            <>
              <div className="ch-col">
                <div className="ch-msgs">
                  <div className="ch-in">
                    {(msgs ?? []).map((m: any, i121: number) => (
                      <div key={i121} className={`ch-m ${m?.cls ?? ''}`}>
                        <span className="who">
                          <i className="orb" style={{ width: '16px', height: '16px' }} />
                          {m?.who}
                        </span>
                        <div className="b">{m?.text}</div>{' '}
                        {m?.hasAct ? (
                          <div className="acts">
                            {m?.hasView ? (
                              <button className="gbtn" type="button" onClick={m?.openSide}>
                                Ver la vista
                              </button>
                            ) : null}
                            <a className="gbtn" href={m?.href}>
                              {'Abrir en '}
                              {m?.where}
                            </a>
                          </div>
                        ) : null}
                      </div>
                    ))}{' '}
                    {thinking ? (
                      <div className="ch-m">
                        <span className="who">
                          <i className="orb" style={{ width: '16px', height: '16px' }} />
                          varenne
                        </span>
                        <div className="b" style={{ color: 'rgba(255,255,255,.62)' }}>
                          Armando la vista…
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                <div className="ch-foot">
                  {idle ? (
                    <form className="cmp" onSubmit={preguntar}>
                      <label className="sr-only" htmlFor="ask2">
                        Escribe
                      </label>{' '}
                      <input
                        id="ask2"
                        value={draft}
                        onChange={onDraft}
                        placeholder="Sigue preguntando"
                        autoComplete="off"
                      />{' '}
                      <button
                        className="mic"
                        type="button"
                        aria-label="Hablar con varenne"
                        title="Hablar con varenne"
                        onClick={startMic}
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <rect x="7.5" y="2.5" width="5" height="9.5" rx="2.5" />
                          <path d="M4.8 9.5a5.2 5.2 0 0 0 10.4 0M10 14.7V17.5" />
                        </svg>
                      </button>{' '}
                      <button className={`snd ${sndCls ?? ''}`} type="submit" aria-label="Enviar">
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M10 15V5M5.5 9.5L10 5l4.5 4.5" />
                        </svg>
                      </button>
                    </form>
                  ) : null}{' '}
                  {listening ? (
                    <div className="listen">
                      <div className="vband">
                        <div className="glow" />{' '}
                        <svg viewBox="0 0 720 170" preserveAspectRatio="none" aria-hidden="true">
                          {(waves ?? []).map((w: any, i122: number) => (
                            <g
                              key={i122}
                              className="wv"
                              style={{
                                transformBox: 'view-box',
                                transformOrigin: '50% 50%',
                                animationDuration: `${w?.pulse ?? ''}s`,
                                animationDelay: `${w?.negDelay ?? ''}s`,
                              }}
                            >
                              <g
                                className="slide"
                                style={{
                                  '--dx': `${w?.dx ?? ''}px`,
                                  animationDuration: `${w?.slide ?? ''}s`,
                                }}
                              >
                                <path d={w?.path} stroke={w?.color} strokeWidth={w?.sw} />
                              </g>
                            </g>
                          ))}
                        </svg>
                      </div>{' '}
                      <div className="tr" aria-live="polite">
                        <span className="ph">{trHint}</span>
                        <span>{trShow}</span>
                        <span className="caret" />
                      </div>{' '}
                      <div className="lc">
                        <span className="lbl r">
                          <i
                            className="orb"
                            style={{
                              width: '12px',
                              height: '12px',
                              marginRight: '8px',
                              verticalAlign: '-2px',
                            }}
                          />
                          Escuchando
                        </span>{' '}
                        <button
                          className="stop"
                          type="button"
                          aria-label="Terminar y enviar"
                          title="Terminar y enviar"
                          onClick={stopMic}
                        >
                          <i />
                        </button>{' '}
                        <span className="lbl" style={{ display: 'flex', alignItems: 'center' }}>
                          <button
                            className="x"
                            type="button"
                            aria-label="Cancelar"
                            title="Cancelar"
                            onClick={cancelMic}
                          >
                            <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                              <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                            </svg>
                          </button>
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>{' '}
              <div className="dock">
                <div className="dock-head">
                  <b>Vista</b>
                  <button
                    className="x"
                    type="button"
                    aria-label="Cerrar panel"
                    onClick={toggleDock}
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                    </svg>
                  </button>
                </div>{' '}
                {sideCartola ? (
                  <>
                    <div style={{ display: 'grid', gap: '4px' }}>
                      <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                        La familia Beltrán ganó 8,1 % en 2026 y supera a su referencia por 1,3
                        puntos.
                      </b>
                      <span
                        style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}
                      >
                        1 ene al 21 sep 2026 · CLP · corrida 2026-09-21-B · dato de ejemplo
                      </span>
                    </div>
                    <div className="ch-mini">
                      <span>Valor inicial</span>
                      <span className="v">8.812,0</span>
                      <span>Aportes</span>
                      <span className="v">+320,0</span>
                      <span>Retiros</span>
                      <span className="v">−85,0</span>
                      <span>Gastos y comisiones</span>
                      <span className="v">−27,4</span>
                      <span>Dividendos e intereses</span>
                      <span className="v">+141,6</span>
                      <span>Utilidad</span>
                      <span className="v">+560,7</span>
                      <span className="tot">Valor final, MM CLP</span>
                      <span className="v tot">9.732,9</span>
                      <span>TWR 2026</span>
                      <span className="v">+8,12 %</span>
                      <span>Referencia</span>
                      <span className="v">+6,80 %</span>
                      <span>Brecha</span>
                      <span className="v">+1,32 pts</span>
                    </div>
                    <a className="btn btn-secondary" href="/cliente/cartola">
                      Abrir la cartola 360
                    </a>
                  </>
                ) : null}{' '}
                {sideCierres ? (
                  <>
                    <div style={{ display: 'grid', gap: '4px' }}>
                      <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                        Dos cierres de septiembre tienen diferencias sin explicar.
                      </b>
                      <span
                        style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}
                      >
                        corte 30 nov 2026 · corrida 2026-09-21-B
                      </span>
                    </div>
                    <div className="ch-mini">
                      <span>Familia Altamira · CTA-001</span>
                      <span className="v">−4,4 MM</span>
                      <span>Familia Donoso · CTA-013</span>
                      <span className="v">+0,7 MM</span>
                      <span className="tot">Esperan respuesta</span>
                      <span className="v tot">1</span>
                      <span>Familia Cifuentes · CTA-009</span>
                      <span className="v">−1,2 MM</span>
                    </div>
                    <a className="btn btn-secondary" href="/cliente/main">
                      Abrir Hoy
                    </a>
                  </>
                ) : null}{' '}
                {sidePrecios ? (
                  <>
                    <div style={{ display: 'grid', gap: '4px' }}>
                      <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                        Tres instrumentos se valorizan con un precio que no es del día.
                      </b>
                      <span
                        style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}
                      >
                        21 sep 2026 · regla de precios de la firma
                      </span>
                    </div>
                    <div className="ch-mini">
                      <span>Fondo Inmobiliario Rentas IV</span>
                      <span className="v">3 días</span>
                      <span>Fondo privado infraestructura</span>
                      <span className="v">3 días</span>
                      <span>Bono BCU-0300-01-28</span>
                      <span className="v">1 día</span>
                    </div>
                    <a className="btn btn-secondary" href="/cliente/precios">
                      Abrir precios
                    </a>
                  </>
                ) : null}{' '}
                {sideAlt ? (
                  <>
                    <div style={{ display: 'grid', gap: '4px' }}>
                      <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                        Solo la familia Beltrán supera su política de alternativos: 16 % frente a un
                        máximo de 15 %.
                      </b>
                      <span
                        style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}
                      >
                        21 sep 2026 · corrida 2026-09-21-B · datos de ejemplo
                      </span>
                    </div>
                    <div className="ch-mini">
                      <span>Familia Beltrán · Alternativos</span>
                      <span className="v">16 % · política 5–15 %</span>
                      <span>Familia Altamira</span>
                      <span className="v">dentro de la banda</span>
                      <span>Familia Cifuentes</span>
                      <span className="v">dentro de la banda</span>
                      <span>Familia Garcés</span>
                      <span className="v">dentro de la banda</span>
                    </div>
                    <a className="btn btn-secondary" href="/cliente/carteras">
                      Abrir la cartera Beltrán
                    </a>
                  </>
                ) : null}{' '}
                {sideLlamados ? (
                  <>
                    <div style={{ display: 'grid', gap: '4px' }}>
                      <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>
                        En octubre hay un llamado de capital por 140,0 MM CLP, con fecha 7 oct.
                      </b>
                      <span
                        style={{ font: '400 12px/1.33 var(--font-sans)', color: 'var(--fg-muted)' }}
                      >
                        aviso del administrador · 18 sep 2026 · datos de ejemplo
                      </span>
                    </div>
                    <div className="ch-mini">
                      <span>Fondo privado infraestructura · Beltrán y Cifuentes</span>
                      <span className="v">−140,0 MM</span>
                      <span>Caja disponible CTA-005-02</span>
                      <span className="v">212,4 MM</span>
                      <span className="tot">Cubierto con caja</span>
                      <span className="v tot">sí</span>
                    </div>
                    <a className="btn btn-secondary" href="/cliente/preguntas">
                      Abrir el canal de la familia
                    </a>
                  </>
                ) : null}{' '}
                {sideNone ? (
                  <span style={{ font: '400 14px/1.5 var(--font-sans)', color: 'var(--fg-muted)' }}>
                    Cuando una respuesta traiga una vista, aparece aquí.
                  </span>
                ) : null}{' '}
                <span style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--fg-muted)' }}>
                  varenne convierte la pregunta en una vista verificable. No inventa cifras ni
                  calcula fuera del motor.
                </span>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </>
  )
}
