// Cuerpo de Activos (D2 · Datos · activos): tabla con sus pestañas, ficha del activo, alta de activo y «Ver como».
// Una sola implementación para /bpo/activos y /cliente/activos: cada ruta pone su barra, menú y migas, y monta
// este cuerpo. La mecánica está en ./Activos.logica.ts; los estilos, en ./ActivosCuerpo.css.
// Alcance: en el cliente, la firma activa; en el BPO, las firmas del selector «Cliente» (una o las 4: «en carteras»
// y la posición se abren por cliente). Lo hecho en la sesión vive en los mapas de @/comp/sesion (ver docs/ACCIONES.md).
import { useDC } from '@/comp/dc'
import { Fragment, use, useRef } from 'react'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { firmasVisibles as firmasDelSelector, useClienteBpo } from '@/datos/cliente-bpo'
import { firmaActiva } from '@/datos/firma-seleccion'
import {
  ALTAS_ACTIVO,
  ATRIBUTOS_ACTIVO,
  ATRIBUTOS_DEFINIDOS,
  DECISIONES_ALTA,
  DOCUMENTOS_ACTIVO,
  useAhora,
  useMapa,
} from '@/comp/sesion'
import { fijarAlcance, prepararActivos } from './Activos.fuente'
import Component from './Activos.logica'

export type LadoActivos = 'bpo' | 'cliente'

export default function ActivosCuerpo({ lado }: { lado: LadoActivos }) {
  const [cliente] = useClienteBpo()
  const firmas = lado === 'bpo' ? firmasDelSelector(cliente) : [firmaActiva()]
  // Carga (una vez) los datos de las firmas a la vista; mientras llegan, la ruta muestra su Suspense.
  use(prepararActivos(firmas))
  fijarAlcance(firmas)
  const atributos = useMapa(ATRIBUTOS_ACTIVO)
  const definidos = useMapa(ATRIBUTOS_DEFINIDOS)
  const altas = useMapa(ALTAS_ACTIVO)
  const decisiones = useMapa(DECISIONES_ALTA)
  const documentos = useMapa(DOCUMENTOS_ACTIVO)
  const ahora = useAhora()
  const archivo = useRef<HTMLInputElement>(null)
  const dc_ = useDC(Component, { lado, alcance: firmas.join(','), atributos, definidos, altas, decisiones, documentos, ahora })
  const {
    allChk,
    apply,
    applyLabel,
    attrErr,
    asof,
    attrs,
    canDelete,
    cancelAttr,
    cf,
    chkWord,
    clearFilters,
    closeAll,
    creating,
    cur,
    delAttr,
    dt,
    editSel,
    empty,
    fullCls,
    goAttr,
    goDef,
    goHist,
    goMkt,
    hasSel,
    headline,
    ht,
    isAttr,
    isDef,
    isHist,
    isMkt,
    ma,
    meta,
    nAssets,
    nAttrs,
    nChk,
    nHist,
    nName,
    nT,
    nTLista,
    nTSi,
    nTTexto,
    nVals,
    newAttr,
    onNName,
    onNVals,
    onTkBody,
    onTkTitle,
    onVal,
    onValTxt,
    openTk,
    pillList,
    pillsLabel,
    posHead,
    rows,
    saveAttr,
    sel,
    selMiss,
    selNone,
    showPillBtn,
    showPills,
    sinVista,
    t,
    tHist,
    tk,
    tkBody,
    tkChips,
    tkErr,
    tkId,
    tkN,
    tkNoun,
    tkP,
    tkPn,
    tkPu,
    tkScopes,
    tkSend,
    tkTitle,
    toggleAll,
    toggleFull,
    togglePills,
    types,
    val,
  } = dc_
  return (
    <>
    <div className="pg">
      <div className="page-head" style={{ alignItems: 'center' }}>
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>{headline}</h1> <div className="pg-meta">{meta}</div>
        </div>{' '}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {lado === 'bpo' ? <SelectorClienteBpo /> : null}{' '}
          {showPillBtn ? (
            <button className="btn btn-ghost" type="button" onClick={togglePills}>
              {pillsLabel}
            </button>
          ) : null}{' '}
          {isAttr ? (
            <button className="btn btn-secondary" type="button" onClick={openTk}>
              Pedir ticket
            </button>
          ) : null}{' '}
          <button className="btn btn-accent tk-sm" type="button" onClick={ma?.openNew}>
            <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 4.5v11M4.5 10h11" />
            </svg>
            Nuevo activo
          </button>{' '}
          <span className="mini">Ver como</span>{' '}
          <div className="seg" role="group" aria-label="Ver como">
            {(ma?.roles ?? []).map((r: any, i0: number) => (
              <button key={i0} type="button" aria-pressed={r?.on} onClick={r?.pick}>
                {r?.lbl}
              </button>
            ))}
          </div>
        </div>
      </div>{' '}
      <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
      <div className="tabs" role="tablist" aria-label="Vistas de activos">
        <button className="tab" role="tab" aria-selected={t?.def} type="button" onClick={goDef}>
          Definición
        </button>{' '}
        <button className="tab" role="tab" aria-selected={t?.mkt} type="button" onClick={goMkt}>
          Mercado<span className="n">opcional</span>
        </button>{' '}
        <button
          className="tab"
          role="tab"
          aria-selected={t?.attr}
          type="button"
          onClick={goAttr}
        >
          Atributos<span className="n">{nAttrs}</span>
        </button>{' '}
        <button className="tab" role="tab" aria-selected={tHist} type="button" onClick={goHist}>
          Histórico<span className="n">{nHist}</span>
        </button>{' '}
        <button
          className="tab"
          role="tab"
          aria-selected={ma?.tApr}
          type="button"
          onClick={ma?.goApr}
        >
          Altas y cambios<span className="n">{ma?.nPend}</span>
        </button>
      </div>{' '}
      {isHist ? (
        <section className="hx" aria-label={ht?.title}>
          <div className="hx-top">
            <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
              <h2>{ht?.title}</h2>
              <p>{ht?.sub}</p>
            </div>{' '}
            <div className="hx-acts">
              {ht?.hasClear ? (
                <button className="btn btn-ghost" type="button" onClick={ht?.clear}>
                  Quitar filtros
                </button>
              ) : null}
              <button className="btn btn-secondary" type="button" onClick={ht?.exp}>
                Exportar
              </button>
            </div>
          </div>{' '}
          <div className="hx-fb" role="group" aria-label="Filtros del histórico">
            {ht?.hasDates ? (
              <>
                <label className="hx-f">
                  <span>Desde</span>
                  <input
                    className="input"
                    type="date"
                    value={ht?.from}
                    min={ht?.min}
                    max={ht?.max}
                    onChange={ht?.onFrom}
                  />
                </label>
                <label className="hx-f">
                  <span>Hasta</span>
                  <input
                    className="input"
                    type="date"
                    value={ht?.to}
                    min={ht?.min}
                    max={ht?.max}
                    onChange={ht?.onTo}
                  />
                </label>
              </>
            ) : null}{' '}
            {(ht?.sels ?? []).map((fl: any, i1: number) => (
              <label key={i1} className="hx-f">
                <span>{fl?.label}</span>
                <select className="input" onChange={fl?.on}>
                  {(fl?.opts ?? []).map((o: any, i2: number) => (
                    <option key={i2} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.n}
                    </option>
                  ))}
                </select>
              </label>
            ))}{' '}
            {ht?.hasQ ? (
              <label className="hx-f hx-q">
                <span>Buscar</span>
                <input
                  className="input"
                  type="search"
                  value={ht?.q}
                  placeholder={ht?.qph}
                  onChange={ht?.onQ}
                />
              </label>
            ) : null}
          </div>{' '}
          <div className="hx-sum" role="status">
            <b>{ht?.count}</b>
            <span>{ht?.order}</span>
            <span className="hx-tip">
              Clic en el título de una columna para ordenar; otro clic invierte el orden.
            </span>
          </div>{' '}
          <div className="hx-box">
            <div className="vk-w" data-vk-w="ux-activos-1">
              <div className="vk-tt" data-vk-for="ux-activos-1" />
              <div
                className="hx-t"
                role="table"
                aria-label={ht?.title}
                data-vk="ux-activos-1"
                data-vk-name={ht?.title}
                data-vk-h=".hx-hd"
                data-vk-r=".hx-r:not(.hx-hd)"
                data-vk-off="sort"
              >
                <div className="hx-r hx-hd" role="row">
                  {(ht?.cols ?? []).map((c: any, i3: number) => (
                    <div key={i3} className={c?.cls} role="columnheader" aria-sort={c?.aria}>
                      <button
                        className="hx-sb"
                        type="button"
                        title={c?.title}
                        onClick={c?.sort}
                      >
                        {c?.label}
                        <i className="hx-ar" aria-hidden="true">
                          {c?.ar}
                        </i>
                      </button>
                    </div>
                  ))}
                </div>{' '}
                {(ht?.rows ?? []).map((r: any, i4: number) => (
                  <div key={i4} className={`hx-r ${r?.cls ?? ''}`} role="row">
                    {(r?.c ?? []).map((c: any, i5: number) => (
                      <div key={i5} className={c?.cls} role="cell">
                        {c?.isChip ? (
                          <span className={`hx-chip ${c?.chip ?? ''}`}>{c?.t}</span>
                        ) : null}
                        {c?.isTxt ? <span className="hx-v">{c?.t}</span> : null}
                        {c?.hasS ? <span className="hx-sub">{c?.s}</span> : null}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>{' '}
            {ht?.empty ? (
              <div className="hx-empty">
                <span>Ningún registro coincide con estos filtros.</span>
                <button className="btn btn-secondary" type="button" onClick={ht?.clear}>
                  Quitar filtros
                </button>
              </div>
            ) : null}
          </div>{' '}
          <div className="hx-pg">
            <label>
              Filas
              <select className="input" aria-label="Filas por página" onChange={ht?.onSize}>
                {(ht?.sizes ?? []).map((o: any, i6: number) => (
                  <option key={i6} value={o?.v} data-sel={o?.sel || undefined}>
                    {o?.n}
                  </option>
                ))}
              </select>
            </label>{' '}
            <span>
              {ht?.pageTxt}
              {' · '}
              {ht?.pgOf}
            </span>{' '}
            <div className="hx-nav">
              <button
                className="btn btn-secondary"
                type="button"
                disabled={ht?.noPrev}
                onClick={ht?.first}
              >
                Primera
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                disabled={ht?.noPrev}
                onClick={ht?.prev}
              >
                Anterior
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                disabled={ht?.noNext}
                onClick={ht?.next}
              >
                Siguiente
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                disabled={ht?.noNext}
                onClick={ht?.last}
              >
                Última
              </button>
            </div>
          </div>
        </section>
      ) : null}{' '}
      {showPills ? (
        <div className="ac-pills">
          {(pillList ?? []).map((p: any, i7: number) => (
            <button
              key={i7}
              className="ac-pill"
              type="button"
              aria-pressed={p?.onStr}
              onClick={p?.pick}
            >
              <b>
                <i className={`sq ${p?.sq ?? ''}`} />
                {p?.t}
              </b>
              <span className="s">{p?.s}</span>
            </button>
          ))}
        </div>
      ) : null}{' '}
      {ma?.isApr ? (
        <>
          <p className="eq-lead" style={{ margin: '0 0 12px' }}>
            Activos creados a mano y cambios propuestos a sus condiciones. Quien propone no
            aprueba: todo queda «Por aprobar» hasta que otra persona lo revisa; recién entonces
            se usa para valorizar y la versión anterior queda en el historial (cuatro ojos).
          </p>{' '}
          <div className="ma-t" role="table" aria-label="Altas manuales de activos">
            <div className="ma-h" role="row">
              <span>Activo</span>
              <span>Tipo · alcance</span>
              <span>Emisor</span>
              <span>Fuente o vigencia</span>
              <span>Propuesto por</span>
              <span>Estado</span>
              <span />
            </div>{' '}
            {(ma?.list ?? []).map((m: any, i8: number) => (
              <div key={i8} className="ma-r" role="row">
                <span>
                  <b>{m?.name}</b>
                  <span className="sub mono">{m?.ids}</span>
                </span>
                <span>
                  {m?.tipo}
                  <span className="sub">{m?.cc}</span>
                </span>
                <span>{m?.issuer}</span>
                <span>
                  {m?.src}
                  <span className="sub">{m?.freq}</span>
                </span>
                <span>
                  {m?.maker}
                  <span className="sub">{m?.at}</span>
                </span>
                <span>
                  <span className={`chip ${m?.stCls ?? ''}`}>{m?.stLbl}</span>
                </span>
                <span>
                  <button className="btn btn-secondary tk-sm" type="button" onClick={m?.open}>
                    Revisar
                  </button>
                </span>
              </div>
            ))}{' '}
            {ma?.none ? (
              <div className="ac-empty">
                Todavía no hay altas ni cambios propuestos.
                <br />
                <button className="btn btn-secondary" type="button" onClick={ma?.openNew}>
                  Crear un activo
                </button>
              </div>
            ) : null}
          </div>
        </>
      ) : null}{' '}
      {sinVista ? <div className="ac-empty">{sinVista}</div> : null}{' '}
      {isDef ? (
        <>
          <div className="ac-types" role="group" aria-label="Filtrar por tipo de instrumento">
            {(types ?? []).map((t: any, i9: number) => (
              <button
                key={i9}
                className="ac-ty"
                type="button"
                aria-pressed={t?.onStr}
                onClick={t?.pick}
              >
                {t?.name}
                <i className="n">{t?.n}</i>
              </button>
            ))}{' '}
            <span className="ac-sep" />{' '}
            <span className="ac-pur">
              <span className="mini">Con impedimento en</span>
              {(cf?.pur ?? []).map((p: any, i10: number) => (
                <button
                  key={i10}
                  className="ac-ty"
                  type="button"
                  aria-pressed={p?.on}
                  onClick={p?.pick}
                >
                  {p?.l}
                  <i className="n">{p?.n}</i>
                </button>
              ))}
            </span>
          </div>{' '}
          <div className="ac-lgbar">
            <div className="lg" aria-label="Leyenda">
              <span>
                <b>I</b>
                {' identidad · '}
                <b>T</b>
                {' términos para valorizar · '}
                <b>F</b>
                {' flujos calculables · '}
                <b>P</b>
                {' apto para publicar'}
              </span>
              <span>
                <i className="sq ok" />
                Disponible
              </span>
              <span>
                <i className="sq resp" />
                Falta
              </span>
              <span>
                <i className="sq err" />
                En conflicto
              </span>
              <span>
                <i
                  className="sq"
                  style={{
                    background: 'transparent',
                    boxShadow: 'inset 0 0 0 2px var(--s-wait)',
                  }}
                />
                Preliminar
              </span>
              <span>
                <i className="sq pend" />
                No evaluado, no soportado o no aplica
              </span>
            </div>{' '}
            <span className="mini">
              {'Estado de preparación '}
              {asof}. Posición: valor en millones de CLP (dólar observado del corte) y peso en la firma.
            </span>
          </div>{' '}
          <div className="vk-w" data-vk-w="ac-d">
            <div className="vk-tt" data-vk-for="ac-d" />
            <div
              className="ac-tb ac-d"
              role="table"
              aria-label="Activos tal como están definidos en varenne"
              data-vk="ac-d"
              data-vk-name="Activos · definición"
              data-vk-h=".ac-h"
              data-vk-r=".ac-r"
            >
              <div className="ac-h">
                <span>Activo</span>
                <span>Tipo · clase</span>
                <span>Emisor</span>
                <span>En carteras</span>
                <span className="n">{posHead}</span>
                <span>Fuente de precio</span>
                <span>Preparación por propósito</span>
                <span>Estado</span>
                <span>Definido por</span>
              </div>{' '}
              {(rows ?? []).map((r: any, i11: number) => (
                <div key={i11} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.openStr}>
                  <button className="ac-nm" type="button" onClick={r?.open}>
                    {r?.name}
                    <span className="sub">{r?.ids}</span>
                  </button>{' '}
                  <span>
                    {r?.tipo}
                    <span className="sub">{r?.clsCcy}</span>
                  </span>{' '}
                  <span>{r?.issuer}</span>{' '}
                  <span>
                    {r?.nPort}
                    <span className="sub">{r?.custs}</span>
                  </span>{' '}
                  <span className="n">
                    {r?.pos}
                    <span className="sub">{r?.posSub}</span>
                  </span>{' '}
                  <span>
                    {r?.src}
                    <span className="sub">{r?.freq}</span>
                  </span>{' '}
                  <span className="rd-c">
                    <span className="rd" role="img" aria-label={r?.rdA}>
                      {(r?.rd ?? []).map((d: any, i12: number) => (
                        <i key={i12} className={d?.c} title={d?.t}>
                          {d?.k}
                        </i>
                      ))}
                    </span>
                    <span className={`sub ${r?.rdNextCls ?? ''}`}>{r?.rdNext}</span>
                  </span>{' '}
                  <span>
                    <span className={`chip ${r?.estCls ?? ''}`}>{r?.est}</span>
                  </span>{' '}
                  <span>
                    {r?.by}
                    <span className="sub">{r?.bySub}</span>
                  </span>
                </div>
              ))}{' '}
              {empty ? (
                <div className="ac-empty">
                  Ningún activo coincide con estos filtros.
                  <br />
                  <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                    Quitar filtros
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : null}{' '}
      {isMkt ? (
        <>
          <div className="ac-band">
            <div style={{ display: 'grid', gap: '2px' }}>
              <b>Datos de mercado · opcional</b>
              <span className="mini">
                varenne no depende de esta vista para cuadrar. Es información de mercado y de la
                firma: rating interno, riesgo y rentabilidad.
              </span>
            </div>{' '}
            <div className="lg">
              <span>
                <i className="sq ok" />
                Verde = precio del día
              </span>
              <span>
                <i className="sq stale" />
                Precio desfasado
              </span>
              <span>
                <i className="sq dif" />
                Petróleo = informativo (difiere de la cartola, concentración)
              </span>
            </div>
          </div>{' '}
          <div className="vk-w" data-vk-w="ac-m">
            <div className="vk-tt" data-vk-for="ac-m" />
            <div
              className="ac-tb ac-m"
              role="table"
              aria-label="Datos de mercado de los activos"
              data-vk="ac-m"
              data-vk-name="Activos · datos de mercado"
              data-vk-h=".ac-h"
              data-vk-r=".ac-r"
            >
              <div className="ac-h">
                <span>Instrumento</span>
                <span>Emisor</span>
                <span>Rating</span>
                <span>Riesgo</span>
                <span className="n">Var. 12 m</span>
                <span className="n">Vol. 3 años</span>
                <span className="n">Valor, MM CLP</span>
                <span className="n">Peso</span>
                <span>Estado de precio</span>
              </div>{' '}
              {(rows ?? []).map((r: any, i13: number) => (
                <div key={i13} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.openStr}>
                  <button className="ac-nm" type="button" onClick={r?.open}>
                    {r?.name}
                    <span className="sub">{r?.ids}</span>
                  </button>{' '}
                  <span>{r?.issuer}</span>
                  <span>
                    {r?.rating}
                    <span className="sub">{r?.agency}</span>
                  </span>{' '}
                  <span>
                    <span className="ac-risk">
                      <i className={r?.r1} />
                      <i className={r?.r2} />
                      <i className={r?.r3} />
                      <i className={r?.r4} />
                      <i className={r?.r5} />
                      <i className={r?.r6} />
                      <i className={r?.r7} />
                    </span>
                    {r?.risk}
                  </span>{' '}
                  <span className={`n ${r?.v12Cls ?? ''}`}>{r?.var12}</span>
                  <span className="n">{r?.vol}</span>
                  <span className="n">{r?.pos}</span>
                  <span className="n">{r?.w}</span>{' '}
                  <span>
                    <span className={`chip ${r?.pchip ?? ''}`}>{r?.pstate}</span>
                  </span>
                </div>
              ))}{' '}
              {empty ? (
                <div className="ac-empty">
                  Ningún activo coincide con este filtro.
                  <br />
                  <button className="btn btn-secondary" type="button" onClick={clearFilters}>
                    Quitar filtro
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : null}{' '}
      {isAttr ? (
        <div className="ac-grid">
          <div style={{ display: 'grid', gap: '10px' }}>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span className="eyebrow" style={{ fontSize: '12px' }}>
                Atributos del cliente
              </span>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={newAttr}
                style={{ height: '32px', padding: '0 12px' }}
              >
                Nuevo atributo
              </button>
            </div>{' '}
            <div className="ac-list">
              {(attrs ?? []).map((a: any, i14: number) => (
                <button
                  key={i14}
                  className="ac-it"
                  type="button"
                  aria-pressed={a?.onStr}
                  onClick={a?.pick}
                >
                  <b>{a?.name}</b>
                  <small>
                    {a?.type}
                    {' · '}
                    {a?.vals}
                  </small>
                  <small>
                    {a?.filled}
                    {' de '}
                    {nAssets}
                    {' con valor'}
                  </small>
                </button>
              ))}
            </div>{' '}
            {creating ? (
              <div className="ac-frm">
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  Nuevo atributo
                </span>{' '}
                <label htmlFor="acNName">Nombre</label>
                <input
                  id="acNName"
                  className="ac-sel"
                  value={nName}
                  onChange={onNName}
                  placeholder="Por ejemplo: Mandato"
                />{' '}
                <label>Tipo</label>{' '}
                <div
                  className="seg"
                  role="group"
                  aria-label="Tipo de atributo"
                  style={{ justifySelf: 'start' }}
                >
                  <button type="button" aria-pressed={nT?.lista} onClick={nTLista}>
                    Lista
                  </button>
                  <button type="button" aria-pressed={nT?.texto} onClick={nTTexto}>
                    Texto
                  </button>
                  <button type="button" aria-pressed={nT?.si} onClick={nTSi}>
                    Sí o no
                  </button>
                </div>{' '}
                {nT?.isLista ? (
                  <>
                    <label htmlFor="acNVals">Valores (separados por coma)</label>
                    <input
                      id="acNVals"
                      className="ac-sel"
                      value={nVals}
                      onChange={onNVals}
                      placeholder="Core, Satélite, Liquidez"
                    />
                  </>
                ) : null}{' '}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn btn-accent"
                    type="button"
                    onClick={saveAttr}
                    style={{ height: '36px' }}
                  >
                    Crear atributo
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={cancelAttr}>
                    Cancelar
                  </button>
                </div>{' '}
                <span className="mini">
                  Los atributos del cliente solo agrupan y rotulan reportes; nunca cambian la
                  valorización. Quedan en la bitácora con autor y fecha.
                </span>
              </div>
            ) : null}{' '}
            {canDelete ? (
              <button
                className="btn btn-ghost"
                type="button"
                onClick={delAttr}
                style={{ justifySelf: 'start', color: 'var(--err)' }}
              >
                Eliminar «{cur?.name}»
              </button>
            ) : null}
          </div>{' '}
          <div style={{ display: 'grid', gap: '12px' }}>
            <div className="ac-bulk">
              <span style={{ font: '500 14px/1.3 var(--font-sans)' }}>
                {nChk} {chkWord}
              </span>{' '}
              <span style={{ font: '400 13px/1.3 var(--font-sans)', color: 'var(--fg-muted)' }}>
                Poblar «{cur?.name}» con
              </span>{' '}
              {cur?.isList ? (
                <select className="ac-sel" onChange={onVal} aria-label="Valor">
                  {(cur?.options ?? []).map((o: any, i15: number) => (
                    <option key={i15} value={o?.v} data-sel={o?.sel || undefined}>
                      {o?.v}
                    </option>
                  ))}
                </select>
              ) : null}{' '}
              {cur?.isFree ? (
                <input
                  className="ac-sel"
                  value={val}
                  onChange={onValTxt}
                  placeholder="Valor"
                  aria-label="Valor"
                  style={{ minWidth: '200px' }}
                />
              ) : null}{' '}
              <button
                className="btn btn-accent"
                type="button"
                onClick={apply}
                style={{ height: '36px' }}
              >
                {applyLabel}
              </button>{' '}
              <button className="btn btn-ghost" type="button" onClick={selMiss}>
                Seleccionar sin valor
              </button>{' '}
              <button className="btn btn-ghost" type="button" onClick={selNone}>
                Quitar selección
              </button>
            </div>{' '}
            {attrErr ? (
              <div className="ma-note err" role="alert">
                {attrErr}
              </div>
            ) : null}{' '}
            <div className="lg" aria-label="Leyenda de valores">
              <span>
                <i className="sq resp" />
                Ciruela = sin valor (por definir)
              </span>
              <span>
                <i className="sq ok" />
                Verde = aplicado en esta sesión (se puede deshacer)
              </span>
            </div>{' '}
            <div className="vk-w" data-vk-w="ac-a">
              <div className="vk-tt" data-vk-for="ac-a" />
              <div
                className="ac-tb ac-a"
                role="table"
                aria-label="Valor del atributo por activo"
                data-vk="ac-a"
                data-vk-name="Activos · valor del atributo"
                data-vk-h=".ac-h"
                data-vk-r=".ac-r"
                data-vk-sel="1"
              >
                <div className="ac-h">
                  <button
                    className="ac-cb"
                    type="button"
                    role="checkbox"
                    aria-checked={allChk}
                    aria-label="Seleccionar todos los activos"
                    onClick={toggleAll}
                  >
                    <svg viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M2 6.5l2.5 2.5L10 3.5" />
                    </svg>
                  </button>
                  <span>Activo</span>
                  <span>Tipo</span>
                  <span>{cur?.name}</span>
                  <span>Última edición</span>
                </div>{' '}
                {(rows ?? []).map((r: any, i16: number) => (
                  <div key={i16} className={`ac-r ${r?.cls ?? ''}`} aria-selected={r?.chkStr}>
                    <button
                      className="ac-cb"
                      type="button"
                      role="checkbox"
                      aria-checked={r?.chkStr}
                      aria-label={`Seleccionar ${r?.name ?? ''}`}
                      onClick={r?.toggle}
                    >
                      <svg viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2 6.5l2.5 2.5L10 3.5" />
                      </svg>
                    </button>{' '}
                    <button className="ac-nm" type="button" onClick={r?.open}>
                      {r?.name}
                      <span className="sub">{r?.ids}</span>
                    </button>{' '}
                    <span>{r?.tipo}</span>{' '}
                    <span>
                      <button
                        className={`ac-at ${r?.curCls ?? ''}`}
                        type="button"
                        onClick={r?.setOne}
                        title="Un clic asigna el valor elegido arriba"
                      >
                        {r?.curVal}
                      </button>
                    </span>{' '}
                    <span className="sub" style={{ fontSize: '12px' }}>
                      {r?.edited}
                    </span>
                  </div>
                ))}
              </div>
            </div>{' '}
            <span className="mini">
              Un clic en el valor lo asigna de a uno con el valor elegido arriba; la casilla y
              «Aplicar» lo hacen en lote. Todo se puede deshacer. ¿Es un cambio grande? Usa
              «Pedir ticket» y varenne lo aplica por SQL, más rápido que a mano.
            </span>
          </div>
        </div>
      ) : null}
    </div>{' '}
    {hasSel ? (
      <>
        <div className="dv" onClick={closeAll} />{' '}
        <aside className={`dr ${fullCls ?? ''}`} aria-label="Ficha del activo">
          <div className="dr-head">
            <div className="top">
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}
              >
                <span className="tag">{sel?.ids}</span>
                <span className={`chip ${sel?.estCls ?? ''}`}>{sel?.est}</span>
                <span className={`chip ${sel?.pchip ?? ''}`}>{sel?.pstate}</span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label="Ampliar o restaurar"
                  onClick={toggleFull}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                  </svg>
                </button>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label="Cerrar"
                  onClick={closeAll}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                  </svg>
                </button>
              </div>
            </div>{' '}
            <h3>{sel?.name}</h3>{' '}
            <span className="pg-meta">
              {sel?.cls}
              {' · '}
              {sel?.ccy}
              {' · '}
              {sel?.issuer}
              {' · '}
              {sel?.nPort}
                {" · "}{asof}
            </span>{' '}
            <div className={`ac-imp ${cf?.impCls ?? ''}`} role="status">
              <b>{cf?.imp}</b>
              <span>{cf?.consult}</span>
            </div>{' '}
            <div className="tabs" role="tablist">
              {(cf?.tabs ?? []).map((tb: any, i17: number) => (
                <button
                  key={i17}
                  className="tab"
                  role="tab"
                  type="button"
                  aria-selected={tb?.on}
                  onClick={tb?.pick}
                >
                  {tb?.l}
                </button>
              ))}
            </div>
          </div>{' '}
          <div className="dr-body">
            {dt?.isRes ? (
              <>
                <div className="rd-g" aria-label="Preparación por propósito">
                  {(cf?.rd ?? []).map((d: any, i18: number) => (
                    <div key={i18}>
                      <span>{d?.l}</span>
                      <span>
                        <span className={`chip ${d?.c ?? ''}`}>{d?.st}</span>
                      </span>
                      <small>{d?.d}</small>
                    </div>
                  ))}
                </div>{' '}
                <div className="ac-fs">
                  <div>
                    <span>Tipo · clase de activo</span>
                    <b>{sel?.tipo}</b>
                    <span>{sel?.clsCcy}</span>
                  </div>{' '}
                  <div>
                    <span>Fuente de precio · frecuencia</span>
                    <b>{sel?.src}</b>
                    <span>
                      {sel?.freq}
                      {' · '}
                      {sel?.pxLine}
                    </span>
                  </div>{' '}
                  <div>
                    <span>Atributos de reporte</span>
                    <b>{sel?.pct}</b>
                    <span>
                      {sel?.pctSub}
                      {' · definido por '}
                      {sel?.by}
                      {', '}
                      {sel?.bySub}
                    </span>
                  </div>{' '}
                  <div>
                    <span>Rating · riesgo</span>
                    <b>{sel?.mkt?.rating}</b>
                    <span>{sel?.mkt?.sub}</span>
                  </div>
                </div>{' '}
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>{sel?.accTitle}</b>
                    <span className="pg-meta">{sel?.posLine}</span>
                  </div>{' '}
                  <div
                    className="ac-acc"
                    style={{
                      color: 'var(--fg-muted)',
                      fontSize: '12px',
                      borderBottom: '1px solid var(--line-2)',
                    }}
                  >
                    <span>Cartera · cliente</span>
                    <span className="n" style={{ fontWeight: '400' }}>
                      Cantidad
                    </span>
                    <span className="n" style={{ fontWeight: '400' }}>
                      Valor, MM
                    </span>
                    <span className="n" style={{ fontWeight: '400' }}>
                      Peso
                    </span>
                    <span>Peso en la cartera</span>
                    <span className="n" style={{ fontWeight: '400' }}>
                      Contribución
                    </span>
                  </div>{' '}
                  {(sel?.ports ?? []).map((p: any, i19: number) => (
                    <div key={i19} className="ac-acc">
                      <span>
                        {p?.name}
                        <span className="sub">{p?.acc}</span>
                      </span>
                      <span className="n">{p?.qty}</span>
                      <span className="n">{p?.val}</span>
                      <span className="n">{p?.w}</span>
                      <span className="bar">
                        <i style={{ width: `${p?.bw ?? ''}%` }} />
                      </span>
                      <span className="n">{p?.contrib}</span>
                    </div>
                  ))}{' '}
                  <span className="mini">
                    Peso = valor de la posición sobre el patrimonio de esa cartera al corte.
                    Contribución: aporte del activo a la rentabilidad de cada cartera en los
                    últimos 12 meses, en puntos.
                  </span>
                </div>{' '}
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                    }}
                  >
                    <b style={{ font: '500 16px/1.5 var(--font-sans)' }}>{sel?.chartTitle}</b>
                    <span className="pg-meta">{sel?.chartRange}</span>
                  </div>{' '}
                  <svg
                    className="ac-ch"
                    viewBox="0 0 760 180"
                    role="img"
                    aria-label="Precio 12 meses"
                  >
                    <line className="grid" x1="30" y1="30" x2="750" y2="30" />
                    <line className="grid" x1="30" y1="80" x2="750" y2="80" />
                    <line className="grid" x1="30" y1="130" x2="750" y2="130" />
                    <path className="area" d={sel?.area} />
                    <path className="focus" d={sel?.path} />
                    <text x="34" y="172">
                      {sel?.chartDesde}
                    </text>
                    <text x="700" y="172">
                      {sel?.chartHasta}
                    </text>
                  </svg>{' '}
                  {sel?.noPx ? (
                    <span className="mini">Sin serie de precios para este activo.</span>
                  ) : null}
                </div>
              </>
            ) : null}{' '}
            {cf?.isCond ? (
              <>
                <div className="cf-top">
                  <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                    <b className="cf-h2">Condiciones del instrumento</b>
                    <span className="mini">{cf?.condSub}</span>
                  </div>
                  <div className="seg" role="group" aria-label="Vista">
                    {(cf?.vw ?? []).map((o: any, i20: number) => (
                      <button key={i20} type="button" aria-pressed={o?.on} onClick={o?.pick}>
                        {o?.l}
                      </button>
                    ))}
                  </div>
                </div>{' '}
                {cf?.hasHidden ? <div className="ma-note">{cf?.hidden}</div> : null}{' '}
                {cf?.chgOpen ? (
                  <div className="cf-chp" role="group" aria-label="Proponer cambio">
                    <div className="cf-chh">
                      <b>
                        {'Proponer cambio · '}
                        {cf?.ch?.l}
                      </b>
                      <span className="chip c-pend">{cf?.ch?.kind}</span>
                    </div>{' '}
                    <div className="ma-g2">
                      <div className="ma-f">
                        <span className="ma-l">Valor vigente</span>
                        <input
                          className="ma-in"
                          type="text"
                          defaultValue={cf?.ch?.ant}
                          readOnly
                        />
                      </div>{' '}
                      <div className="ma-f">
                        <label className="ma-l">Valor propuesto *</label>
                        <input
                          className="ma-in"
                          type="text"
                          value={cf?.ch?.nue}
                          onChange={cf?.ch?.onNue}
                          placeholder="Valor y unidad"
                        />
                      </div>{' '}
                      <div className="ma-f">
                        <label className="ma-l">Vigente desde *</label>
                        <input
                          className="ma-in"
                          type="date"
                          value={cf?.ch?.vig}
                          onChange={cf?.ch?.onVig}
                        />
                      </div>{' '}
                      <div className="ma-f">
                        <label className="ma-l">Evidencia *</label>
                        <input
                          className="ma-in"
                          type="text"
                          value={cf?.ch?.ev}
                          onChange={cf?.ch?.onEv}
                          placeholder="Documento y página"
                        />
                      </div>{' '}
                      <div className="ma-f w">
                        <label className="ma-l">Motivo</label>
                        <input
                          className="ma-in"
                          type="text"
                          value={cf?.ch?.mot}
                          onChange={cf?.ch?.onMot}
                          placeholder="Por qué cambia"
                        />
                      </div>
                    </div>{' '}
                    <span className="mini">{cf?.ch?.imp}</span>{' '}
                    <div className="cf-cha">
                      <button
                        className="btn btn-accent tk-sm"
                        type="button"
                        disabled={cf?.ch?.off}
                        onClick={cf?.ch?.send}
                      >
                        Proponer para aprobación
                      </button>
                      <button
                        className="btn btn-ghost tk-sm"
                        type="button"
                        onClick={cf?.ch?.cancel}
                      >
                        Cancelar
                      </button>
                      <span className="mini">{cf?.ch?.foot}</span>
                    </div>
                  </div>
                ) : null}{' '}
                {(cf?.groups ?? []).map((g: any, i21: number) => (
                  <section key={i21} className="cf-g">
                    <div className="cf-gh">
                      <b>{g?.t}</b>
                      <span className="mini">{g?.s}</span>
                    </div>{' '}
                    <div className="cf-t" role="table" aria-label={g?.t}>
                      <div className="cf-r cf-hd" role="row">
                        <span>Atributo</span>
                        <span>Valor y unidad</span>
                        <span>Estado</span>
                        <span>Vigencia</span>
                        <span>Fuente y página</span>
                        <span />
                      </div>{' '}
                      {(g?.rows ?? []).map((r: any, i22: number) => (
                        <div key={i22} className="cf-r" role="row" aria-selected={r?.sel}>
                          <span>
                            {r?.l}
                            <span className="sub mono">{r?.code}</span>
                          </span>
                          <span className="v">
                            {r?.v}
                            <span className="sub">{r?.u}</span>
                          </span>
                          <span>
                            <span className={`chip ${r?.c ?? ''}`}>{r?.st}</span>
                          </span>
                          <span className="sub2">{r?.vig}</span>
                          <span className="sub2">{r?.src}</span>
                          <span>
                            {r?.canChg ? (
                              <button className="cf-chg" type="button" onClick={r?.chg}>
                                Proponer cambio
                              </button>
                            ) : null}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </>
            ) : null}{' '}
            {cf?.isCup ? (
              <>
                <div className="cf-kv">
                  {(cf?.cup?.kv ?? []).map((k: any, i23: number) => (
                    <div key={i23}>
                      <span>{k?.k}</span>
                      <b>{k?.v}</b>
                    </div>
                  ))}
                </div>{' '}
                <div className="cf-ctl">
                  <div className="cf-sg">
                    <span className="mini">Horizonte</span>
                    <div className="seg" role="group" aria-label="Horizonte">
                      {(cf?.cup?.hz ?? []).map((o: any, i25: number) => (
                        <button key={i25} type="button" aria-pressed={o?.on} onClick={o?.pick}>
                          {o?.l}
                        </button>
                      ))}
                    </div>
                  </div>{' '}
                  <div className="cf-sg">
                    <span className="mini">Tipo</span>
                    <div className="seg" role="group" aria-label="Tipo de flujo">
                      {(cf?.cup?.ty ?? []).map((o: any, i26: number) => (
                        <button key={i26} type="button" aria-pressed={o?.on} onClick={o?.pick}>
                          {o?.l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>{' '}
                <span className="mini">{cf?.cup?.posNote}</span>{' '}
                <div className="cf-tw">
                  <div className="cf-ct" role="table" aria-label="Cuponera y amortización">
                    <div className="cf-cr cf-hd" role="row">
                      <span>Período</span>
                      <span>Tipo</span>
                      <span>Devengo</span>
                      <span>Fecha contractual</span>
                      <span>Pago ajustado</span>
                      <span className="n">Principal base</span>
                      <span className="n">Monto contractual</span>
                      <span className="n">Moneda de pago</span>
                      <span>Estado</span>
                    </div>{' '}
                    {(cf?.cup?.rows ?? []).map((x: any, i27: number) => (
                      <div key={i27} className={`cf-cr ${x?.tCls ?? ''}`} role="row">
                        <span>{x?.per}</span>
                        <span>
                          <b>{x?.tipo}</b>
                        </span>
                        <span>
                          {x?.dev}
                          <span className="sub">{x?.dev2}</span>
                        </span>
                        <span>{x?.fc}</span>
                        <span>
                          {x?.fp}
                          <span className="sub">{x?.adj}</span>
                        </span>
                        <span className="n">{x?.saldo}</span>
                        <span className="n">
                          {x?.monto}
                          <span className="sub">{x?.form}</span>
                        </span>
                        <span className={`n ${x?.mpCls ?? ''}`}>
                          {x?.mp}
                          <span className="sub">
                            {x?.conv} {x?.idx}
                          </span>
                        </span>
                        <span>
                          <span className={`chip ${x?.estC ?? ''}`}>{x?.est}</span>
                          <span className="sub">{x?.estS}</span>
                        </span>
                      </div>
                    ))}{' '}
                    {cf?.cup?.empty ? (
                      <div className="ac-empty">
                        Sin flujos en este horizonte. Prueba «Hasta vencimiento» o «Con
                        historial».
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                <div className="cf-tot">
                  {(cf?.cup?.tot ?? []).map((t: any, i28: number) => (
                    <div key={i28}>
                      <span>{t?.l}</span>
                      <b>{t?.v}</b>
                      <small>{t?.s}</small>
                    </div>
                  ))}
                </div>{' '}
                <span className="mini">
                  Proyectado no es caja disponible. Un cupón pasado sin evento de pago
                  confirmado sigue «Proyectado»; «Cobrado» exige el evento y su vínculo de caja.
                  Cupón y devolución de capital van separados aunque se paguen el mismo día. Los
                  montos los entrega el motor; la pantalla no recalcula.
                </span>
              </>
            ) : null}{' '}
            {cf?.isVal ? (
              <>
                <div className="cf-top">
                  <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                    <b className="cf-h2">Valor por componentes</b>
                    <span className="mini">
                      {cf?.val?.ctx}
                      {' · secuencia: '}
                      {cf?.val?.seq}
                    </span>
                  </div>
                  <a className="btn btn-secondary tk-sm" href={`/${lado}/precios`}>
                    Ver observaciones en Precios
                  </a>
                </div>{' '}
                {(cf?.val?.tablas ?? []).map((tb: any, i40: number) => (
                  <section key={i40} className="cf-g">
                    <div className="cf-gh">
                      <b>{tb?.t}</b>
                    </div>{' '}
                    <div className="cf-t" role="table" aria-label={tb?.t}>
                      <div className="cf-r cf-vr cf-hd" role="row">
                        {(tb?.h ?? []).map((h: any, i41: number) => (
                          <span key={i41}>{h}</span>
                        ))}
                      </div>{' '}
                      {(tb?.rows ?? []).map((r: any, i29: number) => (
                        <div key={i29} className={`cf-r cf-vr ${r?.cls ?? ''}`} role="row">
                          <span>{r?.l}</span>
                          <span className="v">
                            {r?.v}
                            <span className="sub">{r?.note}</span>
                          </span>
                          <span>{r?.o}</span>
                          <span className="sub2">{r?.src}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </>
            ) : null}{' '}
            {cf?.isComp ? (
              <>
                {cf?.comp?.has ? (
                  <>
                    <div className="cf-kv four">
                      {(cf?.comp?.kv ?? []).map((k: any, i30: number) => (
                        <div key={i30}>
                          <span>{k?.k}</span>
                          <b>{k?.v}</b>
                        </div>
                      ))}
                    </div>{' '}
                    <div className="cf-cov">
                      <div className="t">
                        <i style={{ width: `${cf?.comp?.cov ?? ''}%` }} />
                      </div>
                      <span>{cf?.comp?.covT}</span>
                    </div>{' '}
                    <div className="cf-t" role="table" aria-label="Composición">
                      <div className="cf-r cf-pr cf-hd" role="row">
                        <span>Subyacente</span>
                        <span>Tipo</span>
                        <span className="n">Peso</span>
                        <span>Moneda</span>
                        <span>Clase · país</span>
                        <span>Maestro</span>
                      </div>{' '}
                      {(cf?.comp?.rows ?? []).map((x: any, i31: number) => (
                        <div key={i31} className="cf-r cf-pr" role="row">
                          <span>
                            {x?.n}
                            <span className="sub mono">{x?.id}</span>
                          </span>
                          <span>{x?.t}</span>
                          <span className="n">{x?.w}</span>
                          <span>{x?.ccy}</span>
                          <span>
                            {x?.cls}
                            <span className="sub">{x?.pais}</span>
                          </span>
                          <span>
                            <span className={`chip ${x?.lkC ?? ''}`}>{x?.lk}</span>
                          </span>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="mini">{cf?.comp?.note}</span>
                  </>
                ) : null}{' '}
                {cf?.comp?.none ? <div className="ac-empty">{cf?.comp?.noneTxt}</div> : null}
              </>
            ) : null}{' '}
            {cf?.isCap ? (
              <>
                <div className="cf-top">
                  <div style={{ display: 'grid', gap: '4px', minWidth: '0' }}>
                    <b className="cf-h2">Capital y NAV</b>
                    <span className="mini">{cf?.cap?.ctx}</span>
                  </div>
                </div>{' '}
                <div className="cf-t" role="table" aria-label="Capital y NAV">
                  <div className="cf-r cf-vr cf-hd" role="row">
                    <span>Concepto</span>
                    <span>Monto</span>
                    <span>Origen</span>
                    <span>Detalle</span>
                  </div>{' '}
                  {(cf?.cap?.rows ?? []).map((r: any, i32: number) => (
                    <div key={i32} className="cf-r cf-vr" role="row">
                      <span>
                        {r?.l}
                        <span className="sub">
                          <span className={`chip ${r?.c ?? ''}`}>{r?.st}</span>
                        </span>
                      </span>
                      <span className="v">{r?.v}</span>
                      <span>{r?.o}</span>
                      <span className="sub2">{r?.src}</span>
                    </div>
                  ))}
                </div>{' '}
                <span className="mini">
                  Aviso, obligación, pago y saldo por pagar son hechos distintos: un aviso no
                  mueve caja. El NAV reportado conserva su fecha y la de recepción; no se
                  reemplaza por una estimación.
                </span>
              </>
            ) : null}{' '}
            {dt?.isAt ? (
              <>
                <div className="ac-kv" style={{ maxWidth: '520px' }}>
                  {(sel?.attrs ?? []).map((a: any, i33: number) => (
                    <Fragment key={i33}>
                      <span>{a?.k}</span>
                      <span className="v">
                        <span className={`ac-at ${a?.cls ?? ''}`} style={{ cursor: 'default' }}>
                          {a?.v}
                        </span>
                      </span>
                    </Fragment>
                  ))}
                </div>{' '}
                <span className="mini">{sel?.attrNote}</span>{' '}
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={editSel}
                  style={{ justifySelf: 'start' }}
                >
                  Editar atributos
                </button>
              </>
            ) : null}{' '}
            {dt?.isDoc ? (
              <>
                <div style={{ display: 'grid', gap: '8px', maxWidth: '640px' }}>
                  {(sel?.docs ?? []).map((d: any, i42: number) => (
                    <div key={i42} className="doc-row">
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="4" y="3" width="12" height="14" rx="2" />
                        <path d="M7 8h6M7 11h6" />
                      </svg>
                      {d?.n}
                      <span className="sub" style={{ whiteSpace: 'nowrap' }}>
                        {d?.f}
                      </span>
                      <span className="tag tag-code">{d?.h}</span>
                      <button className="btn btn-ghost tk-sm" type="button" onClick={d?.bajar}>
                        Descargar
                      </button>
                    </div>
                  ))}
                  <input
                    ref={archivo}
                    type="file"
                    hidden
                    aria-label="Elegir documento"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) sel?.subir({ name: f.name, size: f.size })
                      e.target.value = ''
                    }}
                  />
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => archivo.current?.click()}
                    style={{ justifySelf: 'start' }}
                  >
                    Subir documento
                  </button>
                </div>{' '}
                <div style={{ display: 'grid', gap: '8px' }}>
                  <b className="cf-h2">Versiones de términos</b>{' '}
                  <div className="cf-t" role="table" aria-label="Versiones">
                    <div className="cf-r cf-hr cf-hd" role="row">
                      <span>Versión</span>
                      <span>Estado</span>
                      <span>Vigencia</span>
                      <span>Qué cambió</span>
                      <span>Quién</span>
                      <span>Evidencia</span>
                    </div>{' '}
                    {(cf?.vers ?? []).map((v: any, i34: number) => (
                      <div key={i34} className="cf-r cf-hr" role="row">
                        <span className="mono">{v?.v}</span>
                        <span>
                          <span className={`chip ${v?.c ?? ''}`}>{v?.st}</span>
                        </span>
                        <span className="sub2">{v?.vig}</span>
                        <span>{v?.d}</span>
                        <span className="sub2">{v?.who}</span>
                        <span className="sub2">{v?.ev}</span>
                      </div>
                    ))}
                  </div>{' '}
                  <span className="mini">
                    Una corrección crea una versión nueva y conserva la anterior. La aprobación
                    es un comando auditado: quien propone no aprueba.
                  </span>
                </div>
              </>
            ) : null}
          </div>
        </aside>
      </>
    ) : null}{' '}
    {tk ? (
      <>
        <div className="dv" onClick={closeAll} />{' '}
        <aside className="dr ac-tk" aria-label="Pedir ticket a varenne">
          <div className="dr-head">
            <div className="top">
              <span className="tag">
                {'Nuevo ticket · '}
                {tkId}
              </span>
              <button className="icon-btn" type="button" aria-label="Cerrar" onClick={closeAll}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                </svg>
              </button>
            </div>{' '}
            <h3>Pedir ticket a varenne</h3>{' '}
            <span className="pg-meta">
              Pídele a varenne un cambio masivo en la definición de los activos.
            </span>
          </div>{' '}
          <div className="dr-body">
            <div className="ac-fld">
              <label htmlFor="acTkT">Título</label>
              <input
                id="acTkT"
                className="input"
                value={tkTitle}
                onChange={onTkTitle}
                placeholder="Por ejemplo: Bonos chilenos con tasa fija, base ACT/365"
              />
            </div>{' '}
            <div className="ac-fld">
              <label htmlFor="acTkB">Qué necesitas</label>
              <textarea
                id="acTkB"
                className="input ac-ta"
                value={tkBody}
                onChange={onTkBody}
                placeholder="Por ejemplo: quiero que todos los bonos chilenos con tasa fija tengan tipo de tasa «Fija» y base de días «ACT/365»."
              />
            </div>{' '}
            <div className="ac-fld">
              <span className="lb">Alcance</span>{' '}
              <div className="ac-rads" role="radiogroup" aria-label="Alcance del pedido">
                {(tkScopes ?? []).map((o: any, i35: number) => (
                  <button
                    key={i35}
                    className="ac-rad"
                    type="button"
                    role="radio"
                    aria-checked={o?.onStr}
                    onClick={o?.pick}
                  >
                    <i />
                    <span>
                      <b>{o?.label}</b>
                      <small>{o?.count}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>{' '}
            <div
              className="panel-tonal"
              style={{ borderRadius: '14px', display: 'grid', gap: '8px' }}
            >
              <span style={{ font: '400 14px/1.4 var(--font-sans)' }}>
                {'Afecta a '}
                <b style={{ fontWeight: '500' }}>{tkN}</b> {tkNoun}
              </span>{' '}
              <div className="ac-chips">
                {(tkChips ?? []).map((c: any, i36: number) => (
                  <span key={i36} className="tag">
                    {c?.n}
                  </span>
                ))}
              </div>
            </div>{' '}
            <div className="ac-fld">
              <span className="lb">Prioridad</span>
              <div
                className="seg"
                role="group"
                aria-label="Prioridad"
                style={{ justifySelf: 'start' }}
              >
                <button type="button" aria-pressed={tkP?.n} onClick={tkPn}>
                  Normal
                </button>
                <button type="button" aria-pressed={tkP?.u} onClick={tkPu}>
                  Urgente
                </button>
              </div>
            </div>{' '}
            {tkErr ? (
              <div className="ac-err" role="alert">
                Cuéntale a varenne qué necesitas antes de enviar.
              </div>
            ) : null}{' '}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button className="btn btn-accent" type="button" onClick={tkSend}>
                Enviar a varenne
              </button>
              <button className="btn btn-ghost" type="button" onClick={closeAll}>
                Cancelar
              </button>
            </div>{' '}
            <span className="mini">
              varenne puede aplicarlo en lote por SQL más rápido que a mano; igual puedes editar
              a mano si prefieres. Sigues el pedido en Tickets.
            </span>
          </div>
        </aside>
      </>
    ) : null}{' '}
    {ma?.open ? (
      <>
        <div className="ma-v" onClick={ma?.close} />{' '}
        <aside className="ma-d" aria-label={ma?.title}>
          <div className="ma-dh">
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
            >
              <span className="chip c-pend">{ma?.kindLbl}</span>
              <span className={`chip ${ma?.cur?.stCls ?? ''}`}>{ma?.cur?.stLbl}</span>
            </div>
            <button className="icon-btn" type="button" onClick={ma?.close} aria-label="Cerrar">
              ✕
            </button>
          </div>{' '}
          <h3 className="ma-ttl">{ma?.title}</h3> <span className="mini">{ma?.sub}</span>{' '}
          <div className="ma-b">
            {ma?.fromCase ? (
              <div className="ma-note">
                {'Viene del caso '}
                <b>{ma?.caseRef}</b>: dejamos llenos los datos del archivo del custodio. Revisa
                y completa.
              </div>
            ) : null}{' '}
            {ma?.isNewF ? (
              <nav className="ma-st" aria-label="Pasos">
                {(ma?.steps ?? []).map((p: any, i37: number) => (
                  <button key={i37} type="button" aria-current={p?.on} onClick={p?.pick}>
                    <i>{p?.n}</i>
                    {p?.l}
                    {p?.hasM ? <em>{p?.m}</em> : null}
                  </button>
                ))}
              </nav>
            ) : null}{' '}
            {ma?.hasPfNote ? <div className="ma-note">{ma?.pfNote}</div> : null}{' '}
            {ma?.notPv ? (
              <>
                <div className="ma-g2">
                  {(ma?.fields ?? []).map((f: any, i38: number) => (
                    <div key={i38} className={`ma-f ${f?.w ?? ''}`} data-miss={f?.miss}>
                      <label className="ma-l">
                        {f?.l}
                        {f?.req ? <>{' *'}</> : null}
                      </label>{' '}
                      {f?.isSel ? (
                        <select className="ma-in" value={f?.v} onChange={f?.set} disabled={ma?.ro}>
                          {(f?.opts ?? []).map((o: any, i39: number) => (
                            <option key={i39} value={o?.v} data-sel={o?.sel || undefined}>
                              {o?.v}
                            </option>
                          ))}
                        </select>
                      ) : null}{' '}
                      {f?.isTxt ? (
                        <input
                          className="ma-in"
                          type="text"
                          placeholder={f?.ph}
                          value={f?.v}
                          onChange={f?.set}
                          readOnly={ma?.ro}
                        />
                      ) : null}{' '}
                      {f?.isDate ? (
                        <input
                          className="ma-in"
                          type="date"
                          value={f?.v}
                          onChange={f?.set}
                          readOnly={ma?.ro}
                        />
                      ) : null}{' '}
                      {f?.isSel ? (
                        <>{f?.ph ? <span className="mini">{f?.ph}</span> : null}</>
                      ) : null}
                    </div>
                  ))}
                </div>{' '}
                {ma?.hasAdv ? (
                  <button
                    className="btn btn-ghost tk-sm"
                    type="button"
                    onClick={ma?.advTg}
                    style={{ justifySelf: 'start' }}
                  >
                    {ma?.advL}
                  </button>
                ) : null}{' '}
                {ma?.trEmpty ? <div className="ac-empty">{ma?.trEmptyTxt}</div> : null}
              </>
            ) : null}{' '}
            {ma?.isPv ? (
              <>
                {ma?.isChg ? (
                  <div className="cf-kv one">
                    {(ma?.chg ?? []).map((k: any, i40: number) => (
                      <div key={i40}>
                        <span>{k?.k}</span>
                        <b>{k?.v}</b>
                      </div>
                    ))}
                  </div>
                ) : null}{' '}
                {ma?.notChg ? (
                  <>
                    <div className="cf-kv one">
                      {(ma?.pvSum ?? []).map((k: any, i41: number) => (
                        <div key={i41}>
                          <span>{k?.k}</span>
                          <b>{k?.v}</b>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="ma-l">Preparación por propósito al aprobarse</span>{' '}
                    <div className="rd-g">
                      {(ma?.prev ?? []).map((d: any, i42: number) => (
                        <div key={i42}>
                          <span>{d?.l}</span>
                          <span>
                            <span className={`chip ${d?.c ?? ''}`}>{d?.st}</span>
                          </span>
                          <small>{d?.d}</small>
                        </div>
                      ))}
                    </div>{' '}
                    {ma?.hasTermsMiss ? (
                      <div className="ma-note err">
                        {ma?.termsMiss}
                        {
                          ' Se puede registrar la identidad; el uso financiero afectado queda bloqueado.'
                        }
                      </div>
                    ) : null}{' '}
                    {ma?.noAtFlows ? (
                      <>
                        <span className="ma-l">Vista previa de flujos</span>
                        <div className="cf-t">
                          {(ma?.flows ?? []).map((x: any, i43: number) => (
                            <div key={i43} className="cf-r cf-fr">
                              <span>
                                <b>{x?.t}</b>
                                <span className="sub">{x?.d}</span>
                              </span>
                              <span className="v">
                                {x?.m}
                                <span className="sub">{x?.form}</span>
                              </span>
                              <span className="v">{x?.p}</span>
                            </div>
                          ))}
                        </div>
                        <span className="mini">{ma?.flowNote}</span>
                      </>
                    ) : null}
                  </>
                ) : null}
              </>
            ) : null}{' '}
            {ma?.hasAt ? (
              <section className="am-w" aria-label="Tabla de amortización">
                <div className="am-h">
                  <div style={{ display: 'grid', gap: '2px' }}>
                    <b>Tabla de amortización · vista previa</b>
                    <span className="mini">Se actualiza mientras completas los términos.</span>
                  </div>{' '}
                  {ma?.atOk ? (
                    <label className="am-nom">
                      <span>
                        {'Nominal, '}
                        {ma?.at?.unit}
                      </span>
                      <input
                        className="ma-in"
                        type="text"
                        value={ma?.at?.nom}
                        onChange={ma?.at?.setNom}
                      />
                    </label>
                  ) : null}
                </div>{' '}
                {ma?.atMiss ? <div className="ac-empty">{ma?.at?.why}</div> : null}{' '}
                {ma?.atOk ? (
                  <>
                    <div className="cf-kv four">
                      {(ma?.at?.tot ?? []).map((k: any, i44: number) => (
                        <div key={i44}>
                          <span>{k?.k}</span>
                          <b>{k?.v}</b>
                        </div>
                      ))}
                    </div>{' '}
                    <div className="am-t" role="table" aria-label="Tabla de amortización">
                      <div className="am-r am-hd" role="row">
                        <span>N.º</span>
                        <span>Fecha de pago</span>
                        <span className="n">Saldo inicial</span>
                        <span className="n">Interés</span>
                        <span className="n">Amortización</span>
                        <span className="n">Cuota</span>
                        <span className="n">Saldo final</span>
                      </div>{' '}
                      {(ma?.at?.rows ?? []).map((r: any, i45: number) => (
                        <div key={i45} className="am-r" role="row" data-past={r?.past}>
                          <span>{r?.n}</span>
                          <span>
                            {r?.fp}
                            <span className="sub">{r?.adj}</span>
                          </span>
                          <span className="n">{r?.si}</span>
                          <span className="n">
                            {r?.it}
                            <span className="sub">{r?.fr}</span>
                          </span>
                          <span className="n">{r?.am}</span>
                          <span className="n b">{r?.cu}</span>
                          <span className="n">{r?.sf}</span>
                        </div>
                      ))}
                    </div>{' '}
                    {ma?.at?.more ? (
                      <button
                        className="btn btn-ghost tk-sm"
                        type="button"
                        onClick={ma?.at?.toggle}
                        style={{ justifySelf: 'start' }}
                      >
                        {ma?.at?.moreL}
                      </button>
                    ) : null}{' '}
                    {ma?.at?.less ? (
                      <button
                        className="btn btn-ghost tk-sm"
                        type="button"
                        onClick={ma?.at?.toggle}
                        style={{ justifySelf: 'start' }}
                      >
                        {ma?.at?.lessL}
                      </button>
                    ) : null}{' '}
                    <span className="mini">{ma?.at?.note}</span>
                  </>
                ) : null}
              </section>
            ) : null}{' '}
            {ma?.hasDup ? <div className="ma-note err">{ma?.dup}</div> : null}{' '}
            {ma?.hasHist ? (
              <div className="ma-hist">
                <span className="ma-l">Trazabilidad</span>
                {(ma?.hist ?? []).map((h: any, i46: number) => (
                  <div key={i46} className="row2">
                    <span>{h?.t}</span>
                    <span className="muted">{h?.at}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>{' '}
          {ma?.rejOn ? (
            <div className="ma-rej">
              <label className="ma-l" htmlFor="maMotivo">
                Motivo si la rechazas
              </label>
              <textarea
                id="maMotivo"
                className="ma-in"
                rows={2}
                value={ma?.motivo}
                onChange={ma?.onMotivo}
                placeholder="Qué falta o qué no cuadra"
              />
              {ma?.rejErr ? <span className="ma-note err">{ma?.rejErr}</span> : null}
            </div>
          ) : null}{' '}
          <div className="ma-f2">
            {(ma?.acts ?? []).map((a: any, i47: number) => (
              <button
                key={i47}
                className={`btn ${a?.cls ?? ''} tk-sm`}
                type="button"
                onClick={a?.go}
                disabled={a?.off}
                title={a?.tip}
              >
                {a?.lbl}
              </button>
            ))}
            <span className="mini">{ma?.foot}</span>
          </div>
        </aside>
      </>
    ) : null}
    </>
  )
}
