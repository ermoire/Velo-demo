// Origen: Carteras.dc.html (C1 · Vista cliente · Carteras y cartola por cartera)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Carteras.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { Fragment } from 'react'
import Component from './Carteras.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Carteras.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Carteras(props: any) {
  const dc_ = useDC(Component, props)
  const {
    asApply,
    asApplyLbl,
    asCanPick,
    asClear,
    asClearQ,
    asClose,
    asDraftN,
    asDraftWord,
    asHasDraft,
    asHasMore,
    asHasQ,
    asHasRows,
    asHasSingle,
    asHasSub,
    asIsC,
    asIsSingle,
    asLabel,
    asLead,
    asLeadName,
    asMore,
    asNc,
    asNf,
    asNg,
    asNoRows,
    asNoSingle,
    asOnQ,
    asOpen,
    asOpenStr,
    asOut,
    asPickAll,
    asPickAllLbl,
    asPill,
    asQ,
    asRows,
    asSingle,
    asSub,
    asSug,
    asTab,
    asTc,
    asTf,
    asTg,
    asToggle,
    asTq,
    atRows,
    atSub,
    au,
    auBack,
    auCalc,
    auCan,
    auClose,
    auEv,
    auExport,
    auFiles,
    auFlat,
    auHasRc,
    auHs,
    auKp,
    auNoSelD,
    auNodes,
    auOpenOne,
    auOut,
    auRc,
    auSel,
    auSelD,
    auSelHead,
    auSelSub,
    auSub,
    auSumC,
    auSumCls,
    auSumR,
    auSumV,
    auSumW,
    auTP,
    auTabs,
    auTitle,
    br,
    brSub,
    brg,
    byP,
    byT,
    clipNote,
    closeDr,
    closeToast,
    cnN,
    cnName,
    cnNameS,
    cnTop10,
    cnTop5,
    doExport,
    drC1,
    drC2,
    drC3,
    drC4,
    drCrumb,
    drLink,
    drMeta,
    drNote,
    drRows,
    drTag,
    drTitle,
    emptyMsg,
    endTxt,
    exNote,
    exRows,
    exRows2,
    exSub,
    exTitle,
    excNote,
    fullCls,
    go25,
    goC,
    goExpo,
    goF,
    goFirm,
    goG,
    goQ,
    hasAu,
    hasClip,
    hasData,
    hasDr,
    hasExc,
    hasMany,
    hasToast,
    hasUndo,
    headline,
    hoMore,
    hoMoreLbl,
    hoOth,
    hoRows,
    hoSub,
    hoSub1,
    hoSubLbl,
    hoTitle,
    hoTot,
    holdCls,
    kAum,
    kAumS,
    kAumS2,
    kBench,
    kDiff,
    kDiffCls,
    kFlow,
    kFlowS,
    kFlowS2,
    kMdd,
    kPerShort,
    kTwr,
    kVol,
    ln,
    lnAria,
    lnEndA,
    lnEndB,
    lnSub,
    metaLine,
    mx,
    noData,
    noUndo,
    noteClose,
    noteCut,
    perShort,
    pfAllLbl,
    pfApply,
    pfApplyLbl,
    pfCanAll,
    pfCancel,
    pfClearAll,
    pfClearDim,
    pfClearQ,
    pfHasQ,
    pfHasSel,
    pfHasSelBar,
    pfHasSum,
    pfLead,
    pfNoSum,
    pfNoSumTxt,
    pfOnQ,
    pfOpen,
    pfOut,
    pfPickAll,
    pfPl,
    pfQ,
    pfRows,
    pfSelN,
    pfSelWord,
    pfShown,
    pfSub,
    pfSum,
    pfTabs,
    pfTotal,
    pmAct,
    pmBy,
    pmCanMore,
    pmCanReset,
    pmCfgNote,
    pmClear,
    pmCount,
    pmEmpty,
    pmEmptyBtn,
    pmEmptyDo,
    pmEmptyMsg,
    pmFavN,
    pmFavStr,
    pmFavTog,
    pmFfStr,
    pmFn,
    pmFoStr,
    pmFoTog,
    pmFullCls,
    pmFullLbl,
    pmFullTog,
    pmHasAct,
    pmHasFn,
    pmHasRows,
    pmHead,
    pmIsFull,
    pmMore,
    pmMoreLbl,
    pmNameHdr,
    pmNotFull,
    pmOkCls,
    pmOkTxt,
    pmReset,
    pmRows,
    pmSortOut,
    pmSub,
    pmTot,
    ptNote,
    ptRows,
    pvAum,
    pvClose,
    pvCloseSub,
    pvCur,
    pvCust,
    pvDisStr,
    pvEmpty,
    pvEnd,
    pvExc,
    pvFoot,
    pvHas,
    pvHasExc,
    pvHasMore,
    pvItems,
    pvLabel,
    pvMand,
    pvMore,
    pvNn,
    pvNw,
    pvWarn,
    rowBCls,
    showExLink,
    showExpoCard,
    showHoldCard,
    showRet,
    showSeg,
    stBench,
    stBenchSub,
    stCut,
    stCutSub,
    stE,
    stELbl,
    stLeg,
    stNote,
    stPer,
    stPerSub,
    stS,
    stSLbl,
    stScope,
    stScopeSub,
    tExpo,
    tPos,
    tRent,
    tRes,
    tabs,
    toast,
    toggleFull,
    undo,
    vCls,
    vOth,
    views,
    xp,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell">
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
              <div className="vk-list" style={{ '--y0': '361px' }}>
                <i className="vk-dot" aria-hidden="true" />
                <a className="vk-r" href="/bpo/main" data-i="0" data-n="1" style={{ '--i': '0' }}>
                  <span className="vk-l">Mi día</span>
                  <span className="vk-s">
                    <b>10</b>
                    {' abiertos'}
                  </span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/gerencial"
                  data-i="1"
                  data-n="2"
                  style={{ '--i': '1' }}
                >
                  <span className="vk-l">Monitor</span>
                  <span className="vk-s">
                    <b>2</b>
                    {' por aprobar'}
                  </span>
                </a>
                <a className="vk-r" href="/bpo/flujo" data-i="2" data-n="3" style={{ '--i': '2' }}>
                  <span className="vk-l">Cierre</span>
                  <span className="vk-s vk-d">del día al mes</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/flujo"
                  data-i="3"
                  data-n="4"
                  style={{ '--i': '3' }}
                >
                  <span className="vk-l">Flujo de ingesta</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/proceso"
                  data-i="4"
                  data-n="5"
                  style={{ '--i': '4' }}
                >
                  <span className="vk-l">Proceso del día</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/conciliacion"
                  data-i="5"
                  data-n="6"
                  style={{ '--i': '5' }}
                >
                  <span className="vk-l">Conciliación</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/qa"
                  data-i="6"
                  data-n="7"
                  style={{ '--i': '6' }}
                >
                  <span className="vk-l">QA</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/carteras"
                  data-i="7"
                  data-n="8"
                  style={{ '--i': '7' }}
                >
                  <span className="vk-l">Carteras</span>
                  <span className="vk-s vk-d">vista del cliente</span>
                </a>
                <a
                  className="vk-r vk-c cur"
                  href="/bpo/carteras"
                  aria-current="page"
                  data-i="8"
                  data-n="9"
                  style={{ '--i': '8' }}
                >
                  <span className="vk-l">Carteras y cartola</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/cartola360"
                  data-i="9"
                  data-n="10"
                  style={{ '--i': '9' }}
                >
                  <span className="vk-l">Cartola 360</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/cartola"
                  data-i="10"
                  data-n="11"
                  style={{ '--i': '10' }}
                >
                  <span className="vk-l">Slide de cartola</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/precios"
                  data-i="11"
                  data-n="12"
                  style={{ '--i': '11' }}
                >
                  <span className="vk-l">Datos</span>
                  <span className="vk-s vk-d">lo que varenne recibe</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/precios"
                  data-i="12"
                  data-n="13"
                  style={{ '--i': '12' }}
                >
                  <span className="vk-l">Precios</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/activos"
                  data-i="13"
                  data-n="14"
                  style={{ '--i': '13' }}
                >
                  <span className="vk-l">Activos</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/movimientos"
                  data-i="14"
                  data-n="15"
                  style={{ '--i': '14' }}
                >
                  <span className="vk-l">Movimientos</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/posiciones"
                  data-i="15"
                  data-n="16"
                  style={{ '--i': '15' }}
                >
                  <span className="vk-l">Posiciones</span>
                </a>
                <a
                  className="vk-r vk-c"
                  href="/bpo/equivalencias"
                  data-i="16"
                  data-n="17"
                  style={{ '--i': '16' }}
                >
                  <span className="vk-l">Equivalencias</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/riesgos"
                  data-i="17"
                  data-n="18"
                  style={{ '--i': '17' }}
                >
                  <span className="vk-l">Gerencial</span>
                  <span className="vk-s vk-d">riesgos e insights</span>
                </a>
                <a
                  className="vk-r"
                  href="/bpo/cubo"
                  data-i="18"
                  data-n="19"
                  style={{ '--i': '18' }}
                >
                  <span className="vk-l">Cubo</span>
                  <span className="vk-s vk-d">explorar los datos</span>
                </a>
              </div>
              <div className="vk-f">
                <a href="/bpo/ajustes">Ajustes</a>
                <a href="#ayuda">Ayuda</a>
                <span className="vk-h">Teclas 1 a 6 abren una opción</span>
              </div>
            </nav>
          </div>
          <div className="crumbs gx">
            {'Equipo › Carteras · vista del cliente › '}
            <b>Carteras y cartola</b>
          </div>
          <i className="gsp" />
          <div className="gb-r gx-keep">
            <div className="gi gask">
              <button className="gdp gask-b" type="button" data-ask="1" aria-haspopup="dialog">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" />
                  <circle className="d" cx="10" cy="8.5" r="1.1" />
                </svg>
                <span>Ask varenne</span>
              </button>
            </div>
            <div className="gi gs">
              <label className="gl" htmlFor="gq" aria-label="Buscar">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5" />
                  <path d="M13 13l4 4" />
                </svg>
              </label>
              <input
                id="gq"
                className="gq"
                type="search"
                placeholder="Buscar cartola, cliente, archivo o activo"
                autoComplete="off"
                aria-label="Buscar cartola, cliente, archivo o activo"
              />
              <kbd className="gk">esc</kbd>
              <div className="gp gp-R">
                <span className="gp-h">
                  <i className="gp-p" style={{ '--tn': 'var(--p-d-4)' }}>
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="9" cy="9" r="5" />
                      <path d="M13 13l4 4" />
                    </svg>
                  </i>
                  <b>Buscar</b>
                  <em>⌘ K</em>
                </span>
                <span className="gp-d">
                  Escribe una cartola, un cliente, un archivo o un activo. Toca el ícono y empieza a
                  teclear.
                </span>
              </div>
              <div className="gres" role="listbox" aria-label="Resultados">
                <div className="gh">Pantallas</div>
                <a className="gr" href="/bpo/main" data-k="pantallas ir a">
                  <b>Mi día</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/gerencial" data-k="pantallas ir a">
                  <b>Monitor</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="pantallas ir a">
                  <b>Cierre</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="pantallas ir a">
                  <b>Flujo de ingesta</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/proceso" data-k="pantallas ir a">
                  <b>Proceso del día</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/conciliacion" data-k="pantallas ir a">
                  <b>Conciliación</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/qa" data-k="pantallas ir a">
                  <b>QA</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="pantallas ir a">
                  <b>Carteras</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="pantallas ir a">
                  <b>Carteras y cartola</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/cartola360" data-k="pantallas ir a">
                  <b>Cartola 360</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/cartola" data-k="pantallas ir a">
                  <b>Slide de cartola</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/precios" data-k="pantallas ir a">
                  <b>Datos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/precios" data-k="pantallas ir a">
                  <b>Precios</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/activos" data-k="pantallas ir a">
                  <b>Activos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/movimientos" data-k="pantallas ir a">
                  <b>Movimientos</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/posiciones" data-k="pantallas ir a">
                  <b>Posiciones</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="pantallas ir a">
                  <b>Equivalencias</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/riesgos" data-k="pantallas ir a">
                  <b>Gerencial</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/cubo" data-k="pantallas ir a">
                  <b>Cubo</b>
                  <span>Pantalla</span>
                </a>
                <a className="gr" href="/bpo/ajustes" data-k="pantallas ajustes apariencia color">
                  <b>Ajustes</b>
                  <span>Tu cuenta y tu color</span>
                </a>
                <div className="gh">Cartolas</div>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>INC-20261201-0001 · Atlas Global Custody</b>
                  <span>Familia Altamira · la caja no cuadra con el libro</span>
                </a>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>INC-20261202-0002 · Familia Cifuentes</b>
                  <span>Espera la aprobación del Head del BPO</span>
                </a>
                <a className="gr" href="/bpo/main" data-k="cartolas">
                  <b>INC-20261203-0003 · Atlas Global Custody</b>
                  <span>Familia Altamira · −96,30 USD sin causa</span>
                </a>
                <div className="gh">Clientes</div>
                <a className="gr" href="/bpo/gerencial" data-k="clientes">
                  <b>Familia Altamira</b>
                  <span>3 carteras · 2 con diferencias abiertas</span>
                </a>
                <a className="gr" href="/bpo/gerencial" data-k="clientes">
                  <b>Familia Beltrán</b>
                  <span>Puerto Valores no envió la cartola de noviembre</span>
                </a>
                <a className="gr" href="/bpo/carteras" data-k="carteras">
                  <b>Carteras y cartola</b>
                  <span>Vista del cliente de operaciones</span>
                </a>
                <div className="gh">Archivos</div>
                <a className="gr" href="/bpo/flujo" data-k="archivos">
                  <b>Cartola de movimientos de Puerto Valores</b>
                  <span>No recibida · noviembre</span>
                </a>
                <a className="gr" href="/bpo/flujo" data-k="archivos">
                  <b>Saldos de Puerto Valores</b>
                  <span>Recibido con retraso · 02-12-2026</span>
                </a>
                <div className="gh">Datos</div>
                <a className="gr" href="/bpo/precios" data-k="precios">
                  <b>Fondo de inversión rentas inmobiliarias</b>
                  <span>Precio desfasado · último 30-09</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="equivalencias">
                  <b>«DIV ETF DIVID GLOB»</b>
                  <span>Calza con dos reglas · abierto</span>
                </a>
                <a className="gr" href="/bpo/equivalencias" data-k="equivalencias">
                  <b>«ABONO VARIOS REF 4471»</b>
                  <span>Sin clasificar · espera al cliente</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con una cartola, un cliente, un archivo o un ISIN.
                </div>
                <div className="gres-f">Resultados de ejemplo · corte 30-11-2026</div>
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
              <div className="gi gmeta" data-vk-meta-host="1" />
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
                  aria-label="Por aprobar, 2 casos esperan al Head del BPO"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M3.5 6.5h13v2.2a1.3 1.3 0 0 0 0 2.6v2.2h-13v-2.2a1.3 1.3 0 0 0 0-2.6z" />
                    <path d="M8.5 7.2v5.6" />
                  </svg>
                  <span className="gb">2</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Por aprobar</b>
                    <em>2 casos esperan al Head del BPO</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>INC-20261201-0001 · caja de Altamira</b>
                      <span>La caja no cuadra con el libro</span>
                    </span>
                    <span className="gp-s">
                      <b>INC-20261202-0002 · Familia Cifuentes</b>
                      <span>Espera la aprobación del Head del BPO</span>
                    </span>
                    <span className="gp-s">
                      <b>Cartola de movimientos de Puerto Valores</b>
                      <span>No llegó · retiene a Beltrán · Largo plazo</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/bpo/main">
                    Abrir mi día
                  </a>
                  <span className="gp-ft">Datos de ejemplo · corte 30-11-2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Josefa Muñoz · Asistente de inversiones · menú de tu cuenta"
              >
                <span className="gm">JM</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Josefa Muñoz · Asistente de inversiones</b>
                  </span>
                  <span className="gp-d">Sesión de ejemplo.</span>
                </div>
                <div className="gp-list">
                  <a className="gp-s" role="menuitem" href="/bpo/ajustes">
                    <b>Ajustes</b>
                    <span>Tu cuenta, avisos, idioma y seguridad.</span>
                  </a>
                  <a className="gp-s" role="menuitem" href="/bpo/ajustes">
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
        <div className="pg ca-pg">
          <div className="ca-top">
            <div className="as-wrap">
              <button
                className="as-pill"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={asOpenStr}
                aria-label={`Alcance: ${asPill ?? ''}. Abre el panel para cambiarlo`}
                onClick={asToggle}
              >
                <i className="as-ic">
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 15V9l3.5-2.5L11 9l5-3.5V15" />
                    <path d="M4 15h12" />
                  </svg>
                </i>{' '}
                <span className="as-tx">
                  <small>Alcance</small>
                  <b>
                    {asLabel}
                    {asHasSub ? (
                      <span>
                        {' · '}
                        {asSub}
                      </span>
                    ) : null}
                  </b>
                </span>{' '}
                <svg className="pc-ic as-chev" viewBox="0 0 20 20" aria-hidden="true">
                  <rect x="3.5" y="4.5" width="13" height="11" rx="2.5" />
                  <path d="M12 4.5v11" />
                </svg>
              </button>
            </div>{' '}
            <div className="ca-topr">
              <span className="tag">Datos de ejemplo</span>{' '}
              <button className="btn btn-secondary ca-b" type="button" onClick={doExport}>
                Exportar PDF
              </button>
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt dt" />{' '}
          <div className="ca-head">
            <h1>{headline}</h1> <span className="pg-meta">{metaLine}</span>{' '}
            {hasExc ? <span className="ca-ex">{excNote}</span> : null}{' '}
            {hasClip ? (
              <div className="ca-clip" role="status">
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="10" cy="10" r="6.5" />
                  <path d="M10 9v4M10 6.8v.1" />
                </svg>
                <span>{clipNote}</span>
              </div>
            ) : null}
          </div>{' '}
          <div className="ca-strip" role="list" aria-label="Datos de la cartola">
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Alcance</span>
              <b>{stScope}</b>
              <small>{stScopeSub}</small>
            </div>{' '}
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Período</span>
              <b>{stPer}</b>
              <small>{stPerSub}</small>
            </div>{' '}
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Moneda base</span>
              <b>CLP</b>
              <small>cifras en M CLP · USD 934,18</small>
            </div>{' '}
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Corte</span>
              <b>{stCut}</b>
              <small>{stCutSub}</small>
            </div>{' '}
            <div className="ca-sc" role="listitem">
              <span className="eyebrow">Benchmark</span>
              <b>{stBench}</b>
              <small>{stBenchSub}</small>
            </div>
          </div>{' '}
          {noData ? (
            <div className="ca-emp">
              <h2>Este alcance aún no tiene cartolas cerradas</h2> <p>{emptyMsg}</p>{' '}
              <div className="ca-act">
                <button className="btn btn-accent ca-b" type="button" onClick={goFirm}>
                  Ver toda la firma
                </button>
                <button className="btn btn-secondary ca-b" type="button" onClick={go25}>
                  Ver el año 2025
                </button>
              </div>
            </div>
          ) : null}{' '}
          {hasData ? (
            <>
              <div className="ca-kpis">
                <div className="ca-kpi h-agua">
                  <span className="k">
                    Patrimonio (AUM)<small>al cierre</small>
                  </span>
                  <span className="v">
                    {kAum}
                    <small>M CLP</small>
                  </span>
                  <span className="s">{kAumS}</span>
                  <span className="s2">{kAumS2}</span>
                </div>{' '}
                <div className="ca-kpi h-menta">
                  <span className="k">
                    Rentabilidad TWR<small>{kPerShort}</small>
                  </span>
                  <span className="v">{kTwr}</span>
                  <span className="s">
                    {'Benchmark '}
                    {kBench}
                  </span>
                  <span className={`ca-pill ${kDiffCls ?? ''}`}>
                    {kDiff}
                    {' vs benchmark'}
                  </span>
                </div>{' '}
                <div className="ca-kpi h-durazno">
                  <span className="k">
                    Aporte neto<small>{kPerShort}</small>
                  </span>
                  <span className="v">
                    {kFlow}
                    <small>M CLP</small>
                  </span>
                  <span className="s">{kFlowS}</span>
                  <span className="s2">{kFlowS2}</span>
                </div>{' '}
                <div className="ca-kpi h-rosa">
                  <span className="k">
                    Riesgo<small>12 m al cierre</small>
                  </span>
                  <span className="v">{kVol}</span>
                  <span className="s">Volatilidad anualizada</span>
                  <span className="s2">{kMdd}</span>
                </div>
              </div>{' '}
              <div className="tabs ca-tabs" role="tablist" aria-label="Vista de la cartola">
                {(tabs ?? []).map((t: any, i50: number) => (
                  <button
                    key={i50}
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={t?.onStr}
                    onClick={t?.pick}
                  >
                    {t?.name}
                  </button>
                ))}
              </div>{' '}
              {showRet ? (
                <div className="ca-g ca-ga">
                  <div className="ca-col">
                    <section className="card" aria-labelledby="ca-t1">
                      <div className="card-h">
                        <div>
                          <div className="card-t" id="ca-t1">
                            Rentabilidad acumulada frente al benchmark
                          </div>
                          <div className="card-s">{lnSub}</div>
                        </div>{' '}
                        <div className="ca-leg">
                          <span>
                            <i className="ca-sw" />
                            Cartera
                          </span>
                          <span>
                            <i className="ca-sw b" />
                            Benchmark
                          </span>
                          <span>
                            <i className="sq" style={{ background: 'rgba(47,90,232,.22)' }} />a
                            favor
                          </span>
                          <span>
                            <i className="sq" style={{ background: 'rgba(197,34,31,.22)' }} />
                            en contra
                          </span>
                        </div>
                      </div>{' '}
                      <svg className="ca-ch" viewBox="0 0 760 290" role="img" aria-label={lnAria}>
                        {(ln?.yt ?? []).map((y: any, i51: number) => (
                          <Fragment key={i51}>
                            <line className="gr" x1="46" y1={y?.y} x2="650" y2={y?.y} />
                            <text x="40" y={y?.y} dy="4" textAnchor="end">
                              {y?.l}
                            </text>
                          </Fragment>
                        ))}
                        <path className="ar-p" d={ln?.pos} />
                        <path className="ar-n" d={ln?.ng} />
                        <path className="pb" d={ln?.pb} />
                        <path className="pa" d={ln?.pa} />
                        <circle cx={ln?.ex} cy={ln?.ea} r="4.5" style={{ fill: 'var(--accent)' }} />
                        <circle cx={ln?.ex} cy={ln?.eb} r="3.5" fill="#6B6B70" />
                        <text className="lbA" x={ln?.lx} y={ln?.eaT}>
                          {'Cartera '}
                          {lnEndA}
                        </text>
                        <text className="lbB" x={ln?.lx} y={ln?.ebT}>
                          {'Benchmark '}
                          {lnEndB}
                        </text>
                        {(ln?.xt ?? []).map((x: any, i52: number) => (
                          <text key={i52} x={x?.x} y="282" textAnchor="middle">
                            {x?.l}
                          </text>
                        ))}
                        {(ln?.hit ?? []).map((h: any, i53: number) => (
                          <rect key={i53} className="hit" x={h?.x} y="14" width={h?.w} height="246">
                            <title>{h?.tip}</title>
                          </rect>
                        ))}
                      </svg>
                    </section>{' '}
                    <section className="card" aria-labelledby="ca-t2">
                      <div className="card-h">
                        <div>
                          <div className="card-t" id="ca-t2">
                            Rentabilidad mensual
                          </div>
                          <div className="card-s">{brSub}</div>
                        </div>{' '}
                        <div className="ca-leg">
                          <span>
                            <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                            Cartera en el período
                          </span>
                          <span>
                            <i className="sq" style={{ background: 'var(--chart-gray-4)' }} />
                            Antes del período
                          </span>
                          <span>
                            <i className="sq" style={{ background: 'var(--err)' }} />
                            Mes negativo
                          </span>
                          <span>
                            <i className="ca-sw k" />
                            Benchmark
                          </span>
                        </div>
                      </div>{' '}
                      <svg
                        className="ca-ch"
                        viewBox="0 0 720 230"
                        role="img"
                        aria-label="Rentabilidad mensual de la cartera frente al benchmark"
                      >
                        {(br?.yt ?? []).map((y: any, i54: number) => (
                          <Fragment key={i54}>
                            <line
                              className={`gr ${y?.zc ?? ''}`}
                              x1="40"
                              y1={y?.y}
                              x2="712"
                              y2={y?.y}
                            />
                            <text x="34" y={y?.y} dy="4" textAnchor="end">
                              {y?.l}
                            </text>
                          </Fragment>
                        ))}
                        {(br?.bars ?? []).map((b: any, i55: number) => (
                          <Fragment key={i55}>
                            <rect
                              className={`bar ${b?.cls ?? ''}`}
                              x={b?.x}
                              y={b?.y}
                              width={b?.w}
                              height={b?.h}
                              rx="3"
                            >
                              <title>{b?.tip}</title>
                            </rect>
                            <rect className="bm" x={b?.bx} y={b?.by} width={b?.bw} height="2" />
                            <text className="vl" x={b?.tx} y={b?.ty} textAnchor="middle">
                              {b?.v}
                            </text>
                          </Fragment>
                        ))}
                        {(br?.xt ?? []).map((x: any, i56: number) => (
                          <text key={i56} x={x?.x} y="222" textAnchor="middle">
                            {x?.l}
                          </text>
                        ))}
                      </svg>
                    </section>
                  </div>{' '}
                  <div className="ca-col">
                    <section className="card" aria-labelledby="ca-t3" data-vk-fr="1">
                      <div className="card-h">
                        <div>
                          <div className="card-t" id="ca-t3">
                            Rentabilidad por período
                          </div>
                          <div className="card-s">
                            {'al cierre de '}
                            {endTxt}
                            {' · TWR en CLP'}
                          </div>
                        </div>
                        <div className="vk-tt vk-in" data-vk-for="ca-pt" />
                      </div>{' '}
                      <div
                        role="table"
                        aria-label="Rentabilidad por período"
                        data-vk="ca-pt"
                        data-vk-name="Rentabilidad por período"
                        data-vk-inline="1"
                        data-vk-h=".ca-th"
                      >
                        <div className="ca-tr ca-th ca-pt">
                          <span>Período</span>
                          <span className="n">Cartera</span>
                          <span className="n">Benchmark</span>
                          <span className="n">Diferencia</span>
                        </div>{' '}
                        {(ptRows ?? []).map((r: any, i57: number) => (
                          <div key={i57} className="ca-tr ca-pt">
                            <span>
                              <b>{r?.n}</b>
                              <span className="sub">{r?.sub}</span>
                            </span>
                            <span className={`n ${r?.aCls ?? ''}`}>{r?.a}</span>
                            <span className="n">{r?.b}</span>
                            <span className={`n ${r?.dCls ?? ''}`}>{r?.d}</span>
                          </div>
                        ))}
                      </div>{' '}
                      <span className="ca-nn">{ptNote}</span>
                    </section>{' '}
                    <section className="card" aria-labelledby="ca-t4">
                      <div className="card-h">
                        <div>
                          <div className="card-t" id="ca-t4">
                            De dónde viene la diferencia
                          </div>
                          <div className="card-s">{atSub}</div>
                        </div>
                      </div>{' '}
                      <div>
                        {(atRows ?? []).map((a: any, i58: number) => (
                          <div key={i58} className={`ca-at ${a?.cls ?? ''}`}>
                            <span>{a?.n}</span>
                            <span className="tk">
                              <i
                                className={a?.bcls}
                                style={{ left: `${a?.l ?? ''}%`, width: `${a?.w ?? ''}%` }}
                              />
                            </span>
                            <span className={`n ${a?.vcls ?? ''}`}>{a?.v}</span>
                          </div>
                        ))}
                      </div>{' '}
                      <span className="ca-nn">
                        Asignación: efecto de pesar las clases distinto que el benchmark. Selección:
                        efecto de elegir otros instrumentos dentro de cada clase (incluye la
                        interacción).
                      </span>
                    </section>
                  </div>
                </div>
              ) : null}{' '}
              {tRent ? (
                <>
                  <section className="card" aria-labelledby="ca-t5" data-vk-fr="1">
                    <div className="card-h">
                      <div>
                        <div className="card-t" id="ca-t5">
                          Retornos por año y mes
                        </div>
                        <div className="card-s">
                          TWR mensual del alcance, % · el período elegido va sombreado
                        </div>
                      </div>
                      <div className="vk-tt vk-in" data-vk-for="ca-mx" />
                    </div>{' '}
                    <div
                      role="table"
                      aria-label="Retornos por año y mes"
                      data-vk="ca-mx"
                      data-vk-name="Retornos por año y mes"
                      data-vk-inline="1"
                      data-vk-h=".h"
                      data-vk-off="filter"
                    >
                      <div className="ca-mx h">
                        <span>Año</span>
                        <span>Ene</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Abr</span>
                        <span>May</span>
                        <span>Jun</span>
                        <span>Jul</span>
                        <span>Ago</span>
                        <span>Sep</span>
                        <span>Oct</span>
                        <span>Nov</span>
                        <span>Dic</span>
                        <span>Año</span>
                        <span>Bench.</span>
                      </div>{' '}
                      {(mx ?? []).map((y: any, i59: number) => (
                        <div key={i59} className={`ca-mx ${y?.last ?? ''}`}>
                          <span>{y?.y}</span>
                          {(y?.cells ?? []).map((c: any, i60: number) => (
                            <span key={i60} className={c?.cls}>
                              {c?.v}
                            </span>
                          ))}
                          <span className={`t ${y?.tCls ?? ''}`}>{y?.tot}</span>
                          <span className="t">{y?.bench}</span>
                        </div>
                      ))}
                    </div>
                  </section>{' '}
                  {hasMany ? (
                    <section className="card" aria-labelledby="ca-t6" data-vk-fr="1">
                      <div className="card-h">
                        <div>
                          <div className="card-t" id="ca-t6">
                            Rentabilidad por cartera
                          </div>
                          <div className="card-s">
                            {perShort}
                            {
                              ' · de mayor a menor patrimonio · cada una frente a su propio benchmark'
                            }
                          </div>
                        </div>
                        <div className="vk-tt vk-in" data-vk-for="ca-bc" />
                      </div>{' '}
                      <div
                        role="table"
                        aria-label="Rentabilidad por cartera"
                        data-vk="ca-bc"
                        data-vk-name="Rentabilidad por cartera"
                        data-vk-inline="1"
                        data-vk-h=".ca-th"
                        data-vk-skip=".tot"
                      >
                        <div className="ca-tr ca-th ca-bc">
                          <span>Cartera</span>
                          <span className="n">Patrimonio, M CLP</span>
                          <span className="n">Peso</span>
                          <span className="n">TWR</span>
                          <span className="n">Benchmark</span>
                          <span className="n">Diferencia</span>
                          <span className="n">Aporte neto, M</span>
                        </div>{' '}
                        {(byP ?? []).map((r: any, i61: number) => (
                          <div key={i61} className="ca-tr ca-bc">
                            <span>
                              <b>{r?.n}</b>
                              <span className="sub">{r?.sub}</span>
                            </span>
                            <span className="n">{r?.aum}</span>
                            <span className="n">{r?.w}</span>
                            <span className={`n ${r?.tCls ?? ''}`}>{r?.t}</span>
                            <span className="n">{r?.b}</span>
                            <span className={`n ${r?.dCls ?? ''}`}>{r?.d}</span>
                            <span className={`n ${r?.fCls ?? ''}`}>{r?.f}</span>
                          </div>
                        ))}{' '}
                        <div className="ca-tr tot ca-bc last">
                          <span>Total del alcance</span>
                          <span className="n">{byT?.aum}</span>
                          <span className="n">100,0 %</span>
                          <span className={`n ${byT?.tCls ?? ''}`}>{byT?.t}</span>
                          <span className="n">{byT?.b}</span>
                          <span className={`n ${byT?.dCls ?? ''}`}>{byT?.d}</span>
                          <span className={`n ${byT?.fCls ?? ''}`}>{byT?.f}</span>
                        </div>
                      </div>
                    </section>
                  ) : null}
                </>
              ) : null}{' '}
              {tExpo ? (
                <>
                  {hasMany ? (
                    <section className={`card pm ${pmFullCls ?? ''}`} aria-labelledby="ca-t10">
                      <div className="pm-top">
                        <div className="pm-ti">
                          <div className="card-t" id="ca-t10">
                            Mapa de política por cartera
                          </div>
                          <div className="card-s">{pmSub}</div>
                        </div>{' '}
                        <div className="pm-tb">
                          <span className="pm-esc">Esc para salir</span>{' '}
                          <div className="seg" role="group" aria-label="Agrupar el mapa por">
                            {(pmBy ?? []).map((b: any, i62: number) => (
                              <button
                                key={i62}
                                type="button"
                                aria-pressed={b?.onStr}
                                onClick={b?.pick}
                              >
                                {b?.name}
                              </button>
                            ))}
                          </div>{' '}
                          <button
                            className="vk-chip"
                            type="button"
                            aria-selected={pmFavStr}
                            onClick={pmFavTog}
                          >
                            <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                              <path d="M10 3.5l2 4.2 4.6.6-3.4 3.2.9 4.6L10 13.8l-4.1 2.3.9-4.6L3.4 8.3 8 7.7z" />
                            </svg>
                            Favoritas<span className="n">{pmFavN}</span>
                          </button>{' '}
                          <div className="pm-fw">
                            <button
                              className="vk-chip"
                              type="button"
                              aria-haspopup="dialog"
                              aria-expanded={pmFoStr}
                              aria-selected={pmFfStr}
                              onClick={pmFoTog}
                            >
                              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M3.5 6h13M6 10h8M8.5 14h3" />
                              </svg>
                              Filtros{pmHasFn ? <span className="n">{pmFn}</span> : null}
                            </button>
                          </div>{' '}
                          <div className="vk-tt vk-in" data-vk-for="pm-tbl" />{' '}
                          <button
                            className="icon-btn pm-xb"
                            type="button"
                            aria-label={pmFullLbl}
                            title={pmFullLbl}
                            onClick={pmFullTog}
                          >
                            {pmNotFull ? (
                              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M12 4h4v4M8 16H4v-4M16 4l-5 5M4 16l5-5" />
                              </svg>
                            ) : null}{' '}
                            {pmIsFull ? (
                              <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M16 9h-5V4M4 11h5v5M11 9l5-5M9 11l-5 5" />
                              </svg>
                            ) : null}
                          </button>
                        </div>
                      </div>{' '}
                      {pmHasAct ? (
                        <div className="pm-acts" aria-label="Filtros activos">
                          {(pmAct ?? []).map((a: any, i63: number) => (
                            <span key={i63} className="pm-ac">
                              {a?.label}
                              <button
                                type="button"
                                aria-label={`Quitar el filtro ${a?.label ?? ''}`}
                                onClick={a?.rm}
                              >
                                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                  <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                                </svg>
                              </button>
                            </span>
                          ))}
                          <button className="asd-lk" type="button" onClick={pmClear}>
                            Quitar todos
                          </button>
                        </div>
                      ) : null}{' '}
                      <div className="pm-scroll">
                        <div
                          className="pm-tbl"
                          role="table"
                          aria-label="Mapa de política por cartera"
                          data-vk="pm-tbl"
                          data-vk-name="Mapa de política por cartera"
                          data-vk-inline="1"
                          data-vk-h=".pm-hd"
                          data-vk-r=".pm-r"
                          data-vk-money="Patrimonio"
                          data-vk-skip=".tot"
                          data-vk-off="sort,filter"
                        >
                          <div className="pm-r pm-hd" role="row">
                            <span role="columnheader">{pmNameHdr}</span>{' '}
                            <span className="pm-x" role="columnheader">
                              Mandato
                            </span>
                            <span className="pm-x" role="columnheader">
                              Custodios
                            </span>{' '}
                            {(pmHead ?? []).map((c: any, i64: number) => (
                              <span key={i64} className="pm-c" role="columnheader">
                                <button
                                  className="pm-sh"
                                  type="button"
                                  aria-pressed={c?.on}
                                  aria-label={c?.lbl}
                                  onClick={c?.sort}
                                >
                                  {c?.n}
                                </button>
                              </span>
                            ))}{' '}
                            <span className="pm-c" role="columnheader">
                              Total
                            </span>{' '}
                            <span className="pm-c" role="columnheader">
                              <button
                                className="pm-sh"
                                type="button"
                                aria-pressed={pmSortOut?.on}
                                aria-label="Ordenar por carteras fuera de rango"
                                onClick={pmSortOut?.sort}
                              >
                                Desvíos
                              </button>
                            </span>
                          </div>{' '}
                          {pmHasRows ? (
                            <>
                              {(pmRows ?? []).map((r: any, i65: number) => (
                                <Fragment key={i65}>
                                  {r?.isFam ? (
                                    <div className={`pm-r ${r?.kidCls ?? ''}`} role="row">
                                      <button
                                        className="pm-lk"
                                        type="button"
                                        aria-expanded={r?.exp}
                                        aria-label={r?.label}
                                        onClick={r?.pick}
                                      >
                                        <span className="pm-nm">
                                          <svg
                                            className={`pm-ch ${r?.chCls ?? ''}`}
                                            viewBox="0 0 20 20"
                                            aria-hidden="true"
                                          >
                                            <path
                                              d="M8 5l5 5-5 5"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="1.8"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            />
                                          </svg>
                                          <b>{r?.n}</b>
                                          <small data-vk-sub="1">
                                            {r?.sub}
                                            <span className="pm-nx">{r?.mnx}</span>
                                          </small>
                                        </span>
                                      </button>{' '}
                                      <span className="pm-x">{r?.mand}</span>
                                      <span className="pm-x">{r?.cust}</span>{' '}
                                      <span className="pm-c">{r?.aum}</span>{' '}
                                      {(r?.cells ?? []).map((c: any, i66: number) => (
                                        <span key={i66} className={`pm-c ${c?.cls ?? ''}`}>
                                          <i data-vk-sub="1">{c?.d}</i>
                                          {c?.v}
                                        </span>
                                      ))}{' '}
                                      <span className={`pm-c pm-t ${r?.totCls ?? ''}`}>
                                        <svg
                                          className={`pm-ck ${r?.ckCls ?? ''}`}
                                          viewBox="0 0 20 20"
                                          aria-hidden="true"
                                        >
                                          <path
                                            d="M5 10.5l3.2 3.2L15 6.8"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                        {r?.tot}
                                      </span>{' '}
                                      <span className={`pm-c pm-d ${r?.outCls ?? ''}`}>
                                        {r?.nOut}
                                      </span>
                                    </div>
                                  ) : null}{' '}
                                  {r?.isOne ? (
                                    <div className={`pm-r ${r?.kidCls ?? ''}`} role="row">
                                      <button
                                        className="pm-lk"
                                        type="button"
                                        aria-label={r?.label}
                                        onClick={r?.pick}
                                      >
                                        <span className="pm-nm">
                                          <b>{r?.n}</b>
                                          <small data-vk-sub="1">
                                            {r?.sub}
                                            <span className="pm-nx">{r?.mnx}</span>
                                          </small>
                                        </span>
                                      </button>{' '}
                                      <span className="pm-x">{r?.mand}</span>
                                      <span className="pm-x">{r?.cust}</span>{' '}
                                      <span className="pm-c">{r?.aum}</span>{' '}
                                      {(r?.cells ?? []).map((c: any, i67: number) => (
                                        <span key={i67} className={`pm-c ${c?.cls ?? ''}`}>
                                          <i data-vk-sub="1">{c?.d}</i>
                                          {c?.v}
                                        </span>
                                      ))}{' '}
                                      <span className={`pm-c pm-t ${r?.totCls ?? ''}`}>
                                        <svg
                                          className={`pm-ck ${r?.ckCls ?? ''}`}
                                          viewBox="0 0 20 20"
                                          aria-hidden="true"
                                        >
                                          <path
                                            d="M5 10.5l3.2 3.2L15 6.8"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                        {r?.tot}
                                      </span>{' '}
                                      <span className={`pm-c pm-d ${r?.outCls ?? ''}`}>
                                        {r?.nOut}
                                      </span>
                                    </div>
                                  ) : null}
                                </Fragment>
                              ))}{' '}
                              <div className="pm-r tot" role="row">
                                <span className="pm-nm">
                                  <b>{pmTot?.n}</b>
                                  <small>{pmTot?.sub}</small>
                                </span>{' '}
                                <span className="pm-x" />
                                <span className="pm-x" /> <span className="pm-c">{pmTot?.aum}</span>{' '}
                                {(pmTot?.cells ?? []).map((c: any, i68: number) => (
                                  <span key={i68} className={`pm-c ${c?.cls ?? ''}`}>
                                    <i data-vk-sub="1">{c?.d}</i>
                                    {c?.v}
                                  </span>
                                ))}{' '}
                                <span className={`pm-c pm-t ${pmTot?.totCls ?? ''}`}>
                                  <svg
                                    className={`pm-ck ${pmTot?.ckCls ?? ''}`}
                                    viewBox="0 0 20 20"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="M5 10.5l3.2 3.2L15 6.8"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  {pmTot?.tot}
                                </span>{' '}
                                <span className={`pm-c pm-d ${pmTot?.outCls ?? ''}`}>
                                  {pmTot?.nOut}
                                </span>
                              </div>
                            </>
                          ) : null}
                        </div>{' '}
                        {pmEmpty ? (
                          <div className="pm-em">
                            <span>{pmEmptyMsg}</span>
                            <button className="btn btn-secondary" type="button" onClick={pmEmptyDo}>
                              {pmEmptyBtn}
                            </button>
                          </div>
                        ) : null}
                      </div>{' '}
                      <div className="pm-ft">
                        <div className="l">
                          <span>{pmCount}</span>
                          {pmCanMore ? (
                            <button className="asd-lk" type="button" onClick={pmMore}>
                              {pmMoreLbl}
                            </button>
                          ) : null}
                        </div>{' '}
                        <span className={`pm-ok ${pmOkCls ?? ''}`}>
                          <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                            <path
                              d="M5 10.5l3.2 3.2L15 6.8"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          {pmOkTxt}
                        </span>
                      </div>{' '}
                      <div className="pm-cf">
                        {'Toca una fila para auditar sus posiciones y de dónde sale cada cifra. '}
                        {pmCfgNote}
                        {pmCanReset ? (
                          <button className="asd-lk" type="button" onClick={pmReset}>
                            Volver a la vista de tu firma
                          </button>
                        ) : null}
                      </div>
                    </section>
                  ) : null}
                </>
              ) : null}{' '}
              <div className={`ca-g ${rowBCls ?? ''}`}>
                {showExpoCard ? (
                  <section className="card" aria-labelledby="ca-t7">
                    <div className="card-h">
                      <div className="ca-hx">
                        <div className="card-t" id="ca-t7">
                          {exTitle}
                        </div>
                        <div className="card-s">{exSub}</div>
                      </div>{' '}
                      {showSeg ? (
                        <div className="seg" role="group" aria-label="Ver la exposición por">
                          {(views ?? []).map((v: any, i69: number) => (
                            <button
                              key={i69}
                              type="button"
                              aria-pressed={v?.onStr}
                              onClick={v?.pick}
                            >
                              {v?.name}
                            </button>
                          ))}
                        </div>
                      ) : null}{' '}
                      {showExLink ? (
                        <button className="btn btn-ghost" type="button" onClick={goExpo}>
                          Ver el detalle
                        </button>
                      ) : null}
                    </div>{' '}
                    <div className="ca-stk">
                      <div
                        className="ca-stack"
                        role="img"
                        aria-label="Asignación por clase de activo"
                      >
                        {(stE ?? []).map((s: any, i70: number) => (
                          <span
                            key={i70}
                            style={{ width: `${s?.w ?? ''}%`, background: s?.tone, color: s?.fg }}
                            title={s?.tip}
                          >
                            {s?.lbl}
                          </span>
                        ))}
                      </div>
                    </div>{' '}
                    {vCls ? (
                      <>
                        <div className="ca-leg">
                          <span>
                            <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                            asignación
                          </span>
                          <span>
                            <i className="sq" style={{ background: 'var(--err)' }} />
                            fuera de rango
                          </span>
                          <span>
                            <i
                              className="sq"
                              style={{
                                boxShadow: 'inset 0 0 0 1.5px var(--chart-gray-2)',
                                background: 'transparent',
                              }}
                            />
                            rango de la política
                          </span>
                        </div>{' '}
                        <div>
                          {(exRows ?? []).map((e: any, i71: number) => (
                            <button
                              key={i71}
                              className={`ca-er ${e?.last ?? ''}`}
                              style={{ '--cm': e?.mk }}
                              type="button"
                              title={e?.title}
                              onClick={e?.pick}
                            >
                              <span className="ca-en">
                                <i style={{ background: e?.tone }} />
                                <span>
                                  <b>{e?.name}</b>
                                  <small className={e?.oCls}>{e?.sub}</small>
                                </span>
                              </span>
                              <span className="ca-eb">
                                <i className="tr" />
                                <i
                                  className={`fl ${e?.fCls ?? ''}`}
                                  style={{ width: `${e?.fw ?? ''}%` }}
                                />
                                <i
                                  className="bd"
                                  style={{ left: `${e?.bl ?? ''}%`, width: `${e?.bw ?? ''}%` }}
                                />
                              </span>
                              <span className="ca-ev">
                                <b className={e?.vCls}>{e?.v}</b>
                                <small>{e?.d}</small>
                              </span>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : null}{' '}
                    {vOth ? (
                      <div>
                        {(exRows2 ?? []).map((e: any, i72: number) => (
                          <div key={i72} className={`ca-er ${e?.last ?? ''}`}>
                            <span className="ca-en">
                              <i style={{ background: e?.tone }} />
                              <span>
                                <b>{e?.name}</b>
                                <small>{e?.sub}</small>
                              </span>
                            </span>
                            <span className="ca-eb">
                              <i className="tr" />
                              <i className="fl" style={{ width: `${e?.fw ?? ''}%` }} />
                            </span>
                            <span className="ca-ev">
                              <b>{e?.v}</b>
                              <small>{e?.d}</small>
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}{' '}
                    <span className="ca-nn">{exNote}</span>
                  </section>
                ) : null}{' '}
                {tExpo ? (
                  <section className="card" aria-labelledby="ca-t8">
                    <div className="card-h">
                      <div>
                        <div className="card-t" id="ca-t8">
                          Al inicio y al cierre
                        </div>
                        <div className="card-s">cómo se movió la asignación en el período</div>
                      </div>
                    </div>{' '}
                    <div className="ca-stk">
                      <small>{stSLbl}</small>
                      <div
                        className="ca-stack"
                        role="img"
                        aria-label="Asignación al inicio del período"
                      >
                        {(stS ?? []).map((s: any, i73: number) => (
                          <span
                            key={i73}
                            style={{ width: `${s?.w ?? ''}%`, background: s?.tone, color: s?.fg }}
                            title={s?.tip}
                          >
                            {s?.lbl}
                          </span>
                        ))}
                      </div>
                    </div>{' '}
                    <div className="ca-stk">
                      <small>{stELbl}</small>
                      <div
                        className="ca-stack"
                        role="img"
                        aria-label="Asignación al cierre del período"
                      >
                        {(stE ?? []).map((s: any, i74: number) => (
                          <span
                            key={i74}
                            style={{ width: `${s?.w ?? ''}%`, background: s?.tone, color: s?.fg }}
                            title={s?.tip}
                          >
                            {s?.lbl}
                          </span>
                        ))}
                      </div>
                    </div>{' '}
                    <div className="ca-leg">
                      {(stLeg ?? []).map((l: any, i75: number) => (
                        <span key={i75}>
                          <i
                            className="sq"
                            style={{
                              background: l?.tone,
                              boxShadow: 'inset 0 0 0 1px rgba(32,33,36,.2)',
                            }}
                          />
                          {l?.name}
                        </span>
                      ))}
                    </div>{' '}
                    <span className="ca-nn">{stNote}</span>
                  </section>
                ) : null}{' '}
                {showHoldCard ? (
                  <section
                    className={`card ${holdCls ?? ''}`}
                    aria-labelledby="ca-t9"
                    data-vk-fr="1"
                  >
                    <div className="card-h">
                      <div>
                        <div className="card-t" id="ca-t9">
                          {hoTitle}
                        </div>
                        <div className="card-s">{hoSub}</div>
                      </div>{' '}
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {auCan ? (
                          <button className="btn btn-ghost" type="button" onClick={auOpenOne}>
                            Auditar la cartera
                          </button>
                        ) : null}
                        <button className="btn btn-ghost" type="button" onClick={hoMore}>
                          {hoMoreLbl}
                        </button>
                        <div className="vk-tt vk-in" data-vk-for="ca-hl" />
                      </div>
                    </div>{' '}
                    <div
                      role="table"
                      aria-label="Posiciones del alcance"
                      data-vk="ca-hl"
                      data-vk-name="Posiciones del alcance"
                      data-vk-inline="1"
                      data-vk-h=".ca-th"
                      data-vk-skip=".tot,.ca-oth"
                    >
                      <div className="ca-tr ca-th ca-hl">
                        <span>Instrumento</span>
                        <span className="n hv">Valor, M CLP</span>
                        <span className="n">Peso</span>
                        <span className="n">Rent.</span>
                        <span className="n">Contribución</span>
                      </div>{' '}
                      {(hoRows ?? []).map((h: any, i76: number) => (
                        <button
                          key={i76}
                          className="ca-tr ca-hl"
                          type="button"
                          title={`Ver en qué carteras está ${h?.name ?? ''}`}
                          onClick={h?.pick}
                        >
                          <span className="ca-nm">
                            <span className="ca-rk vk-skip">{h?.k}</span>
                            <span>
                              <b>{h?.name}</b>
                              <span className="sub">{h?.sub}</span>
                            </span>
                          </span>
                          <span className="n hv">{h?.val}</span>
                          <span className="n">{h?.w}</span>
                          <span className={`n ${h?.rCls ?? ''}`}>{h?.ret}</span>
                          <span className="ca-cb">
                            <i>
                              <b className={h?.cBar} style={{ width: `${h?.cw ?? ''}%` }} />
                            </i>
                            <span className={`n ${h?.cCls ?? ''}`}>{h?.c}</span>
                          </span>
                        </button>
                      ))}{' '}
                      <div className="ca-tr ca-hl tot">
                        <span>{hoSubLbl}</span>
                        <span className="n hv">{hoSub1?.val}</span>
                        <span className="n">{hoSub1?.w}</span>
                        <span className={`n ${hoSub1?.rCls ?? ''}`}>{hoSub1?.ret}</span>
                        <span className={`n ${hoSub1?.cCls ?? ''}`}>{hoSub1?.c}</span>
                      </div>{' '}
                      <div className="ca-tr ca-hl ca-oth">
                        <span>Otras posiciones</span>
                        <span className="n hv">{hoOth?.val}</span>
                        <span className="n">{hoOth?.w}</span>
                        <span className={`n ${hoOth?.rCls ?? ''}`}>{hoOth?.ret}</span>
                        <span className={`n ${hoOth?.cCls ?? ''}`}>{hoOth?.c}</span>
                      </div>{' '}
                      <div className="ca-tr ca-hl tot last">
                        <span>Total del alcance</span>
                        <span className="n hv">{hoTot?.val}</span>
                        <span className="n">100,0 %</span>
                        <span className={`n ${hoTot?.rCls ?? ''}`}>{hoTot?.ret}</span>
                        <span className={`n ${hoTot?.cCls ?? ''}`}>{hoTot?.c}</span>
                      </div>
                    </div>{' '}
                    <span className="ca-nn">
                      Contribución = peso promedio × rentabilidad del instrumento en el período;
                      suma la rentabilidad total del alcance. Toca una fila para ver en qué carteras
                      está.
                    </span>
                  </section>
                ) : null}
              </div>{' '}
              {tPos ? (
                <div className="ca-kpis">
                  <div className="ca-kpi">
                    <span className="k">Cinco mayores</span>
                    <span className="v">{cnTop5}</span>
                    <span className="s2">del patrimonio del alcance</span>
                  </div>{' '}
                  <div className="ca-kpi">
                    <span className="k">Diez mayores</span>
                    <span className="v">{cnTop10}</span>
                    <span className="s2">del patrimonio del alcance</span>
                  </div>{' '}
                  <div className="ca-kpi">
                    <span className="k">Mayor emisor único</span>
                    <span className="v">{cnName}</span>
                    <span className="s2">{cnNameS}</span>
                  </div>{' '}
                  <div className="ca-kpi">
                    <span className="k">Posiciones listadas</span>
                    <span className="v">{cnN}</span>
                    <span className="s2">más las agrupadas en «Otras»</span>
                  </div>
                </div>
              ) : null}{' '}
              {tRes ? (
                <div className="ca-g ca-ga">
                  <section className="card" aria-labelledby="ca-t11">
                    <div className="card-h">
                      <div>
                        <div className="card-t" id="ca-t11">
                          Evolución del patrimonio y aportes
                        </div>
                        <div className="card-s" data-vk-nounit="1">
                          {auSub}
                        </div>
                      </div>{' '}
                      <div className="ca-leg">
                        <span>
                          <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                          Patrimonio (cierre de mes)
                        </span>
                        <span>
                          <i className="sq" style={{ background: 'var(--chart-gray-1)' }} />
                          Aporte neto
                        </span>
                        <span>
                          <i className="sq" style={{ background: 'var(--err)' }} />
                          Retiro neto
                        </span>
                      </div>
                    </div>{' '}
                    <svg
                      className="ca-ch"
                      viewBox="0 0 720 262"
                      role="img"
                      aria-label="Patrimonio mensual y aportes netos"
                    >
                      {(au?.yt ?? []).map((y: any, i77: number) => (
                        <Fragment key={i77}>
                          <line className="gr" x1="56" y1={y?.y} x2="710" y2={y?.y} />
                          <text x="50" y={y?.y} dy="4" textAnchor="end">
                            {y?.l}
                          </text>
                        </Fragment>
                      ))}
                      <path className="ar" d={au?.area} />
                      <path className="ln" d={au?.ln} />
                      {(au?.dots ?? []).map((d: any, i78: number) => (
                        <Fragment key={i78}>
                          <circle className={`dot ${d?.cls ?? ''}`} cx={d?.x} cy={d?.y} r="3.6" />
                          <rect className="hit" x={d?.hx} y="10" width={d?.hw} height="132">
                            <title>{d?.tip}</title>
                          </rect>
                        </Fragment>
                      ))}
                      <line className="gr z" x1="56" y1={au?.y0} x2="710" y2={au?.y0} />
                      <text x="50" y={au?.y0} dy="4" textAnchor="end">
                        0
                      </text>
                      {(au?.bars ?? []).map((b: any, i79: number) => (
                        <rect
                          key={i79}
                          className={`bar ${b?.cls ?? ''}`}
                          x={b?.x}
                          y={b?.y}
                          width={b?.w}
                          height={b?.h}
                          rx="2"
                        >
                          <title>{b?.tip}</title>
                        </rect>
                      ))}
                      {(au?.xt ?? []).map((x: any, i80: number) => (
                        <text key={i80} x={x?.x} y="254" textAnchor="middle">
                          {x?.l}
                        </text>
                      ))}
                    </svg>{' '}
                    <span className="ca-nn" data-vk-nounit="1">
                      Arriba, patrimonio al cierre de cada mes en M CLP. Abajo, aporte neto del mes
                      (aportes menos retiros).
                    </span>
                  </section>{' '}
                  <section className="card" aria-labelledby="ca-t12">
                    <div className="card-h">
                      <div>
                        <div className="card-t" id="ca-t12">
                          Del valor inicial al valor final
                        </div>
                        <div className="card-s">
                          {perShort}
                          {' · M CLP'}
                        </div>
                      </div>
                    </div>{' '}
                    <div data-vk-munit="1">
                      {(brg ?? []).map((r: any, i81: number) => (
                        <div key={i81} className={`ca-br ${r?.cls ?? ''}`}>
                          <span>{r?.n}</span>
                          <span className={`n ${r?.vCls ?? ''}`}>{r?.v}</span>
                          <span className="p">{r?.p}</span>
                        </div>
                      ))}
                    </div>{' '}
                    <span className="ca-nn">
                      El resultado de inversiones incluye dividendos, intereses y variación de
                      precios, neto de comisiones y gastos del custodio.
                    </span>
                  </section>
                </div>
              ) : null}{' '}
              <section className="ca-notes" aria-label="Notas y metodología">
                <div className="eyebrow">Notas y metodología</div>{' '}
                <ol>
                  <li>
                    <span>
                      <b style={{ fontWeight: '500' }}>Rentabilidad.</b>
                      {
                        ' TWR (rentabilidad ponderada por tiempo) en CLP, con valorización diaria y neta de comisiones y gastos del custodio. En alcances con varias carteras se encadena mes a mes, ponderando por el patrimonio al inicio de cada mes.'
                      }
                    </span>
                  </li>
                  <li>
                    <span>
                      <b style={{ fontWeight: '500' }}>Benchmark.</b>
                      {
                        ' Compuesto por mandato (Pondera Conservador, Balanceado y Crecimiento) con los pesos objetivo de cada política. La renta variable local se mide con el IPSA; el pedido de pasarlo a total return ('
                      }
                      <a href="#solicitudes">SUP-0414</a>) espera a Pondera.
                    </span>
                  </li>
                  <li>
                    <span>
                      <b style={{ fontWeight: '500' }}>Precios y moneda.</b>
                      {
                        ' Precios de proveedores de mercado; fondos mutuos al valor cuota del día; fondos privados al último valor informado. Tipo de cambio: dólar observado del Banco Central al último día hábil del período.'
                      }
                    </span>
                  </li>
                  <li>
                    <span>
                      <b style={{ fontWeight: '500' }}>Cierre.</b>
                      {' Solo entran carteras con cartola completa del mes de cierre: '}
                      {noteClose}
                    </span>
                  </li>
                  <li>
                    <span>
                      <b style={{ fontWeight: '500' }}>Auditable.</b>
                      {
                        ' Cada fila del mapa se abre hasta sus posiciones, y cada posición hasta el archivo del que sale y las personas y procesos que la tocaron. Datos de ejemplo al '
                      }
                      {noteCut}; no son cifras de clientes reales.
                    </span>
                  </li>
                </ol>{' '}
                <div className="ca-foot">
                  <button className="btn btn-secondary ca-b" type="button" onClick={doExport}>
                    Exportar PDF
                  </button>
                  <span className="mini">varenne prepara; la decisión es tuya.</span>
                </div>
              </section>
            </>
          ) : null}
        </div>{' '}
        {asOpen ? (
          <>
            <div className={`asd-v ${asOut ?? ''}`} onClick={asClose} />{' '}
            <aside
              className={`asd ${asOut ?? ''}`}
              role="dialog"
              aria-modal="true"
              aria-label="Elegir alcance: firma, grupo, familia o carteras"
            >
              <header className="asd-h">
                <div className="asd-t">
                  <h3>Alcance</h3>
                  <p>
                    {'Ahora ves '}
                    <b>{asPill}</b>
                  </p>
                </div>{' '}
                <div className="asd-s">
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="9" cy="9" r="5" />
                    <path d="M13 13l4 4" />
                  </svg>{' '}
                  <input
                    className="as-q"
                    type="search"
                    placeholder="Busca por familia, cartera, ACC o custodio"
                    aria-label="Buscar en todo el alcance"
                    spellCheck="false"
                    autoComplete="off"
                    value={asQ}
                    onChange={asOnQ}
                  />{' '}
                  {asHasQ ? (
                    <button
                      className="asd-sx"
                      type="button"
                      aria-label="Borrar la búsqueda"
                      onClick={asClearQ}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  ) : null}
                </div>{' '}
                <button
                  className="asd-x"
                  type="button"
                  aria-label="Cerrar el panel de alcance"
                  onClick={asClose}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                  </svg>
                </button>{' '}
                <div className="tabs asd-tabs" role="tablist" aria-label="Cómo elegir el alcance">
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={asTq}
                    onClick={goQ}
                  >
                    Alcance rápido
                  </button>{' '}
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={asTg}
                    onClick={goG}
                  >
                    Grupos<span className="n">{asNg}</span>
                  </button>{' '}
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={asTf}
                    onClick={goF}
                  >
                    Familias<span className="n">{asNf}</span>
                  </button>{' '}
                  <button
                    className="tab"
                    role="tab"
                    type="button"
                    aria-selected={asTc}
                    onClick={goC}
                  >
                    Carteras<span className="n">{asNc}</span>
                  </button>
                </div>
              </header>{' '}
              <div className="asd-bd">
                <div className="asd-main" role="tabpanel">
                  {asIsSingle ? (
                    <section className={`asd-pn pn-${asTab ?? ''}`}>
                      <p className="asd-lead">{asLead}</p>{' '}
                      {asHasSingle ? (
                        <div className="asd-l1" role="radiogroup" aria-label={asLeadName}>
                          {(asSingle ?? []).map((r: any, i82: number) => (
                            <button
                              key={i82}
                              className="asd-r"
                              type="button"
                              role="radio"
                              aria-checked={r?.onStr}
                              data-i={r?.i}
                              onClick={r?.pick}
                            >
                              <span className="asd-rt">
                                <b>{r?.name}</b>
                                <small>{r?.sub}</small>
                              </span>{' '}
                              <span className="asd-rr">
                                <b>{r?.aum}</b>
                                <small>{r?.n}</small>
                              </span>
                            </button>
                          ))}{' '}
                          <i className="asd-dot" aria-hidden="true" />
                        </div>
                      ) : null}{' '}
                      {asNoSingle ? (
                        <div className="asd-none">
                          <p>
                            Nada coincide con «<b>{asQ}</b>
                            {'» en '}
                            {asLeadName}.
                          </p>{' '}
                          {(asSug ?? []).map((g: any, i83: number) => (
                            <button key={i83} className="asd-lk" type="button" onClick={g?.go}>
                              {g?.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </section>
                  ) : null}{' '}
                  {asIsC ? (
                    <section className="asd-pn pn-c">
                      <p className="asd-lead">
                        Marca las que quieras mirar juntas. Las favoritas van arriba.
                      </p>{' '}
                      <div className="asd-bar">
                        <p>
                          <b>{asDraftN}</b> {asDraftWord}
                        </p>{' '}
                        <div className="asd-ba">
                          {asCanPick ? (
                            <button className="asd-lk" type="button" onClick={asPickAll}>
                              {asPickAllLbl}
                            </button>
                          ) : null}{' '}
                          {asHasDraft ? (
                            <button className="asd-lk" type="button" onClick={asClear}>
                              Limpiar
                            </button>
                          ) : null}
                        </div>
                      </div>{' '}
                      {asHasRows ? (
                        <>
                          <div className="asd-l2" role="group" aria-label="Carteras">
                            {(asRows ?? []).map((r: any, i84: number) => (
                              <div key={i84} className="asd-rc">
                                <button
                                  className="asd-rb"
                                  type="button"
                                  role="checkbox"
                                  aria-checked={r?.ck}
                                  onClick={r?.toggle}
                                >
                                  <span className="asd-rt">
                                    <b>
                                      {r?.name}
                                      {r?.open ? (
                                        <span className="chip c-pend">
                                          cierre abierto · no entra
                                        </span>
                                      ) : null}
                                    </b>
                                    <small>{r?.sub}</small>
                                  </span>
                                </button>{' '}
                                <span className="asd-rm">
                                  {r?.aum}
                                  <small>{' M'}</small>
                                </span>{' '}
                                <button
                                  className="asd-only"
                                  type="button"
                                  aria-label={`Ver solo ${r?.name ?? ''}`}
                                  onClick={r?.only}
                                >
                                  Solo esta
                                </button>{' '}
                                <button
                                  className="asd-star"
                                  type="button"
                                  aria-label={`Favorita: ${r?.name ?? ''}`}
                                  aria-pressed={r?.favStr}
                                  onClick={r?.fav}
                                >
                                  <svg viewBox="0 0 20 20" aria-hidden="true">
                                    <path d="M10 3.5l2 4.2 4.6.6-3.4 3.2.9 4.6L10 13.8l-4.1 2.3.9-4.6L3.4 8.3 8 7.7z" />
                                  </svg>
                                </button>
                              </div>
                            ))}
                          </div>{' '}
                          {asHasMore ? <p className="asd-more">{asMore}</p> : null}
                        </>
                      ) : null}{' '}
                      {asNoRows ? (
                        <div className="asd-none">
                          <p>
                            Nada coincide con «<b>{asQ}</b>» en Carteras.
                          </p>{' '}
                          {(asSug ?? []).map((g: any, i85: number) => (
                            <button key={i85} className="asd-lk" type="button" onClick={g?.go}>
                              {g?.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </section>
                  ) : null}
                </div>{' '}
                <aside className="asd-pv" aria-label="Resumen del alcance elegido">
                  <div className="asd-pvb">
                    {pvEmpty ? (
                      <div className="asd-pe">
                        <b>Aún no elegiste nada</b>
                        <p>
                          Elige un alcance a la izquierda. Acá ves qué entra antes de aplicarlo.
                        </p>
                      </div>
                    ) : null}{' '}
                    {pvHas ? (
                      <>
                        <div className="asd-ph">
                          <h4 className="asd-pt">{pvLabel}</h4>{' '}
                          {pvCur ? <span className="asd-cur">Es tu alcance actual</span> : null}
                        </div>{' '}
                        <dl className="asd-st">
                          <div>
                            <dt>Carteras</dt>
                            <dd>
                              {pvNn}
                              <small>{pvNw}</small>
                            </dd>
                          </div>
                          <div>
                            <dt>
                              {'Patrimonio al cierre de '}
                              {pvEnd}
                            </dt>
                            <dd>
                              {pvAum}
                              <small>M CLP</small>
                            </dd>
                          </div>
                        </dl>{' '}
                        <div className="asd-sec">
                          <small>Cierre</small>{' '}
                          <p>
                            <b>{pvClose}</b> {pvCloseSub}
                          </p>{' '}
                          {pvHasExc ? (
                            <div className="asd-ex">
                              {(pvExc ?? []).map((e: any, i86: number) => (
                                <span key={i86} className="chip c-pend">
                                  {e?.name}
                                </span>
                              ))}
                            </div>
                          ) : null}{' '}
                          {pvWarn ? (
                            <p className="asd-warn">
                              Ninguna tiene el cierre completo en este período; la pantalla quedaría
                              sin datos.
                            </p>
                          ) : null}
                        </div>{' '}
                        <div className="asd-sec">
                          <small>Mandatos</small>
                          <p>{pvMand}</p>
                        </div>{' '}
                        <div className="asd-sec">
                          <small>Custodios</small>{' '}
                          <ul className="asd-ul">
                            {(pvCust ?? []).map((c: any, i87: number) => (
                              <li key={i87}>
                                <span>{c?.name}</span>
                                <i>{c?.n}</i>
                              </li>
                            ))}
                          </ul>
                        </div>{' '}
                        <div className="asd-sec">
                          <small>Incluye</small>{' '}
                          <ul className="asd-ul">
                            {(pvItems ?? []).map((it: any, i88: number) => (
                              <li key={i88}>
                                <span>{it?.name}</span>
                                <i>
                                  {it?.aum}
                                  {' M'}
                                </i>
                                <button
                                  className="asd-rmx"
                                  type="button"
                                  aria-label={`Quitar ${it?.name ?? ''}`}
                                  onClick={it?.rm}
                                >
                                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                                  </svg>
                                </button>
                              </li>
                            ))}
                          </ul>{' '}
                          {pvHasMore ? <p className="asd-more">{pvMore}</p> : null}
                        </div>
                      </>
                    ) : null}
                  </div>{' '}
                  <footer className="asd-pf">
                    <p className="asd-pl">
                      <b>{pvLabel}</b>
                      {pvHas ? (
                        <>
                          {' · '}
                          {pvFoot}
                        </>
                      ) : null}
                    </p>{' '}
                    <p className="asd-hint">↑ ↓ recorren · espacio elige · ⌘ Enter aplica</p>{' '}
                    <div className="asd-pa">
                      <button className="btn btn-ghost" type="button" onClick={asClose}>
                        Cancelar
                      </button>
                      <button
                        className="btn btn-accent asd-ap"
                        type="button"
                        aria-disabled={pvDisStr}
                        onClick={asApply}
                      >
                        {asApplyLbl}
                      </button>
                    </div>
                  </footer>
                </aside>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {pfOpen ? (
          <>
            <div className={`asd-v ${pfOut ?? ''}`} onClick={pfCancel} />{' '}
            <aside
              className={`asd pfd ${pfOut ?? ''}`}
              role="dialog"
              aria-modal="true"
              aria-label="Filtros del mapa de política"
            >
              <header className="asd-h">
                <div className="asd-t">
                  <h3>Filtros</h3>
                  <p>
                    {pfSub}
                    {' · '}
                    <b>
                      {pfShown}
                      {' de '}
                      {pfTotal}
                      {' carteras'}
                    </b>
                  </p>
                </div>{' '}
                <div className="asd-s">
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="9" cy="9" r="5" />
                    <path d="M13 13l4 4" />
                  </svg>{' '}
                  <input
                    className="as-q"
                    type="search"
                    placeholder="Busca por familia, cartera, ACC o custodio"
                    aria-label="Buscar en el mapa de política"
                    spellCheck="false"
                    autoComplete="off"
                    value={pfQ}
                    onChange={pfOnQ}
                  />{' '}
                  {pfHasQ ? (
                    <button
                      className="asd-sx"
                      type="button"
                      aria-label="Borrar la búsqueda"
                      onClick={pfClearQ}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  ) : null}
                </div>{' '}
                <button
                  className="asd-x"
                  type="button"
                  aria-label="Cerrar los filtros"
                  onClick={pfCancel}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                  </svg>
                </button>{' '}
                <div className="tabs asd-tabs" role="tablist" aria-label="Qué filtrar">
                  {(pfTabs ?? []).map((t: any, i89: number) => (
                    <button
                      key={i89}
                      className="tab"
                      role="tab"
                      type="button"
                      aria-selected={t?.onStr}
                      onClick={t?.pick}
                    >
                      {t?.name}
                      <span className={t?.nCls}>{t?.n}</span>
                    </button>
                  ))}
                </div>
              </header>{' '}
              <div className="asd-bd">
                <div className="asd-main" role="tabpanel">
                  <section className="asd-pn">
                    <p className="asd-lead">{pfLead}</p>{' '}
                    {pfHasSelBar ? (
                      <div className="asd-bar">
                        <p>
                          <b>{pfSelN}</b> {pfSelWord}
                        </p>{' '}
                        <div className="asd-ba">
                          {pfCanAll ? (
                            <button className="asd-lk" type="button" onClick={pfPickAll}>
                              {pfAllLbl}
                            </button>
                          ) : null}{' '}
                          {pfHasSel ? (
                            <button className="asd-lk" type="button" onClick={pfClearDim}>
                              Limpiar
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ) : null}{' '}
                    <div className="asd-l2" role="group" aria-label="Opciones del filtro">
                      {(pfRows ?? []).map((r: any, i90: number) => (
                        <div key={i90} className="asd-rc" data-z={r?.zCls}>
                          <button
                            className="asd-rb"
                            type="button"
                            role={r?.role}
                            aria-checked={r?.ck}
                            onClick={r?.pick}
                          >
                            <span className="asd-rt">
                              <b>{r?.name}</b>
                            </span>
                          </button>{' '}
                          <span className="asd-rm">
                            {r?.n}
                            <small>{r?.nWord}</small>
                          </span>{' '}
                          {r?.hasOnly ? (
                            <button
                              className="asd-only"
                              type="button"
                              aria-label={`Ver solo ${r?.name ?? ''}`}
                              onClick={r?.only}
                            >
                              Solo este
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>
                </div>{' '}
                <aside className="asd-pv">
                  <div className="asd-pvb">
                    <dl className="asd-st">
                      <div>
                        <dt>Carteras que entran</dt>
                        <dd>
                          {pfShown}
                          <small>
                            {'de '}
                            {pfTotal}
                          </small>
                        </dd>
                      </div>
                    </dl>{' '}
                    <div className="asd-sec">
                      <small>Filtros elegidos</small> {pfNoSum ? <p>{pfNoSumTxt}</p> : null}{' '}
                      {pfHasSum ? (
                        <>
                          <ul className="asd-ul">
                            {(pfSum ?? []).map((x: any, i91: number) => (
                              <li key={i91}>
                                <span>
                                  <b style={{ fontWeight: '500', color: 'var(--fg)' }}>{x?.l}</b>
                                  {' · '}
                                  {x?.v}
                                </span>
                                <button
                                  className="asd-rmx"
                                  type="button"
                                  aria-label={`Quitar el filtro ${x?.l ?? ''}`}
                                  onClick={x?.rm}
                                >
                                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                                  </svg>
                                </button>
                              </li>
                            ))}
                          </ul>{' '}
                          <button
                            className="asd-lk"
                            type="button"
                            style={{ justifySelf: 'start', paddingLeft: '0' }}
                            onClick={pfClearAll}
                          >
                            Quitar todos
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>{' '}
                  <div className="asd-pf">
                    <p className="asd-pl">{pfPl}</p>{' '}
                    <div className="asd-pa">
                      <button className="btn btn-ghost" type="button" onClick={pfCancel}>
                        Cancelar
                      </button>
                      <button className="btn btn-accent asd-ap" type="button" onClick={pfApply}>
                        {pfApplyLbl}
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasAu ? (
          <>
            <div className={`asd-v ${auOut ?? ''}`} onClick={auClose} />{' '}
            <aside
              className={`asd au ${auOut ?? ''}`}
              data-vk-panes="au"
              role="dialog"
              aria-modal="true"
              aria-label={`Auditoría de ${auTitle ?? ''}`}
            >
              <header className="au-h">
                <div className="au-t">
                  <h3>{auTitle}</h3>
                  <p>{auHs}</p>
                </div>{' '}
                <span className="tag">Datos de ejemplo</span>
                <div className="au-acts">
                  <button className="btn btn-secondary" type="button" onClick={auExport}>
                    Exportar evidencia
                  </button>
                </div>
                <div className="au-pt" role="group" aria-label="Paneles">
                  <button
                    className="au-pb"
                    type="button"
                    data-vk-pane-t="l"
                    aria-pressed="true"
                    title="Posiciones · ["
                    aria-label="Mostrar u ocultar las posiciones ([)"
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <rect x="3" y="4" width="14" height="12" rx="2" />
                      <path d="M8.5 4v12" />
                      <path className="f" d="M3.8 4.8h4v10.4h-4z" />
                    </svg>
                  </button>
                  <button
                    className="au-pb"
                    type="button"
                    data-vk-pane-t="r"
                    aria-pressed="true"
                    title="Linaje · ]"
                    aria-label="Mostrar u ocultar el linaje (])"
                  >
                    <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                      <rect x="3" y="4" width="14" height="12" rx="2" />
                      <path d="M11.5 4v12" />
                      <path className="f" d="M12.2 4.8h4v10.4h-4z" />
                    </svg>
                  </button>
                </div>{' '}
                <button
                  className="au-xb"
                  type="button"
                  aria-label="Cerrar la auditoría"
                  onClick={auClose}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                  </svg>
                </button>{' '}
                <div className="au-kp">
                  {(auKp ?? []).map((k: any, i92: number) => (
                    <div key={i92}>
                      <small>{k?.l}</small>
                      <b>{k?.v}</b>
                    </div>
                  ))}
                </div>
              </header>{' '}
              <div className="au-bd">
                <div
                  className="au-l"
                  role="region"
                  aria-label="Posiciones de la cartera, por clase de activo"
                  data-vk-fr="1"
                >
                  <div className="au-bar">
                    <p>Posiciones por clase de activo</p>
                    <div className="au-tools">
                      <button
                        className="vk-colbtn"
                        type="button"
                        data-vk-cols-btn="au-pos"
                        aria-haspopup="dialog"
                        aria-expanded="false"
                      >
                        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M4 5h12M4 10h12M4 15h12" />
                          <circle cx="7" cy="5" r="1.6" />
                          <circle cx="13" cy="10" r="1.6" />
                          <circle cx="9" cy="15" r="1.6" />
                        </svg>
                        <span>Columnas</span>
                        <b data-vk-cols-n="au-pos" />
                      </button>
                      <div className="vk-tt vk-in" data-vk-for="au-pos" />
                    </div>
                  </div>{' '}
                  <div
                    className="au-tbl"
                    role="table"
                    aria-label="Posiciones de la cartera"
                    data-vk="au-pos"
                    data-vk-name="Posiciones de la cartera"
                    data-vk-inline="1"
                    data-vk-h=".au-th"
                    data-vk-r=".au-r"
                    data-vk-skip=".au-gh"
                    data-vk-cols="1"
                    data-vk-presets="ese:Esencial|ren:Rendimiento|val:Valor y costo|rf:Renta fija|rie:Riesgo y política|cal:Calidad del dato|all:Todo"
                  >
                    <div className="au-th" role="row">
                      <span
                        role="columnheader"
                        data-col="name"
                        data-cg="Posición"
                        data-p="ese ren val rf rie cal all"
                        data-w="minmax(260px,1fr)"
                        data-lock="1"
                      >
                        Posición
                      </span>
                      <span
                        role="columnheader"
                        data-col="sig"
                        data-cg="varenne"
                        data-p="ese all"
                        data-w="minmax(240px,320px)"
                      >
                        Señal de varenne
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="val"
                        data-cg="Valor y costo"
                        data-p="ese ren val rf rie cal all"
                        data-w="96px"
                      >
                        Valor, M CLP
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="w"
                        data-cg="Valor y costo"
                        data-p="ese ren val rf rie all"
                        data-w="70px"
                      >
                        Peso
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="ret"
                        data-cg="Rendimiento"
                        data-p="ese ren all"
                        data-w="70px"
                      >
                        Rent.
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="ctr"
                        data-cg="Rendimiento"
                        data-p="ese ren all"
                        data-w="84px"
                      >
                        Contrib., pts
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="qty"
                        data-cg="Valor y costo"
                        data-p="val all"
                        data-w="112px"
                      >
                        Cantidad
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="px"
                        data-cg="Valor y costo"
                        data-p="val cal all"
                        data-w="104px"
                      >
                        Precio
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="cost"
                        data-cg="Valor y costo"
                        data-p="val all"
                        data-w="108px"
                      >
                        Costo promedio
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="unr"
                        data-cg="Valor y costo"
                        data-p="val ren all"
                        data-w="96px"
                      >
                        No realizado, M
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="unrp"
                        data-cg="Valor y costo"
                        data-p="val all"
                        data-w="86px"
                      >
                        No realizado
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="inc"
                        data-cg="Rendimiento"
                        data-p="ren all"
                        data-w="86px"
                      >
                        Ingresos, M
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="dP"
                        data-cg="Rendimiento"
                        data-p="ren all"
                        data-w="84px"
                      >
                        Efecto precio
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="dI"
                        data-cg="Rendimiento"
                        data-p="ren all"
                        data-w="84px"
                      >
                        Efecto ingreso
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="dF"
                        data-cg="Rendimiento"
                        data-p="ren all"
                        data-w="84px"
                      >
                        Efecto moneda
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="ytm"
                        data-cg="Renta fija"
                        data-p="rf all"
                        data-w="68px"
                      >
                        TIR
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="dur"
                        data-cg="Renta fija"
                        data-p="rf rie all"
                        data-w="84px"
                      >
                        Duración mod.
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="dv01"
                        data-cg="Renta fija"
                        data-p="rf rie all"
                        data-w="92px"
                      >
                        DV01, miles CLP
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="acc"
                        data-cg="Renta fija"
                        data-p="rf all"
                        data-w="88px"
                      >
                        Devengado, M
                      </span>
                      <span
                        role="columnheader"
                        data-col="mat"
                        data-cg="Renta fija"
                        data-p="rf all"
                        data-w="104px"
                      >
                        Vencimiento
                      </span>
                      <span
                        role="columnheader"
                        data-col="cpn"
                        data-cg="Renta fija"
                        data-p="rf all"
                        data-w="96px"
                      >
                        Próximo cupón
                      </span>
                      <span
                        role="columnheader"
                        data-col="rat"
                        data-cg="Riesgo y política"
                        data-p="rf rie all"
                        data-w="64px"
                      >
                        Rating
                      </span>
                      <span
                        role="columnheader"
                        data-col="ccy"
                        data-cg="Riesgo y política"
                        data-p="rie all"
                        data-w="64px"
                      >
                        Moneda
                      </span>
                      <span
                        role="columnheader"
                        data-col="iss"
                        data-cg="Riesgo y política"
                        data-p="rie all"
                        data-w="128px"
                      >
                        Emisor vs límite
                      </span>
                      <span
                        role="columnheader"
                        data-col="pol"
                        data-cg="Riesgo y política"
                        data-p="rie all"
                        data-w="96px"
                      >
                        Política
                      </span>
                      <span
                        role="columnheader"
                        data-col="liq"
                        data-cg="Riesgo y política"
                        data-p="rie all"
                        data-w="150px"
                      >
                        Liquidez
                      </span>
                      <span
                        role="columnheader"
                        data-col="evt"
                        data-cg="Riesgo y política"
                        data-p="rie rf all"
                        data-w="150px"
                      >
                        Próximo evento
                      </span>
                      <span
                        role="columnheader"
                        data-col="cust"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="120px"
                      >
                        Custodio
                      </span>
                      <span
                        role="columnheader"
                        data-col="cls"
                        data-cg="Calidad del dato"
                        data-p="all"
                        data-w="150px"
                      >
                        Clase
                      </span>
                      <span
                        role="columnheader"
                        data-col="st"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="130px"
                      >
                        Estado del valor
                      </span>
                      <span
                        role="columnheader"
                        data-col="src"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="190px"
                      >
                        Fuente del precio
                      </span>
                      <span
                        role="columnheader"
                        data-col="age"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="92px"
                      >
                        Antigüedad del precio
                      </span>
                      <span
                        role="columnheader"
                        data-col="rec"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="190px"
                      >
                        Conciliación
                      </span>
                      <span
                        role="columnheader"
                        className="n"
                        data-col="pld"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="84px"
                      >
                        En garantía
                      </span>
                      <span
                        role="columnheader"
                        data-col="lots"
                        data-cg="Calidad del dato"
                        data-p="cal all"
                        data-w="150px"
                      >
                        Lotes
                      </span>
                    </div>{' '}
                    {(auFlat ?? []).map((x: any, i93: number) => (
                      <Fragment key={i93}>
                        {x?.isG ? (
                          <button
                            className="au-gh"
                            type="button"
                            aria-expanded={x?.exp}
                            onClick={x?.toggle}
                          >
                            <span className="au-g0" data-col="name">
                              <svg className="ch" viewBox="0 0 20 20" aria-hidden="true">
                                <path
                                  d="M8 5l5 5-5 5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span className="au-gn">
                                <b>{x?.name}</b>
                                <small>
                                  <span className={`au-st ${x?.stCls ?? ''}`}>
                                    <i />
                                    {x?.chip}
                                  </span>
                                  {' · '}
                                  {x?.range}
                                </small>
                              </span>
                            </span>
                            <span className="c-t" data-col="sig">
                              {x?.i?.sig}
                            </span>
                            <span className={`n ${x?.i?.valCls ?? ''}`} data-col="val">
                              {x?.i?.val}
                            </span>
                            <span className={`n ${x?.i?.wCls ?? ''}`} data-col="w">
                              {x?.i?.w}
                            </span>
                            <span className={`n ${x?.i?.retCls ?? ''}`} data-col="ret">
                              {x?.i?.ret}
                            </span>
                            <span className={`n ${x?.i?.ctrCls ?? ''}`} data-col="ctr">
                              {x?.i?.ctr}
                            </span>
                            <span className={`n ${x?.i?.qtyCls ?? ''}`} data-col="qty">
                              {x?.i?.qty}
                            </span>
                            <span className={`n ${x?.i?.pxCls ?? ''}`} data-col="px">
                              {x?.i?.px}
                            </span>
                            <span className={`n ${x?.i?.costCls ?? ''}`} data-col="cost">
                              {x?.i?.cost}
                            </span>
                            <span className={`n ${x?.i?.unrCls ?? ''}`} data-col="unr">
                              {x?.i?.unr}
                            </span>
                            <span className={`n ${x?.i?.unrpCls ?? ''}`} data-col="unrp">
                              {x?.i?.unrp}
                            </span>
                            <span className={`n ${x?.i?.incCls ?? ''}`} data-col="inc">
                              {x?.i?.inc}
                            </span>
                            <span className={`n ${x?.i?.dPCls ?? ''}`} data-col="dP">
                              {x?.i?.dP}
                            </span>
                            <span className={`n ${x?.i?.dICls ?? ''}`} data-col="dI">
                              {x?.i?.dI}
                            </span>
                            <span className={`n ${x?.i?.dFCls ?? ''}`} data-col="dF">
                              {x?.i?.dF}
                            </span>
                            <span className={`n ${x?.i?.ytmCls ?? ''}`} data-col="ytm">
                              {x?.i?.ytm}
                            </span>
                            <span className={`n ${x?.i?.durCls ?? ''}`} data-col="dur">
                              {x?.i?.dur}
                            </span>
                            <span className={`n ${x?.i?.dv01Cls ?? ''}`} data-col="dv01">
                              {x?.i?.dv01}
                            </span>
                            <span className={`n ${x?.i?.accCls ?? ''}`} data-col="acc">
                              {x?.i?.acc}
                            </span>
                            <span className="c-t" data-col="mat">
                              {x?.i?.mat}
                            </span>
                            <span className="c-t" data-col="cpn">
                              {x?.i?.cpn}
                            </span>
                            <span className="c-t" data-col="rat">
                              {x?.i?.rat}
                            </span>
                            <span className="c-t" data-col="ccy">
                              {x?.i?.ccy}
                            </span>
                            <span className="c-t" data-col="iss">
                              {x?.i?.iss}
                            </span>
                            <span className="c-t" data-col="pol">
                              {x?.i?.pol}
                            </span>
                            <span className="c-t" data-col="liq">
                              {x?.i?.liq}
                            </span>
                            <span className="c-t" data-col="evt">
                              {x?.i?.evt}
                            </span>
                            <span className="c-t" data-col="cust">
                              {x?.i?.cust}
                            </span>
                            <span className="c-t" data-col="cls">
                              {x?.i?.cls}
                            </span>
                            <span className="c-t" data-col="st">
                              {x?.i?.st}
                            </span>
                            <span className="c-t" data-col="src">
                              {x?.i?.src}
                            </span>
                            <span className="c-t" data-col="age">
                              {x?.i?.age}
                            </span>
                            <span className="c-t" data-col="rec">
                              {x?.i?.rec}
                            </span>
                            <span className={`n ${x?.i?.pldCls ?? ''}`} data-col="pld">
                              {x?.i?.pld}
                            </span>
                            <span className="c-t" data-col="lots">
                              {x?.i?.lots}
                            </span>
                          </button>
                        ) : null}{' '}
                        {x?.isR ? (
                          <button
                            className={`au-r ${x?.hid ?? ''}`}
                            type="button"
                            title={x?.tip}
                            aria-pressed={x?.on}
                            onClick={x?.pick}
                          >
                            <span className="nm" data-col="name">
                              <b>{x?.name}</b>
                              <small>
                                <span data-vk-sub="1">{x?.sub1}</span>
                                <span className="vk-skip">{x?.sub2}</span>
                              </small>
                            </span>
                            <span
                              className={`c-sig ${x?.i?.sigCls ?? ''}`}
                              data-col="sig"
                              title={x?.i?.sig}
                            >
                              <i aria-hidden="true" />
                              {x?.i?.sig}
                            </span>
                            <span className={`n ${x?.i?.valCls ?? ''}`} data-col="val">
                              {x?.i?.val}
                            </span>
                            <span className={`n ${x?.i?.wCls ?? ''}`} data-col="w">
                              {x?.i?.w}
                            </span>
                            <span className={`n ${x?.i?.retCls ?? ''}`} data-col="ret">
                              {x?.i?.ret}
                            </span>
                            <span className={`n ${x?.i?.ctrCls ?? ''}`} data-col="ctr">
                              {x?.i?.ctr}
                            </span>
                            <span className={`n ${x?.i?.qtyCls ?? ''}`} data-col="qty">
                              {x?.i?.qty}
                            </span>
                            <span className={`n ${x?.i?.pxCls ?? ''}`} data-col="px">
                              {x?.i?.px}
                            </span>
                            <span className={`n ${x?.i?.costCls ?? ''}`} data-col="cost">
                              {x?.i?.cost}
                            </span>
                            <span className={`n ${x?.i?.unrCls ?? ''}`} data-col="unr">
                              {x?.i?.unr}
                            </span>
                            <span className={`n ${x?.i?.unrpCls ?? ''}`} data-col="unrp">
                              {x?.i?.unrp}
                            </span>
                            <span className={`n ${x?.i?.incCls ?? ''}`} data-col="inc">
                              {x?.i?.inc}
                            </span>
                            <span className={`n ${x?.i?.dPCls ?? ''}`} data-col="dP">
                              {x?.i?.dP}
                            </span>
                            <span className={`n ${x?.i?.dICls ?? ''}`} data-col="dI">
                              {x?.i?.dI}
                            </span>
                            <span className={`n ${x?.i?.dFCls ?? ''}`} data-col="dF">
                              {x?.i?.dF}
                            </span>
                            <span className={`n ${x?.i?.ytmCls ?? ''}`} data-col="ytm">
                              {x?.i?.ytm}
                            </span>
                            <span className={`n ${x?.i?.durCls ?? ''}`} data-col="dur">
                              {x?.i?.dur}
                            </span>
                            <span className={`n ${x?.i?.dv01Cls ?? ''}`} data-col="dv01">
                              {x?.i?.dv01}
                            </span>
                            <span className={`n ${x?.i?.accCls ?? ''}`} data-col="acc">
                              {x?.i?.acc}
                            </span>
                            <span className="c-t" data-col="mat">
                              {x?.i?.mat}
                            </span>
                            <span className="c-t" data-col="cpn">
                              {x?.i?.cpn}
                            </span>
                            <span className="c-t" data-col="rat">
                              {x?.i?.rat}
                            </span>
                            <span className="c-t" data-col="ccy">
                              {x?.i?.ccy}
                            </span>
                            <span className="c-t" data-col="iss">
                              {x?.i?.iss}
                            </span>
                            <span className={`c-dot ${x?.i?.polCls ?? ''}`} data-col="pol">
                              <i aria-hidden="true" />
                              {x?.i?.pol}
                            </span>
                            <span className="c-t" data-col="liq">
                              {x?.i?.liq}
                            </span>
                            <span className="c-t" data-col="evt">
                              {x?.i?.evt}
                            </span>
                            <span className="c-t" data-col="cust">
                              {x?.i?.cust}
                            </span>
                            <span className="c-t" data-col="cls">
                              {x?.i?.cls}
                            </span>
                            <span className={`c-dot ${x?.i?.stCls ?? ''}`} data-col="st">
                              <i aria-hidden="true" />
                              {x?.i?.st}
                            </span>
                            <span className="c-t" data-col="src">
                              {x?.i?.src}
                            </span>
                            <span className="c-t" data-col="age">
                              {x?.i?.age}
                            </span>
                            <span className={`c-dot ${x?.i?.recCls ?? ''}`} data-col="rec">
                              <i aria-hidden="true" />
                              {x?.i?.rec}
                            </span>
                            <span className={`n ${x?.i?.pldCls ?? ''}`} data-col="pld">
                              {x?.i?.pld}
                            </span>
                            <span className="c-t" data-col="lots">
                              {x?.i?.lots}
                            </span>
                          </button>
                        ) : null}
                      </Fragment>
                    ))}
                  </div>{' '}
                  <div className="au-sum">
                    <span>
                      {'Total de la cartera · '}
                      {auSumV}
                      {' M CLP · '}
                      {auSumW}
                      {' · rentabilidad '}
                      {auSumR}
                      {' · contribuciones '}
                      {auSumC}
                    </span>{' '}
                    <span className={`ok ${auSumCls ?? ''}`}>
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path
                          d="M5 10.5l3.2 3.2L15 6.8"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Suma 100 % y coincide con la cartola
                    </span>{' '}
                    <small>
                      Valor en M CLP y peso en la cartera. La rentabilidad de cada posición es la
                      del período elegido; la contribución es su peso promedio por esa rentabilidad,
                      y todas suman la rentabilidad de la cartera. Las posiciones menores se
                      muestran una por una acá; en las pantallas del cliente se agrupan como «Otras
                      posiciones». Con el teclado: ↑ ↓ recorren la lista, Enter abre el linaje, D y
                      P cambian entre dato y proceso.
                    </small>
                  </div>
                </div>{' '}
                <aside className="au-rt" aria-label="Linaje del dato y del proceso">
                  <div className="au-rh">
                    <h4>{auSelHead}</h4> <p>{auSelSub}</p>{' '}
                    {auSel ? (
                      <button className="asd-lk" type="button" onClick={auBack}>
                        Ver el cierre completo
                      </button>
                    ) : null}
                  </div>{' '}
                  <div className="seg" role="group" aria-label="Qué linaje ver">
                    {(auTabs ?? []).map((t: any, i94: number) => (
                      <button key={i94} type="button" aria-pressed={t?.onStr} onClick={t?.pick}>
                        {t?.name}
                      </button>
                    ))}
                  </div>{' '}
                  {auSelD ? (
                    <>
                      <div className="au-calc">
                        <small>Cómo se llegó al valor</small>{' '}
                        <div className="au-eq">
                          <span>
                            <small>{auCalc?.unit}</small>
                            {auCalc?.qty}
                          </span>
                          <span className="op">×</span>
                          <span>
                            <small>precio</small>
                            {auCalc?.price}
                          </span>
                          {auCalc?.hasFx ? (
                            <>
                              <span className="op">×</span>
                              <span>
                                <small>{auCalc?.fxLbl}</small>
                                {auCalc?.fx}
                              </span>
                            </>
                          ) : null}
                          <span className="op">=</span>
                          <span>
                            <small>valor</small>
                            {auCalc?.val}
                          </span>
                        </div>{' '}
                        {auCalc?.hasNote ? <p className="au-note">{auCalc?.note}</p> : null}
                      </div>{' '}
                      {auHasRc ? (
                        <div className="au-calc">
                          <small>
                            {'Cómo se calculó la rentabilidad · '}
                            {auRc?.per}
                          </small>{' '}
                          <dl className="au-dl">
                            {(auRc?.lines ?? []).map((l: any, i95: number) => (
                              <div key={i95}>
                                <dt>{l?.l}</dt>
                                <dd>{l?.v}</dd>
                                <b className={l?.dCls}>{l?.d}</b>
                              </div>
                            ))}
                            <div className="res">
                              <dt>{auRc?.res}</dt>
                              <dd>{auRc?.formula}</dd>
                              <b className={auRc?.resCls}>{auRc?.resV}</b>
                            </div>
                          </dl>{' '}
                          <div className="au-eq">
                            <span>
                              <small>peso promedio</small>
                              {auRc?.wa}
                            </span>
                            <span className="op">×</span>
                            <span>
                              <small>rentabilidad</small>
                              {auRc?.ret}
                            </span>
                            <span className="op">=</span>
                            <span>
                              <small>contribución</small>
                              {auRc?.c}
                            </span>
                          </div>{' '}
                          <p className="au-note">{auRc?.sum}</p>{' '}
                          <p className="au-note">
                            Es el retorno ponderado en el tiempo: si la posición tuvo compras o
                            ventas, se calcula por tramos y se encadena. Precios, ingresos y tipo de
                            cambio son datos de ejemplo.
                          </p>
                        </div>
                      ) : null}{' '}
                      <ol className="au-nodes">
                        {(auNodes ?? []).map((n: any, i96: number) => (
                          <li key={i96} className={`au-n ${n?.cls ?? ''}`}>
                            <i />
                            <span className="k">{n?.k}</span>
                            <span className="t">{n?.t}</span>
                            <span className="id">{n?.id}</span>
                            <dl>
                              {(n?.lines ?? []).map((l: any, i97: number) => (
                                <div key={i97}>
                                  <dt>{l?.l}</dt>
                                  <dd title={l?.title}>{l?.v}</dd>
                                </div>
                              ))}
                            </dl>
                          </li>
                        ))}
                      </ol>
                    </>
                  ) : null}{' '}
                  {auNoSelD ? (
                    <ol className="au-nodes">
                      {(auFiles ?? []).map((f: any, i98: number) => (
                        <li key={i98} className="au-n">
                          <i />
                          <span className="k">
                            {'Archivo de '}
                            {f?.cust}
                          </span>
                          <span className="t">{f?.name}</span>
                          <span className="id">{f?.id}</span>
                          <dl>
                            <div>
                              <dt>Recibido</dt>
                              <dd>
                                {f?.at}
                                {' · '}
                                {f?.via}
                              </dd>
                            </div>
                            <div>
                              <dt>Leído</dt>
                              <dd>{f?.rows}</dd>
                            </div>
                            <div>
                              <dt>Huella SHA-256</dt>
                              <dd title={f?.full}>{f?.hash}</dd>
                            </div>
                            <div>
                              <dt>Conciliación</dt>
                              <dd>{f?.diff}</dd>
                            </div>
                          </dl>
                        </li>
                      ))}
                    </ol>
                  ) : null}{' '}
                  {auTP ? (
                    <ol className="au-nodes">
                      {(auEv ?? []).map((e: any, i99: number) => (
                        <li key={i99} className={`au-n ${e?.cls ?? ''}`}>
                          <i />
                          <span className="k">{e?.when}</span>
                          <span className="t">{e?.act}</span>
                          <span className="by">
                            <b className={e?.whoCls}>{e?.who}</b>
                            {' · '}
                            {e?.role}
                          </span>
                          <p className="why">{e?.why}</p>
                          <span className="tg">
                            <span>{e?.id}</span>
                            {e?.hasEv ? <span>{e?.ev}</span> : null}
                          </span>
                          {e?.hasCk ? <span className="ck">{e?.ck}</span> : null}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </aside>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {hasDr ? (
          <>
            <div className="dv" onClick={closeDr} />{' '}
            <aside className={`dr ${fullCls ?? ''}`} role="dialog" aria-label={drTitle}>
              <div className="dr-head">
                <div className="top">
                  <span className="tag">{drTag}</span>{' '}
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Ampliar o restaurar el panel"
                      onClick={toggleFull}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
                      </svg>
                    </button>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Cerrar el panel"
                      onClick={closeDr}
                    >
                      <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <span className="pg-meta">
                  {'Ops › Carteras › '}
                  {drCrumb}
                </span>{' '}
                <h3>{drTitle}</h3> <span className="pg-meta">{drMeta}</span>
              </div>{' '}
              <div className="dr-body">
                <div className="vk-tt vk-in" data-vk-for="ca-dr" />{' '}
                <div
                  role="table"
                  aria-label="Detalle del alcance"
                  data-vk="ca-dr"
                  data-vk-name="Detalle del alcance"
                  data-vk-inline="1"
                  data-vk-h=".ca-th"
                >
                  <div className="ca-tr ca-th ca-dr">
                    <span>{drC1}</span>
                    <span className="n">{drC2}</span>
                    <span className="n">{drC3}</span>
                    <span className="n">{drC4}</span>
                  </div>{' '}
                  {(drRows ?? []).map((r: any, i100: number) => (
                    <button
                      key={i100}
                      className="ca-tr ca-dr"
                      type="button"
                      title={`Auditar ${r?.n ?? ''}`}
                      onClick={r?.pick}
                    >
                      <span>
                        <b>{r?.n}</b>
                        <span className="sub">{r?.sub}</span>
                      </span>
                      <span className="n">{r?.c2}</span>
                      <span className="n">{r?.c3}</span>
                      <span className={`n ${r?.c4Cls ?? ''}`}>{r?.c4}</span>
                    </button>
                  ))}
                </div>{' '}
                <span className="ca-nn">
                  {drNote}
                  {
                    ' Toca una fila para abrir su auditoría: posiciones, archivo de origen y quién la tocó.'
                  }
                </span>{' '}
                {drLink ? (
                  <div className="ca-act">
                    <a className="btn btn-secondary ca-b" href="/bpo/activos">
                      Ver la ficha en Datos › Activos
                    </a>
                  </div>
                ) : null}
              </div>
            </aside>
          </>
        ) : null}{' '}
        {xp?.open ? (
          <>
            <div className="xp-v" onClick={xp?.close} />{' '}
            <div
              className="xp"
              role="dialog"
              aria-modal="true"
              aria-label="Exportar cartolas en PDF"
            >
              <div className="xp-h">
                <h3>Exportar cartolas en PDF</h3>
                <span>
                  {xp?.per}
                  {' · cifras en CLP · datos de ejemplo'}
                </span>
                <button
                  className="icon-btn xp-x"
                  type="button"
                  aria-label="Cerrar"
                  onClick={xp?.close}
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                  </svg>
                </button>
              </div>{' '}
              <div className="xp-b">
                <div className="xp-sec">
                  <span className="xp-lb">Qué exportar</span>{' '}
                  <div className="xp-seg" role="group" aria-label="Modo de exportación">
                    {(xp?.modes ?? []).map((m: any, i101: number) => (
                      <button
                        key={i101}
                        className="xp-m"
                        type="button"
                        aria-pressed={m?.on}
                        onClick={m?.pick}
                      >
                        <b>{m?.t}</b>
                        <small>{m?.s}</small>
                      </button>
                    ))}
                  </div>
                </div>{' '}
                {xp?.isUno ? (
                  <div className="xp-sec">
                    <span className="xp-lb">Cartera</span>
                    <select className="xp-sel" aria-label="Cartera" onChange={xp?.setOne}>
                      {(xp?.oneOpts ?? []).map((o: any, i102: number) => (
                        <option key={i102} value={o?.v} data-sel={o?.sel || undefined}>
                          {o?.t}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}{' '}
                {xp?.isLote ? (
                  <div className="xp-sec">
                    <span className="xp-lb">
                      {'Arma el lote · '}
                      {xp?.nSel}
                      {' de '}
                      {xp?.nAll}
                      {' elegidas'}
                    </span>{' '}
                    <div className="xp-qk" role="group" aria-label="Selección rápida">
                      {(xp?.quick ?? []).map((k: any, i103: number) => (
                        <button key={i103} type="button" onClick={k?.go}>
                          {k?.t}
                        </button>
                      ))}
                    </div>{' '}
                    <input
                      className="xp-q"
                      type="search"
                      placeholder="Buscar cartera, cuenta o tipo"
                      aria-label="Buscar cartera"
                      value={xp?.q}
                      onChange={xp?.setQ}
                    />{' '}
                    <div className="xp-l">
                      {(xp?.list ?? []).map((o: any, i104: number) => (
                        <label key={i104} className={`xp-o ${o?.cls ?? ''}`}>
                          <input type="checkbox" checked={o?.on} onChange={o?.tog} />
                          <span>
                            {o?.t}
                            <small>{o?.s}</small>
                          </span>
                          <i>{o?.flag}</i>
                        </label>
                      ))}
                    </div>
                  </div>
                ) : null}{' '}
                {xp?.isAll ? (
                  <div className="xp-sum">
                    {'Se exportan las '}
                    {xp?.nAll}
                    {' carteras de la firma, una cartola por cartera. '}
                    {xp?.allNote}
                  </div>
                ) : null}{' '}
                {xp?.multi ? (
                  <div className="xp-sec">
                    <span className="xp-lb">Entrega</span>{' '}
                    <div className="xp-r" role="radiogroup" aria-label="Entrega">
                      <label>
                        <input type="radio" name="xp-out" checked={xp?.zip} onChange={xp?.setZip} />
                        Un PDF por cartera (.zip)
                      </label>
                      <label>
                        <input
                          type="radio"
                          name="xp-out"
                          checked={xp?.one}
                          onChange={xp?.setOneFile}
                        />
                        Un solo PDF combinado
                      </label>
                    </div>
                  </div>
                ) : null}{' '}
                <div className="xp-sum">{xp?.summary}</div>
              </div>{' '}
              <div className="xp-f">
                <span className="mini">{xp?.foot}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-ghost" type="button" onClick={xp?.close}>
                    Cancelar
                  </button>
                  <button
                    className="btn btn-accent"
                    type="button"
                    disabled={xp?.off}
                    onClick={xp?.go}
                  >
                    {xp?.cta}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}{' '}
        {hasToast ? (
          <div className="toast">
            <div className="snackbar">
              {toast}
              {hasUndo ? (
                <button type="button" onClick={undo}>
                  Deshacer
                </button>
              ) : null}
              {noUndo ? (
                <button type="button" onClick={closeToast}>
                  Cerrar
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}
