// Origen: Cartola.dc.html (Slide de cartola)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Cartola.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component, { siguienteCaso } from './Cartola.logica'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CARTOLAS_BPO, useAhora, useMapa } from '@/comp/sesion'
import CasosBpo from './Cartola.casos'
import { useFirmaBpo } from '@/comp/firma-bpo'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Cartola.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

// Ruta suelta /bpo/cartola: sin la bandeja que abre la slide, la propia ruta da el caso (?cid=), el siguiente caso,
// cerrar (vuelve a la bandeja) y el cambio entre panel y pantalla completa. Embebida (Main, Proceso, Gerencial) usa
// los props de quien la abre.
export default function Cartola(props: any) {
  const navegar = useNavigate()
  const [qs, setQs] = useSearchParams()
  const [full, setFull] = useState(true)
  const suelta = !(props.onClose || props.onNext || props.cid)
  useEffect(() => {
    if (!suelta) return
    const alTeclear = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.key === 'Escape' && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))
        navegar('/bpo/main')
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [suelta, navegar])
  if (!suelta) return <CartolaSlide {...props} />
  return <CartolaSuelta full={full} setFull={setFull} qs={qs} setQs={setQs} navegar={navegar} />
}

// Ruta suelta: sin ?cid se ve la lista de casos (con «Todos los clientes», las 4 firmas: el bosque; con un cliente, los
// suyos). Con ?cid, la slide del caso de la firma activa, con una franja para volver a la lista o al bosque.
function CartolaSuelta({ full, setFull, qs, setQs, navegar }: any) {
  const f = useFirmaBpo()
  const cid = qs.get('cid') ?? undefined
  if (f.cargando || !cid) return <CasosBpo firma={f} />
  const nx = siguienteCaso(cid)
  const rol = qs.get('rol') === 'head' ? 'head' : 'analista'
  return (
    <div
      style={
        full
          ? undefined
          : { maxWidth: '1080px', margin: '0 auto', borderInline: '1px solid var(--line, #e5e5e5)' }
      }
    >
      <CasosBpo firma={f} franja />
      <CartolaSlide
        cid={cid}
        role={rol}
        full={full}
        onToggleFull={() => setFull((x: boolean) => !x)}
        onClose={() => navegar('/bpo/main')}
        onNext={nx ? () => setQs((q: URLSearchParams) => (q.set('cid', nx.id), q)) : undefined}
        nextLbl={nx?.lbl}
        nextTip={nx?.tip}
      />
    </div>
  )
}

function CartolaSlide(props: any) {
  const casos = useMapa(CARTOLAS_BPO)
  const ahora = useAhora()
  const dc_ = useDC(Component, { ...props, casos, ahora })
  const {
    addJ,
    addNext,
    canUnrelease,
    desc,
    download,
    errAdd,
    errEsc,
    ev,
    hasLines,
    reassign,
    setDesc,
    setEv,
    backMain,
    c,
    close,
    esc,
    footNote,
    full,
    fullLbl,
    goAdd,
    goEsc,
    goNext,
    hasNext,
    hist,
    inMain,
    inSub,
    isAn,
    isHead,
    nextLbl,
    nextTip,
    notFull,
    pendN,
    primary,
    primaryL,
    primaryOff,
    primaryTip,
    prios,
    relAt,
    released,
    unrelease,
    valsEmpty,
    rv,
    secs,
    secs0,
    sendEsc,
    showLib,
    stChip,
    stLbl,
    stages,
    tAdd,
    tEsc,
    tFile,
    tHist,
    tRes,
    tRev,
    tWork,
    tabs,
    title,
    todo,
    toggleFull,
    totN,
    types,
    vals,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="ct">
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="c-cerrar" viewBox="0 0 20 20">
            <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
          </symbol>
          <symbol id="c-expandir" viewBox="0 0 20 20">
            <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
          </symbol>
          <symbol id="c-contraer" viewBox="0 0 20 20">
            <path d="M15.5 9H11V4.5M4.5 11H9v4.5M11 9l5-5M9 11l-5 5" />
          </symbol>
          <symbol id="c-volver" viewBox="0 0 20 20">
            <path d="M12 5l-5 5 5 5" />
          </symbol>
          <symbol id="c-siguiente" viewBox="0 0 20 20">
            <path d="M4 10h11M11 6l4 4-4 4" />
          </symbol>
          <symbol id="c-aprobar" viewBox="0 0 20 20">
            <path d="M4.5 10.5l3.5 3.5 7.5-8" />
          </symbol>
          <symbol id="c-enviar" viewBox="0 0 20 20">
            <path d="M3.5 10l13-6-4.5 13-2.5-5.5z" />
            <path d="M9.5 11.5l3-3" />
          </symbol>
          <symbol id="c-reasignar" viewBox="0 0 20 20">
            <path d="M3.5 7h9M10 4.5L12.5 7 10 9.5" />
            <path d="M16.5 13h-9M10 10.5L7.5 13l2.5 2.5" />
          </symbol>
          <symbol id="c-documento" viewBox="0 0 20 20">
            <path d="M5.5 3h6l3.5 3.5V17h-9.5z" />
            <path d="M11.5 3v3.5H15M8 10.5h5M8 13.5h5" />
          </symbol>
          <symbol id="c-asistente" viewBox="0 0 20 20">
            <path d="M10 3.5l1.6 4.9 4.9 1.6-4.9 1.6L10 16.5l-1.6-4.9L3.5 10l4.9-1.6z" />
          </symbol>
        </svg>{' '}
        <div className="dr-head">
          <div className="top">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                minWidth: '0',
              }}
            >
              {inSub ? (
                <button className="btn btn-ghost" type="button" onClick={backMain}>
                  <svg className="pc-ic">
                    <use href="#c-volver" />
                  </svg>
                  Volver a la cartola
                </button>
              ) : null}{' '}
              <span className={`vnum ${c?.pCls ?? ''}`} title={`Prioridad ${c?.prio ?? ''}`}>
                {c?.prio}
              </span>{' '}
              <span className="tag" style={{ marginLeft: '0' }}>
                {c?.cust}
                {' · '}
                {c?.acc}
              </span>{' '}
              <span className={`chip ${stChip ?? ''}`}>{stLbl}</span>
            </div>{' '}
            <div style={{ display: 'flex', gap: '2px', flex: 'none' }}>
              <button
                className="icon-btn"
                type="button"
                onClick={toggleFull}
                aria-label={fullLbl}
                title={fullLbl}
              >
                {full ? (
                  <svg className="pc-ic">
                    <use href="#c-contraer" />
                  </svg>
                ) : null}
                {notFull ? (
                  <svg className="pc-ic">
                    <use href="#c-expandir" />
                  </svg>
                ) : null}
              </button>{' '}
              <button
                className="icon-btn"
                type="button"
                onClick={close}
                aria-label="Cerrar"
                title="Cerrar · Esc"
              >
                <svg className="pc-ic">
                  <use href="#c-cerrar" />
                </svg>
              </button>
            </div>
          </div>{' '}
          <h2>{title}</h2> <span className="pg-meta">{c?.meta}</span>{' '}
          <div className="vwhy" aria-label="Por qué tiene esta prioridad">
            {(c?.why ?? []).map((w: any, i105: number) => (
              <span key={i105}>{w}</span>
            ))}
          </div>{' '}
          {inMain ? (
            <div className="tabs" role="tablist" aria-label="Vistas de la cartola">
              {(tabs ?? []).map((t: any, i106: number) => (
                <button
                  key={i106}
                  className="tab"
                  type="button"
                  role="tab"
                  aria-selected={t?.on}
                  onClick={t?.pick}
                >
                  {t?.lbl}
                  <span className="n">{t?.n}</span>
                </button>
              ))}
            </div>
          ) : null}{' '}
          {inMain ? (
            <div className="dr-acts">
              <button
                className="btn btn-accent tk-sm"
                type="button"
                onClick={primary}
                disabled={primaryOff}
                title={primaryTip}
              >
                <svg className="pc-ic">
                  <use href="#c-aprobar" />
                </svg>
                {primaryL}
              </button>{' '}
              <button className="btn btn-secondary tk-sm" type="button" onClick={goAdd}>
                Agregar justificación
              </button>{' '}
              {isAn ? (
                <button className="btn btn-secondary tk-sm" type="button" onClick={goEsc}>
                  <svg className="pc-ic">
                    <use href="#c-reasignar" />
                  </svg>
                  Escalar a supervisor
                </button>
              ) : null}{' '}
              {isHead ? (
                <button className="btn btn-secondary tk-sm" type="button" onClick={reassign}>
                  <svg className="pc-ic">
                    <use href="#c-reasignar" />
                  </svg>
                  Reasignar
                </button>
              ) : null}{' '}
              <span className="mini">{footNote}</span>{' '}
              {hasNext ? (
                <button
                  className="btn btn-secondary tk-sm"
                  type="button"
                  onClick={goNext}
                  style={{ marginLeft: 'auto' }}
                  title={nextTip}
                >
                  {nextLbl}
                  <svg className="pc-ic">
                    <use href="#c-siguiente" />
                  </svg>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>{' '}
        <div className="ct-body">
          {tRes ? (
            <>
              <section className="fl-bk full">
                <div className="fl-bt">
                  Dónde está la cartola
                  <small>recibida → validada → homologada → cuadrada → valorizada → liberada</small>
                </div>{' '}
                <div className="vf">
                  {(stages ?? []).map((s: any, i107: number) => (
                    <div key={i107} className={`vf-s ${s?.cls ?? ''}`}>
                      <div className="vf-l">
                        <span className="vf-p" />
                      </div>
                      <span className="vf-n">{s?.k}</span>
                      <span className="vf-d">{s?.s}</span>
                    </div>
                  ))}
                </div>
              </section>{' '}
              {released ? (
                <div className="vnote ok">
                  <span>
                    <b>
                      {'Cartola liberada a las '}
                      {relAt}.
                    </b>
                    {' Alimenta caja, posiciones y valorización del D+0.'}
                  </span>
                  {canUnrelease ? (
                    <button className="btn btn-secondary tk-sm" type="button" onClick={unrelease}>
                      Retirar liberación
                    </button>
                  ) : null}
                </div>
              ) : null}{' '}
              {showLib ? (
                <div className="vnote ok">
                  <span>
                    <b>Todo cuadra.</b>
                    {
                      ' Las justificaciones explican el 100 % de las diferencias y los precios están liberados.'
                    }
                  </span>
                </div>
              ) : null}{' '}
              <section className="eq-sec" aria-label="Qué falta para liberar">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      {'Qué falta para liberar · '}
                      {pendN}
                      {' de '}
                      {totN}
                    </h2>
                    <p className="eq-lead">
                      Cada línea es un caso: una justificación o un precio. Clic en una línea para
                      trabajarla; la que estás trabajando queda marcada en azul.
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="ct-todo">
                  <div className="vk-tt" data-vk-for="ct-todo" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1.8fr) minmax(0,1.1fr) 200px 140px',
                      '--w': '720px',
                    }}
                    role="table"
                    aria-label="Qué falta para liberar"
                    data-vk="ct-todo"
                    data-vk-name="Qué falta para liberar"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                    data-vk-inline="1"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Justificación o precio</span>
                      <span role="columnheader">Tipo</span>
                      <span role="columnheader">Estado</span>
                      <span role="columnheader">Responsable</span>
                    </div>{' '}
                    {(todo ?? []).map((t: any, i108: number) => (
                      <button
                        key={i108}
                        className={`eqr ${t?.cls ?? ''}`}
                        type="button"
                        role="row"
                        aria-current={t?.cur}
                        title={t?.tip}
                        onClick={t?.pick}
                      >
                        <span>
                          {t?.t}
                          {t?.on ? (
                            <span
                              className="sub"
                              style={{ color: 'var(--accent-ink)', fontWeight: '500' }}
                            >
                              Trabajando en este caso
                            </span>
                          ) : null}
                        </span>
                        <span className="muted">{t?.tipo}</span>
                        <span>
                          <span className={`chip st-${t?.sc ?? ''}`}>{t?.st}</span>
                        </span>
                        <span>{t?.who}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>{' '}
              {(secs ?? []).map((s: any, i109: number) => (
                <section key={i109} className="eq-sec" aria-label={s?.k}>
                  <div className="eq-h">
                    <div>
                      <h2 className="card-t" style={{ margin: '0' }}>
                        {s?.k}
                        {' · cómo se explica la diferencia'}
                      </h2>
                      <p className="eq-lead">
                        Delta = custodio − varenne. Cada justificación descuenta su monto; la última
                        fila es lo que queda sin explicar con lo ya aplicado.
                      </p>
                    </div>
                  </div>{' '}
                  <div className="vk-w" data-vk-w={`ct-sec-${s?.si ?? ''}`}>
                    <div className="vk-tt" data-vk-for={`ct-sec-${s?.si ?? ''}`} />{' '}
                    <div
                      className="eqt dense"
                      style={{
                        '--cols': 'minmax(0,1.7fr) 150px 130px 210px 130px 104px',
                        '--w': '900px',
                      }}
                      role="table"
                      aria-label={`${s?.k ?? ''}: cómo se explica la diferencia`}
                      data-vk={`ct-sec-${s?.si ?? ''}`}
                      data-vk-name={`${s?.k ?? ''} · cómo se explica la diferencia`}
                      data-vk-h=".eqh"
                      data-vk-r=".eqr"
                      data-vk-off="sort,filter"
                      data-vk-inline="1"
                    >
                      <div className="eqh" role="row">
                        <span role="columnheader">Concepto</span>
                        <span role="columnheader">Tipo</span>
                        <span role="columnheader" className="n">
                          Monto
                        </span>
                        <span role="columnheader">Estado</span>
                        <span role="columnheader" className="n">
                          Queda
                        </span>
                        <span role="columnheader">Acción</span>
                      </div>{' '}
                      <div className="eqr" role="row">
                        <span>
                          {'Informado por '}
                          {c?.cust}
                        </span>
                        <span className="muted">cartola</span>
                        <span className="n">{s?.infF}</span>
                        <span />
                        <span />
                        <span />
                      </div>{' '}
                      <div className="eqr" role="row">
                        <span>Esperado por varenne</span>
                        <span className="muted">{s?.espSrc}</span>
                        <span className="n">{s?.espF}</span>
                        <span />
                        <span />
                        <span />
                      </div>{' '}
                      <div className="eqr tot" role="row">
                        <span>Diferencia a explicar</span>
                        <span />
                        <span className="n">{s?.diffF}</span>
                        <span />
                        <span className="n">{s?.diffF}</span>
                        <span />
                      </div>{' '}
                      {(s?.js ?? []).map((j: any, i110: number) => (
                        <div key={i110} className={`eqr ${j?.selCls ?? ''}`} role="row">
                          <span>
                            <span className="cm">{j?.t}</span>
                            <span className="sub">{j?.det}</span>
                          </span>
                          <span className="muted">{j?.tipo}</span>
                          <span className="n">{j?.amtF}</span>
                          <span>
                            <span className={`chip st-${j?.sc ?? ''}`}>{j?.stL}</span>
                          </span>
                          <span className="n">{j?.runF}</span>
                          <span>
                            {j?.can ? (
                              <button
                                className="btn btn-secondary tk-sm"
                                type="button"
                                onClick={j?.act}
                              >
                                {j?.actL}
                              </button>
                            ) : null}
                          </span>
                        </div>
                      ))}{' '}
                      {s?.empty ? (
                        <div className="eqr" role="row">
                          <span className="muted">
                            Sin justificaciones: varenne no encontró una causa con certeza
                            suficiente.
                          </span>
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                      ) : null}{' '}
                      <div className={`eqr ${s?.resCls ?? ''}`} role="row">
                        <span style={{ fontWeight: '500' }}>{s?.resLbl}</span>
                        <span />
                        <span />
                        <span>
                          <span className={`chip st-${s?.resSc ?? ''}`}>{s?.resSt}</span>
                        </span>
                        <span className="n" style={{ fontWeight: '500' }}>
                          {s?.appF}
                        </span>
                        <span />
                      </div>
                    </div>
                  </div>{' '}
                  <p className="tk-note">{s?.note}</p>
                </section>
              ))}{' '}
              <section className="eq-sec" aria-label="Valorización">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Valorización · precios que usa esta cartola
                    </h2>
                    <p className="eq-lead">
                      El precio se pondera en la cartola cuando se libera; hasta entonces el valor
                      de mercado queda con el precio anterior.
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="ct-val">
                  <div className="vk-tt" data-vk-for="ct-val" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1fr) 170px minmax(0,1.6fr) 200px 140px',
                      '--w': '860px',
                    }}
                    role="table"
                    aria-label="Precios de la cartola"
                    data-vk="ct-val"
                    data-vk-name="Precios de la cartola"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                    data-vk-inline="1"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Activo</span>
                      <span role="columnheader">Justificación</span>
                      <span role="columnheader">Efecto en la cartola</span>
                      <span role="columnheader">Estado</span>
                      <span role="columnheader">Acción</span>
                    </div>{' '}
                    {(vals ?? []).map((v: any, i111: number) => (
                      <div key={i111} className="eqr" role="row">
                        <span style={{ fontWeight: '500' }}>{v?.t}</span>
                        <span className="muted">{v?.tipo}</span>
                        <span style={{ whiteSpace: 'normal' }}>{v?.eff}</span>
                        <span>
                          <span className={`chip st-${v?.sc ?? ''}`}>
                            {v?.stL}
                            {' · '}
                            {v?.who}
                          </span>
                        </span>
                        <span>
                          {v?.can ? (
                            <button
                              className="btn btn-secondary tk-sm"
                              type="button"
                              onClick={v?.act}
                            >
                              {v?.actL}
                            </button>
                          ) : null}
                        </span>
                      </div>
                    ))}{' '}
                    {valsEmpty ? (
                      <div className="eqr" role="row">
                        <span className="muted" style={{ gridColumn: '1 / -1' }}>
                          Ningún precio retenido: la cartola se valoriza con los precios del día.
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </section>
            </>
          ) : null}{' '}
          {tFile ? (
            <section className="fl-bk full">
              <div className="fl-bt">
                Archivo original<small>contenido sin transformar</small>
              </div>{' '}
              <div className="vnote">
                <svg className="pc-ic">
                  <use href="#c-documento" />
                </svg>
                <span>
                  <b>{c?.file}</b>
                  {' · '}
                  {c?.fileM}
                </span>
                <button className="btn btn-secondary tk-sm" type="button" onClick={download} disabled={!hasLines}>
                  Descargar original
                </button>
              </div>{' '}
              <div className="vk-w" data-vk-w="ct-file">
                <div className="vk-tt" data-vk-for="ct-file" />{' '}
                <div
                  className="eqt dense"
                  style={{
                    '--cols': '110px 110px 80px minmax(0,1.6fr) 140px 70px',
                    '--w': '760px',
                  }}
                  role="table"
                  aria-label="Líneas del archivo original"
                  data-vk="ct-file"
                  data-vk-name={`Archivo original ${c?.acc ?? ''}`}
                  data-vk-h=".eqh"
                  data-vk-r=".eqr"
                  data-vk-inline="1"
                >
                  <div className="eqh" role="row">
                    <span role="columnheader">Fecha</span>
                    <span role="columnheader">Cuenta</span>
                    <span role="columnheader">Código</span>
                    <span role="columnheader">Descripción del custodio</span>
                    <span role="columnheader" className="n">
                      Monto
                    </span>
                    <span role="columnheader">Moneda</span>
                  </div>{' '}
                  {(c?.lines ?? []).map((p: any, i112: number) => (
                    <div key={i112} className={`eqr ${p?.cls ?? ''}`} role="row">
                      <span className="muted">{p?.f}</span>
                      <span>{p?.a}</span>
                      <span className="mono">{p?.cod}</span>
                      <span>{p?.d}</span>
                      <span className="n">{p?.m}</span>
                      <span>{p?.mon}</span>
                    </div>
                  ))}
                </div>
              </div>{' '}
              <span className="mini">Las filas marcadas originaron una justificación.</span>
            </section>
          ) : null}{' '}
          {tHist ? (
            <section className="fl-bk full">
              <div className="fl-bt">
                Historial de la cartola<small>cada evento con su hora y su autor</small>
              </div>{' '}
              <ul className="vhist">
                {(hist ?? []).map((h: any, i113: number) => (
                  <li key={i113}>
                    <i />
                    <span>{h?.t}</span>
                    <span>{h?.at}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}{' '}
          {tWork ? (
            <div style={{ maxWidth: '900px', marginBottom: '22px' }}>
              <section className="eq-sec" aria-label="Casos de esta cartola">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      {'Casos de esta cartola · '}
                      {pendN}
                      {' de '}
                      {totN}
                      {' por resolver'}
                    </h2>
                    <p className="eq-lead">
                      Cada línea es un caso: una justificación o un precio. Clic en una línea para
                      trabajarla; la que estás trabajando queda marcada en azul.
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="ct-todo-w">
                  <div className="vk-tt" data-vk-for="ct-todo-w" />{' '}
                  <div
                    className="eqt dense"
                    style={{
                      '--cols': 'minmax(0,1.8fr) minmax(0,1.1fr) 200px 140px',
                      '--w': '720px',
                    }}
                    role="table"
                    aria-label="Casos de esta cartola"
                    data-vk="ct-todo-w"
                    data-vk-name="Qué falta para liberar"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                    data-vk-inline="1"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Justificación o precio</span>
                      <span role="columnheader">Tipo</span>
                      <span role="columnheader">Estado</span>
                      <span role="columnheader">Responsable</span>
                    </div>{' '}
                    {(todo ?? []).map((t: any, i114: number) => (
                      <button
                        key={i114}
                        className={`eqr ${t?.cls ?? ''}`}
                        type="button"
                        role="row"
                        aria-current={t?.cur}
                        title={t?.tip}
                        onClick={t?.pick}
                      >
                        <span>
                          {t?.t}
                          {t?.on ? (
                            <span
                              className="sub"
                              style={{ color: 'var(--accent-ink)', fontWeight: '500' }}
                            >
                              Trabajando en este caso
                            </span>
                          ) : null}
                        </span>
                        <span className="muted">{t?.tipo}</span>
                        <span>
                          <span className={`chip st-${t?.sc ?? ''}`}>{t?.st}</span>
                        </span>
                        <span>{t?.who}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          ) : null}{' '}
          {tAdd ? (
            <div style={{ display: 'grid', gap: '18px', maxWidth: '760px' }}>
              <p className="eq-lead" style={{ margin: '0' }}>
                {'Explica lo que queda de la diferencia de '}
                {secs0?.k}
                {': '}
                <b style={{ fontWeight: '500', color: 'var(--fg)' }}>{secs0?.appF}</b>. La
                justificación queda con tu nombre y con su evidencia.
              </p>{' '}
              <div className="field">
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  Tipo de justificación
                </span>
                <div className="vopts" role="group" aria-label="Tipo de justificación">
                  {(types ?? []).map((p: any, i115: number) => (
                    <button key={i115} type="button" aria-pressed={p?.on} onClick={p?.pick}>
                      {p?.lbl}
                    </button>
                  ))}
                </div>
              </div>{' '}
              <div className="field">
                <label htmlFor="c-add-desc">Descripción</label>
                <input
                  id="c-add-desc"
                  className="input"
                  placeholder="Ej.: comisión de custodia de noviembre no informada"
                  value={desc}
                  onChange={setDesc}
                  aria-invalid={errAdd || undefined}
                  aria-describedby={errAdd ? 'c-add-err' : undefined}
                />
                {errAdd ? (
                  <span id="c-add-err" className="mini" role="alert" style={{ color: 'var(--err)' }}>
                    Describe la justificación (al menos 5 caracteres) antes de agregarla.
                  </span>
                ) : null}
              </div>{' '}
              <div className="field">
                <label htmlFor="c-add-ev">Evidencia</label>
                <input
                  id="c-add-ev"
                  className="input"
                  placeholder="Correo del custodio, línea de cartola o documento"
                  value={ev}
                  onChange={setEv}
                />
              </div>{' '}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button className="btn btn-accent tk-sm" type="button" onClick={addJ}>
                  {'Agregar justificación por '}
                  {secs0?.appF}
                </button>
                {hasNext ? (
                  <button
                    className="btn btn-secondary tk-sm"
                    type="button"
                    onClick={addNext}
                    title={nextTip}
                  >
                    Agregar y pasar al siguiente caso
                    <svg className="pc-ic">
                      <use href="#c-siguiente" />
                    </svg>
                  </button>
                ) : null}
                {isAn ? (
                  <button className="btn btn-secondary tk-sm" type="button" onClick={goEsc}>
                    <svg className="pc-ic">
                      <use href="#c-reasignar" />
                    </svg>
                    Escalar a supervisor
                  </button>
                ) : null}
                <button className="btn btn-secondary tk-sm" type="button" onClick={backMain}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : null}{' '}
          {tRev ? (
            <div style={{ display: 'grid', gap: '22px', maxWidth: '900px' }}>
              <div className="vnote">
                <svg className="pc-ic">
                  <use href="#c-documento" />
                </svg>
                <span>
                  <b>
                    {'Revisión antes de aprobar · '}
                    {rv?.pos}
                  </b>
                  {' Propuesta por '}
                  {rv?.by}. Revisa el detalle y la evidencia: la aprobación queda con tu nombre,
                  como segunda firma.
                </span>
              </div>{' '}
              <div style={{ display: 'grid', gap: '6px' }}>
                <span className={`chip st-${rv?.sc ?? ''}`} style={{ justifySelf: 'start' }}>
                  {rv?.stL}
                </span>
                <h3 style={{ margin: '0', fontSize: '22px', fontWeight: '400', lineHeight: '1.3' }}>
                  {rv?.t}
                </h3>
                <span className="mini">{rv?.det}</span>
              </div>{' '}
              <div className="vkv">
                {(rv?.kv ?? []).map((b: any, i116: number) => (
                  <div key={i116}>
                    <span className="k">{b?.k}</span>
                    <span className="v">{b?.v}</span>
                  </div>
                ))}
              </div>{' '}
              <section className="eq-sec" aria-label="Efecto en el cuadre">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      {'Efecto en el cuadre · '}
                      {rv?.sec}
                    </h2>
                    <p className="eq-lead">
                      Cómo cambia lo que queda sin explicar si apruebas esta justificación.
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="ux-cartola-1">
                  <div className="vk-tt" data-vk-for="ux-cartola-1" />
                  <div
                    className="eqt dense"
                    style={{ '--cols': 'minmax(0,1.6fr) 160px', '--w': '520px' }}
                    role="table"
                    aria-label="Efecto en el cuadre"
                    data-vk="ux-cartola-1"
                    data-vk-name={`Efecto en el cuadre · ${rv?.sec ?? ''}`}
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    {(rv?.eff ?? []).map((e: any, i117: number) => (
                      <div key={i117} className={`eqr ${e?.cls ?? ''}`} role="row">
                        <span>{e?.k}</span>
                        <span className="n">{e?.v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>{' '}
              <section className="eq-sec" aria-label="Evidencia">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Evidencia · líneas del archivo original
                    </h2>
                    <p className="eq-lead">
                      {c?.file}
                      {' · '}
                      {c?.fileM}
                    </p>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="ux-cartola-2">
                  <div className="vk-tt" data-vk-for="ux-cartola-2" />
                  <div
                    className="eqt dense"
                    style={{ '--cols': '110px 70px minmax(0,1.6fr) 140px 70px', '--w': '640px' }}
                    role="table"
                    aria-label="Evidencia"
                    data-vk="ux-cartola-2"
                    data-vk-name="Evidencia · líneas del archivo original"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      <span role="columnheader">Cuenta</span>
                      <span role="columnheader">Código</span>
                      <span role="columnheader">Descripción del custodio</span>
                      <span role="columnheader" className="n">
                        Monto
                      </span>
                      <span role="columnheader">Moneda</span>
                    </div>{' '}
                    {(rv?.lines ?? []).map((p: any, i118: number) => (
                      <div key={i118} className="eqr" role="row">
                        <span>{p?.a}</span>
                        <span className="mono">{p?.cod}</span>
                        <span>{p?.d}</span>
                        <span className="n">{p?.m}</span>
                        <span>{p?.mon}</span>
                      </div>
                    ))}{' '}
                    {rv?.noLines ? (
                      <div className="eqr" role="row">
                        <span
                          className="muted"
                          style={{ gridColumn: '1 / -1', whiteSpace: 'normal' }}
                        >
                          Sin línea en el archivo: la evidencia es la referencia indicada arriba.
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </section>{' '}
              <section className="eq-sec" aria-label="Historial">
                <div className="eq-h">
                  <div>
                    <h2 className="card-t" style={{ margin: '0' }}>
                      Historial de la cartola
                    </h2>
                  </div>
                </div>{' '}
                <ul className="vhist">
                  {(rv?.hist ?? []).map((h: any, i119: number) => (
                    <li key={i119}>
                      <i />
                      <span>{h?.t}</span>
                      <span>{h?.at}</span>
                    </li>
                  ))}
                </ul>
              </section>{' '}
              <div className="field">
                <label htmlFor="c-rev-com">
                  {'Comentario para '}
                  {rv?.by}
                </label>
                <textarea
                  id="c-rev-com"
                  className="input"
                  rows={3}
                  style={{ height: 'auto', padding: '12px 16px' }}
                  placeholder="Obligatorio si la devuelves; opcional si la apruebas"
                  value={rv?.com ?? ''}
                  onChange={rv?.setCom}
                  aria-invalid={rv?.errDev || undefined}
                  aria-describedby={rv?.errDev ? 'c-rev-err' : undefined}
                />
                {rv?.errDev ? (
                  <span id="c-rev-err" className="mini" role="alert" style={{ color: 'var(--err)' }}>
                    Para devolverla escribe el motivo (al menos 5 caracteres): lo lee quien la propuso.
                  </span>
                ) : null}
              </div>{' '}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {rv?.can ? (
                  <button className="btn btn-accent tk-sm" type="button" onClick={rv?.ok}>
                    <svg className="pc-ic">
                      <use href="#c-aprobar" />
                    </svg>
                    {rv?.okL}
                  </button>
                ) : null}{' '}
                {rv?.hasNext ? (
                  <button className="btn btn-secondary tk-sm" type="button" onClick={rv?.okNext}>
                    {rv?.okL}
                    {' y revisar la siguiente'}
                  </button>
                ) : null}{' '}
                {rv?.can ? (
                  <button className="btn btn-secondary tk-sm" type="button" onClick={rv?.back}>
                    Devolver con comentario
                  </button>
                ) : null}{' '}
                <button className="btn btn-secondary tk-sm" type="button" onClick={backMain}>
                  Volver a la cartola
                </button>
              </div>
            </div>
          ) : null}{' '}
          {tEsc ? (
            <div className="fl-dg">
              <div style={{ display: 'grid', gap: '18px', alignContent: 'start' }}>
                <span className="vdraft">
                  <svg className="pc-ic">
                    <use href="#c-asistente" />
                  </svg>
                  Borrador preparado por varenne con la cartola, sus justificaciones y el historial.
                  Revísalo antes de enviar.
                </span>{' '}
                <div className="field">
                  <span className="eyebrow" style={{ fontSize: '12px' }}>
                    Prioridad
                  </span>
                  <div className="vopts" role="group" aria-label="Prioridad">
                    {(prios ?? []).map((p: any, i120: number) => (
                      <button key={i120} type="button" aria-pressed={p?.on} onClick={p?.pick}>
                        {p?.lbl}
                      </button>
                    ))}
                  </div>
                </div>{' '}
                <div className="field">
                  <label htmlFor="c-esc-que">Qué pasa</label>
                  <textarea
                    id="c-esc-que"
                    className="input"
                    rows={5}
                    style={{ height: 'auto', padding: '12px 16px' }}
                    defaultValue={esc?.que}
                  />
                </div>{' '}
                <div className="field">
                  <label htmlFor="c-esc-ask">Qué necesitas que decida</label>
                  <textarea
                    id="c-esc-ask"
                    className="input"
                    rows={3}
                    style={{ height: 'auto', padding: '12px 16px' }}
                    defaultValue={esc?.ask}
                    aria-invalid={errEsc || undefined}
                    aria-describedby={errEsc ? 'c-esc-err' : undefined}
                  />
                  {errEsc ? (
                    <span id="c-esc-err" className="mini" role="alert" style={{ color: 'var(--err)' }}>
                      Escribe qué necesitas que decida el supervisor.
                    </span>
                  ) : null}
                </div>
              </div>{' '}
              <div style={{ display: 'grid', gap: '18px', alignContent: 'start' }}>
                <section className="fl-bk">
                  <div className="fl-bt">Qué revisó varenne antes de escalar</div>
                  <ul className="vchk">
                    {(esc?.checks ?? []).map((k: any, i121: number) => (
                      <li key={i121}>
                        <svg className="pc-ic">
                          <use href="#c-aprobar" />
                        </svg>
                        <span>{k}</span>
                      </li>
                    ))}
                  </ul>
                </section>{' '}
                <div className="vai">
                  <span className="vdraft">
                    <svg className="pc-ic">
                      <use href="#c-asistente" />
                    </svg>
                    Pre-análisis de varenne
                  </span>
                  <b>{esc?.hip}</b>
                  <span className="mini">Es una propuesta: la confirma una persona.</span>
                </div>{' '}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-accent tk-sm" type="button" onClick={sendEsc}>
                    <svg className="pc-ic">
                      <use href="#c-enviar" />
                    </svg>
                    Enviar escalamiento
                  </button>
                  <button className="btn btn-secondary tk-sm" type="button" onClick={backMain}>
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
