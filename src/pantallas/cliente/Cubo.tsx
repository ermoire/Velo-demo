// Origen: Cubo.dc.html (G3 · Grow · Cubo explorador)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Cubo.logica.ts
import { useState } from 'react'
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import Component from './Cubo.logica'
import { PERIODOS } from './Cubo.datos'
import {
  BotonesCubo,
  PanelCubos,
  cssCuboGuardados,
  exportarRegistros,
  exportarVistaCubo,
  useCubos,
} from './Cubo.guardados'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Cubo.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Cubo(props: any) {
  const dc_ = useDC(Component, props)
  // Guardar cubo / convertir en reporte: claves compartidas con el otro cubo (Cubo.guardados.tsx).
  const cubos = useCubos('/cliente/cubo', dc_.cfg, dc_.cubeName, dc_.periodoNombre)
  const nombrePeriodo = (id: string) => PERIODOS.find((p) => p.id === id)?.nombre ?? id
  // el período se abre hacia donde haya espacio (a la izquierda del chip si cabe)
  const [perIzq, setPerIzq] = useState(true)
  const {
    abrirCfg,
    addOpts,
    canAdd,
    cdLbl,
    clientLbl,
    closeRecs,
    crumb,
    curAria,
    curCode,
    curLbl,
    dims,
    dr,
    dtNote,
    dtOpen,
    dtPresets,
    dtTitle,
    dtToggle,
    extraTags,
    foot,
    footL,
    fullCls,
    gcls,
    headline,
    heads,
    m,
    mnOpen,
    mnStr,
    openRecs,
    rc,
    rdLbl,
    rowHead,
    rows,
    sd,
    setPct,
    setVal,
    setVar,
    subline,
    toggleClient,
    toggleCur,
    toggleFull,
    toggleMn,
    valTag,
    varBtn,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css + cssCuboGuardados} />
      <div className="shell">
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
                <div className="gres-f">Resultados · corte 30 nov 2026</div>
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
                  <span className="gp-ft">Datos al corte 30 nov 2026</span>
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
                  <span className="gp-d">Ves la firma completa y tus clientes.</span>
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
                  <button className="gp-s gp-out" type="button" role="menuitem" data-vk-logout="1">
                    <b>Cerrar sesión</b>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>{' '}
        <div className="pg" style={{ gap: '20px' }}>
          <div className="page-head" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1 className="cb-h1">{headline}</h1> <div className="pg-meta">{subline}</div>
            </div>{' '}
            <div className="cb-acts" style={{ marginLeft: 'auto' }}>
              <button
                className="cb-pill"
                type="button"
                aria-label={curAria}
                title={curAria}
                onClick={toggleCur}
              >
                {curLbl}
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 8h10M12 5l3 3-3 3M15 12H5M8 9l-3 3 3 3" />
                </svg>
              </button>{' '}
              <div className="seg" role="group" aria-label="Mostrar">
                <button type="button" aria-pressed={m?.val} onClick={setVal}>
                  Valores
                </button>{' '}
                <button type="button" aria-pressed={m?.pct} onClick={setPct}>
                  % del total
                </button>{' '}
                <button type="button" aria-pressed={m?.var} onClick={setVar}>
                  {varBtn}
                </button>
              </div>{' '}
              <BotonesCubo cubos={cubos} primario="btn-primary" />
            </div>
          </div>{' '}
          <div
            className="panel"
            style={{
              padding: '16px 20px',
              display: 'grid',
              gap: '12px',
              background: 'var(--surface-1)',
              border: '0',
            }}
          >
            <div className="cb-dims" aria-label="Dimensiones">
              <span className="cb-zone">Dimensiones</span>{' '}
              {(dims ?? []).map((d: any, i100: number) => {
                const chip = (
                  <button
                    key={i100}
                    className="cb-dim"
                    type="button"
                    aria-pressed={d?.on}
                    title={d?.title}
                    onClick={(e) => {
                      if (d?.isTime) setPerIzq(e.currentTarget.getBoundingClientRect().right >= 296)
                      d?.pick()
                    }}
                    {...(d?.isTime
                      ? { 'aria-haspopup': 'dialog' as const, 'aria-expanded': !!dtOpen }
                      : {})}
                  >
                    {d?.l}
                    {d?.hasSuf ? <small>{d?.suf}</small> : null}
                    {d?.isTime ? (
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="3.5" y="4.5" width="13" height="12" rx="2.5" />
                        <path d="M3.5 8.5h13M7 3v3M13 3v3" />
                      </svg>
                    ) : null}
                  </button>
                )
                if (!d?.isTime) return chip
                return (
                  <span key={i100} className="cb-mw">
                    {chip}
                    {dtOpen ? (
                      <div
                        className={`cb-menu cb-per${perIzq ? '' : ' cb-per-d'}`}
                        role="dialog"
                        aria-label={dtTitle}
                      >
                        <span className="cb-per-h">{dtTitle}</span>
                        {(dtPresets ?? []).map((p: any, i110: number) => (
                          <button
                            key={i110}
                            type="button"
                            aria-pressed={p?.onStr}
                            onClick={p?.pick}
                          >
                            <span>{p?.name}</span>
                            <small>{p?.range}</small>
                          </button>
                        ))}
                        <span className="cb-per-n">{dtNote}</span>
                      </div>
                    ) : null}
                  </span>
                )
              })}{' '}
              <span
                style={{
                  marginLeft: 'auto',
                  font: '400 12px/1.33 var(--font-sans)',
                  color: 'var(--fg-muted)',
                }}
              >
                Un clic la pone en filas o columnas · el tiempo se elige arriba a la derecha
              </span>
            </div>{' '}
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="cb-zone">
                {'Filas: '}
                <span className="tag">{rdLbl}</span> <span className="cb-crumb">{crumb}</span>
              </span>{' '}
              <span className="cb-zone">
                {'Columnas: '}
                <span className="tag">{cdLbl}</span>
              </span>{' '}
              <span className="cb-zone">
                {'Métricas: '}
                <span className="tag">{valTag}</span> <span className="tag">Peso</span>{' '}
                <span className="tag">peso_rf_familia · propia</span>{' '}
                {(extraTags ?? []).map((x: any, i101: number) => (
                  <span key={i101} className="tag cb-x">
                    {x?.l}
                    <button type="button" aria-label={`Quitar ${x?.l ?? ''}`} onClick={x?.rm}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </span>
                ))}{' '}
                {canAdd ? (
                  <span className="cb-mw">
                    <button
                      className="btn btn-ghost"
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={mnStr}
                      onClick={toggleMn}
                      style={{ height: '28px' }}
                    >
                      Agregar métrica
                    </button>{' '}
                    {mnOpen ? (
                      <div className="cb-menu" role="menu">
                        {(addOpts ?? []).map((o: any, i102: number) => (
                          <button key={i102} type="button" role="menuitem" onClick={o?.pick}>
                            {o?.l}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </div>
          </div>{' '}
          <PanelCubos
            cubos={cubos}
            origen="/cliente/cubo"
            abrir={abrirCfg}
            nombrePeriodo={nombrePeriodo}
            exportar={() => exportarVistaCubo(dc_, 'Cubo de gerencia')}
          />{' '}
          <div className="cb-wrap">
            <div className="vk-w" data-vk-w="cb-og" data-vk-cur={curCode}>
              <div className="vk-tt" data-vk-for="cb-og" />
              <div
                className="og"
                role="table"
                aria-label="Cubo"
                data-vk="cb-og"
                data-vk-name="Cubo"
                data-vk-money="auto"
                data-vk-h=".og-h"
                data-vk-r=".og-r"
              >
                <div className={`og-h ${gcls ?? ''}`} role="row">
                  <span>{rowHead}</span>
                  {(heads ?? []).map((h: any, i103: number) => (
                    <span key={i103} className="n">
                      {h?.l}
                    </span>
                  ))}
                </div>{' '}
                {(rows ?? []).map((r: any, i104: number) => (
                  <div key={i104} className={`og-r ${gcls ?? ''} ${r?.cls ?? ''}`} role="row">
                    <button className="og-l" type="button" onClick={r?.pickRow}>
                      {r?.l}
                    </button>{' '}
                    {(r?.cells ?? []).map((c: any, i105: number) => (
                      <button
                        key={i105}
                        className={`og-c ${c?.cls ?? ''}`}
                        type="button"
                        onClick={c?.pick}
                        title={c?.title}
                      >
                        {c?.hasBar ? (
                          <svg
                            className="bar"
                            width="56"
                            height="6"
                            viewBox="0 0 100 6"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <rect width={c?.bw} height="6" rx="3" />
                          </svg>
                        ) : null}
                        <span className={`num ${c?.neg ?? ''}`} style={{ marginLeft: 'auto' }}>
                          {c?.txt}
                        </span>
                      </button>
                    ))}{' '}
                    {(r?.rest ?? []).map((c: any, i106: number) => (
                      <span key={i106} className={`n ${c?.neg ?? ''}`}>
                        {c?.txt}
                      </span>
                    ))}
                  </div>
                ))}{' '}
                <div className={`og-f ${gcls ?? ''}`} role="row">
                  <span>{footL}</span>
                  {(foot ?? []).map((f: any, i107: number) => (
                    <span key={i107} className={`n ${f?.neg ?? ''}`}>
                      {f?.txt}
                    </span>
                  ))}
                </div>
              </div>
            </div>{' '}
            <aside
              className="panel cb-side"
              data-vk-cur={curCode}
              style={{ padding: '20px' }}
              aria-label="Explicación de la cifra"
            >
              <div style={{ display: 'grid', gap: '4px' }}>
                <span className="tag" style={{ justifySelf: 'start' }}>
                  Celda seleccionada
                </span>
                <span style={{ font: '500 14px/1.43 var(--font-sans)' }}>{sd?.name}</span>
              </div>{' '}
              <div className="cb-k">
                <b>{sd?.val}</b>
                <span>{sd?.valCap}</span>
              </div>{' '}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="cb-k">
                  <b>{sd?.pct}</b>
                  <span>{sd?.pctCap}</span>
                </div>{' '}
                <div className="cb-k">
                  <b className={sd?.varNeg}>{sd?.var}</b>
                  <span>{sd?.varCap}</span>
                </div>
              </div>{' '}
              <div style={{ display: 'grid', gap: '8px' }}>
                <span className="eyebrow" style={{ fontSize: '12px' }}>
                  {sd?.compTtl}
                </span>{' '}
                {(sd?.comp ?? []).map((b: any, i108: number) => (
                  <div key={i108} className="cb-bf">
                    <span>{b?.l}</span>
                    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                      <rect className="t" width="100" height="8" rx="3" />
                      <rect className={b?.cls} width={b?.w} height="8" rx="3" />
                    </svg>
                    <span className="v">{b?.v}</span>
                  </div>
                ))}
              </div>{' '}
              <div style={{ display: 'grid', gap: '8px' }}>
                {sd?.hasRecs ? (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    style={{ width: '100%' }}
                    onClick={openRecs}
                  >
                    {sd?.recsLbl}
                  </button>
                ) : null}{' '}
                <button
                  className="btn btn-ghost"
                  type="button"
                  style={{ width: '100%' }}
                  onClick={toggleClient}
                >
                  {clientLbl}
                </button>{' '}
                <a className="btn btn-ghost" style={{ width: '100%' }} href="/cliente/cartola">
                  Abrir en Reporting
                </a>
              </div>{' '}
              <details>
                <summary
                  style={{
                    font: '500 12px/1.33 var(--font-sans)',
                    color: 'var(--fg-muted)',
                    cursor: 'pointer',
                  }}
                >
                  Consulta que armó varenne
                </summary>{' '}
                <pre className="cb-pre">{sd?.sql}</pre>
              </details>
            </aside>
          </div>
        </div>{' '}
        {mnOpen ? <div className="cb-veil" onClick={toggleMn} /> : null}{' '}
        {dtOpen ? <div className="cb-veil" onClick={dtToggle} /> : null}{' '}
        {dr ? (
          <>
            <div className="dv" onClick={closeRecs} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} aria-label="Registros de la celda">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="tag">Registros</span>
                  </div>{' '}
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
                      onClick={closeRecs}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <span className="pg-meta">Cubo › Registros</span> <h3>{rc?.title}</h3>{' '}
                <span className="pg-meta">{rc?.meta}</span>
              </div>{' '}
              <div className="dr-body">
                <div className="drawer-grid">
                  <div
                    className="panel-tonal"
                    style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                  >
                    <span className="pg-meta">Líneas</span>
                    <span
                      style={{
                        font: '400 24px/1.33 var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {rc?.n}
                    </span>
                  </div>{' '}
                  <div
                    className="panel-tonal"
                    style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                  >
                    <span className="pg-meta">{rc?.valK}</span>
                    <span
                      style={{
                        font: '400 24px/1.33 var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {rc?.val}
                    </span>
                  </div>{' '}
                  <div
                    className="panel-tonal"
                    style={{ borderRadius: 'var(--r-md)', display: 'grid', gap: '2px' }}
                  >
                    <span className="pg-meta">Corte</span>
                    <span style={{ font: '400 24px/1.33 var(--font-sans)' }}>{rc?.cut}</span>
                  </div>
                </div>{' '}
                <div className="vk-w" data-vk-w="cb-rc" data-vk-cur={curCode}>
                  <div className="vk-tt" data-vk-for="cb-rc" />
                  <div
                    className="rc-t"
                    role="table"
                    data-vk="cb-rc"
                    data-vk-name="Registros de la celda"
                    data-vk-h=".rc-h"
                    data-vk-r=".rc-r"
                    data-vk-skip=".rc-more"
                  >
                    <div className="rc-h" role="row">
                      <span>Instrumento</span>
                      <span>Familia · cuenta</span>
                      <span className="n">{rc?.valK}</span>
                    </div>{' '}
                    {(rc?.lines ?? []).map((l: any, i109: number) => (
                      <div key={i109} className="rc-r" role="row">
                        <span>{l?.inst}</span>
                        <span>{l?.cli}</span>
                        <span className="n">{l?.val}</span>
                      </div>
                    ))}{' '}
                    {rc?.hasMore ? (
                      <div
                        className="rc-r rc-more"
                        role="row"
                        style={{ background: 'var(--surface-1)' }}
                      >
                        <span className="muted">{rc?.moreTxt}</span>
                        <span />
                        <span className="n">{rc?.moreVal}</span>
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                <button
                  className="btn btn-secondary"
                  type="button"
                  style={{ justifySelf: 'start' }}
                  onClick={() => exportarRegistros(rc, 'Cubo de gerencia')}
                >
                  Exportar registros a Excel
                </button>{' '}
                <span className="pg-meta">
                  Registros ordenados de mayor a menor. La suma de las líneas es el valor de la
                  celda.
                </span>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
