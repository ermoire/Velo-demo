// Origen: Preguntas.dc.html (G1 · Grow · Mensajes)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Preguntas.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { Fragment } from 'react'
import Component from './Preguntas.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import { ResultadosBusqueda, MenuPendientes, MenuCuenta } from './BarraCliente'
import { RESPUESTAS_PREGUNTAS, useAhora, useMapa } from '@/comp/sesion'
import { USUARIO_INICIALES } from './Preguntas.datos'
import { AUTOMATIZACIONES_SESION, CANALES_NUEVOS, MENSAJES_ENVIADOS } from './Preguntas.sesion'
import css from './Preguntas.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Preguntas(props: any) {
  // Lo hecho en la sesión: respuestas (compartidas con CliValidar), mensajes enviados, canales nuevos e interruptores.
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const enviados = useMapa(MENSAJES_ENVIADOS)
  const nuevos = useMapa(CANALES_NUEVOS)
  const autosSesion = useMapa(AUTOMATIZACIONES_SESION)
  const ahora = useAhora()
  const dc_ = useDC(Component, {
    ...props,
    respuestas,
    enviados,
    nuevos,
    autos: autosSesion,
    ahora,
  })
  const {
    abrirNuevo,
    adj,
    adjuntar,
    autos,
    ch,
    chans,
    crearNuevo,
    draft,
    errDraft,
    errDraftStr,
    hasAdj,
    hasNuevoErr,
    insertarCifra,
    internos,
    nuevo,
    nuevoErr,
    nuevoTxt,
    onNuevo,
    puedeCifra,
    quitarAdj,
    goAuto,
    goCanales,
    onDraft,
    periodo,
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
              <MenuCliente />
            </div>
            <MigasCliente>
              {' › '}
              {ch?.name}
            </MigasCliente>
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
                  <ResultadosBusqueda />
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
                <MenuPendientes />
              </div>
              <MenuCuenta />
            </div>
          </div>{' '}
          <div className="ms">
            <aside className="ms-l">
              <div className="hd2">
                <b>Mensajes</b>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label="Nuevo canal"
                  aria-expanded={nuevo ? 'true' : 'false'}
                  onClick={abrirNuevo}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 5v10M5 10h10" />
                  </svg>
                </button>
              </div>{' '}
              {nuevo ? (
                <form className="ms-nuevo" onSubmit={crearNuevo}>
                  <label htmlFor="ms-nuevo-n">Canal interno nuevo</label>
                  <input
                    id="ms-nuevo-n"
                    className="input"
                    value={nuevoTxt}
                    onChange={onNuevo}
                    placeholder="p. ej. directorio-lirquen"
                    aria-invalid={hasNuevoErr ? 'true' : 'false'}
                    autoFocus
                  />
                  {hasNuevoErr ? <small className="err">{nuevoErr}</small> : null}
                  <div className="acts">
                    <button className="btn btn-secondary" type="button" onClick={abrirNuevo}>
                      Cancelar
                    </button>
                    <button className="btn btn-accent" type="submit">
                      Crear canal
                    </button>
                  </div>
                </form>
              ) : null}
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
                {(internos ?? []).map((n: any) => (
                  <button
                    key={n.name}
                    className="ch-i"
                    type="button"
                    aria-current={n.onStr}
                    onClick={n.pick}
                  >
                    <span className="av" style={{ background: 'var(--surface-2)' }}>
                      #
                    </span>
                    <span>
                      <b>{n.name}</b>
                      <small>{n.last}</small>
                    </span>
                    <span className="cnt off">·</span>
                  </button>
                ))}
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
                    <i>{USUARIO_INICIALES}</i>
                    {(ch?.equipo ?? []).map((e: string) => (
                      <i key={e}>{e}</i>
                    ))}
                    {ch?.esFamilia ? <i>{ch?.ini}</i> : null}
                    <i style={{ color: 'var(--fg-muted)' }}>v</i>
                  </div>
                  {ch?.esFamilia ? (
                    <>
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
                    </>
                  ) : null}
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
                                {m?.card?.open ? (
                                  <div className="card-r">
                                    <label className="sr-only" htmlFor={`card-${i185}`}>
                                      Tu respuesta
                                    </label>
                                    <textarea
                                      id={`card-${i185}`}
                                      value={m?.card?.txt}
                                      onChange={m?.card?.onTxt}
                                      aria-invalid={m?.card?.errStr}
                                      placeholder="Cuéntanos qué fue, con las fechas y los montos que tengas"
                                      autoFocus
                                    />
                                    {m?.card?.err ? (
                                      <small className="err">
                                        Escribe tu respuesta antes de enviarla.
                                      </small>
                                    ) : null}
                                  </div>
                                ) : null}
                                <div className="acts">
                                  {m?.card?.open ? (
                                    <>
                                      <button
                                        className="btn btn-accent"
                                        type="button"
                                        onClick={m?.card?.send}
                                        style={{ height: '32px', padding: '0 14px' }}
                                      >
                                        Enviar respuesta
                                      </button>
                                      <button
                                        className="btn btn-secondary"
                                        type="button"
                                        onClick={m?.card?.cancel}
                                        style={{ height: '32px', padding: '0 14px' }}
                                      >
                                        Cancelar
                                      </button>
                                    </>
                                  ) : (
                                    <>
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
                                        onClick={m?.card?.att}
                                        style={{ height: '32px', padding: '0 14px' }}
                                      >
                                        {m?.card?.attCta}
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            ) : null}{' '}
                            {m?.hasDone ? (
                              <div className="card done" role="status">
                                <b>{m?.done?.t}</b>
                                <small>
                                  <i className="sq resp" aria-hidden="true" />
                                  {m?.done?.s}
                                  {' · '}
                                  {m?.done?.who}
                                </small>
                                <span className="done-b">«{m?.done?.body}»</span>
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
                      placeholder={ch?.placeholder}
                      aria-invalid={errDraftStr}
                    />{' '}
                    {hasAdj || errDraft ? (
                      <div className="ms-adj">
                        {hasAdj ? (
                          <span className="att">
                            <svg viewBox="0 0 20 20" aria-hidden="true">
                              <rect x="4" y="3" width="12" height="14" rx="2" />
                              <path d="M7 8h6M7 11h6" />
                            </svg>
                            {adj}
                            <button type="button" aria-label={`Quitar ${adj}`} onClick={quitarAdj}>
                              ×
                            </button>
                          </span>
                        ) : null}
                        {errDraft ? (
                          <small className="err">Escribe un mensaje o adjunta un archivo.</small>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="bar">
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label="Adjuntar"
                        onClick={adjuntar}
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M13.5 8.5l-5 5a2.1 2.1 0 0 1-3-3l6-6a3.5 3.5 0 0 1 5 5l-6.5 6.5" />
                        </svg>
                      </button>
                      {puedeCifra ? (
                        <button
                          className="icon-btn"
                          type="button"
                          onClick={insertarCifra}
                          aria-label="Insertar cifra de varenne"
                          title="Insertar el patrimonio de la familia al corte"
                        >
                          <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M3 14l4-5 3 3 4-6 3 4" />
                          </svg>
                        </button>
                      ) : null}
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
                  <span>
                    {'Reglas de la firma (qué evento, qué plantilla, qué canal) en '}
                    <b>Operación › Ajustes › Comunicaciones</b>. Excepciones por familia (pausar,
                    cambiar destinatarios, idioma) en el canal de cada familia, con el interruptor
                    de abajo. Todo mensaje automático queda en el canal con la etiqueta «automático»
                    y la regla que lo originó.
                  </span>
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
                  {`envíos de ${periodo ?? ''} · varenne prepara; la decisión es tuya.`}
                </span>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </>
  )
}
