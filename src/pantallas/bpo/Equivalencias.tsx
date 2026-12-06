// Origen: Equivalencias.dc.html (D4 · Datos · Equivalencias)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Equivalencias.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Equivalencias.logica'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { firmasVisibles, useClienteBpo } from '@/datos/cliente-bpo'
import { useAhora, useHistorial, useMapa, useSesion } from '@/comp/sesion'
import { CLAVES_EQ, EQ_CASOS, EQ_MANUALES, EQ_REGLAS } from './Equivalencias.datos'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Equivalencias.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Equivalencias(props: any) {
  const [cliente, elegirCliente] = useClienteBpo()
  const dec = useMapa(EQ_CASOS)
  const man = useMapa(EQ_MANUALES)
  const regDec = useMapa(EQ_REGLAS)
  const rolS = useSesion<'asis' | 'head'>('bpo.equivalencias.rol', 'asis')
  const ultimo = useHistorial().find((h) => h.clave !== undefined && CLAVES_EQ.includes(h.clave))
  const ahora = useAhora()
  const dc_ = useDC(Component, {
    ...props,
    firmas: firmasVisibles(cliente),
    elegirCliente,
    dec,
    man,
    regDec,
    rol: rolS.valor,
    setRol: rolS.set,
    ultimo,
    ahora,
  })
  const {
    ab,
    bosque,
    varias,
    cancelRej,
    clearF,
    close,
    cola,
    colaNone,
    d,
    doReject,
    drCls,
    excl,
    fCus,
    meta,
    custodios,
    fTipo,
    full,
    fullLbl,
    hasF,
    notFull,
    note,
    nw,
    open,
    q,
    rejOff,
    rejOpen,
    repo,
    repoNone,
    roles,
    setCus,
    setMot,
    setQ,
    setTipo,
    sum,
    sumSub,
    tCola,
    tExcl,
    tRepo,
    tabs,
    tiles,
    toggleFull,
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
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
              <svg className="gchev" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 8l4 4 4-4" />
              </svg>
            </label>
            <label className="gveil" htmlFor="gmt" aria-hidden="true" />
            <nav className="vk" aria-label="Menú principal">
              <div className="vk-list" style={{ '--y0': '697px' }}>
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
                  className="vk-r vk-c"
                  href="/bpo/carteras"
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
                  className="vk-r vk-c cur"
                  href="/bpo/equivalencias"
                  aria-current="page"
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
            {'Equipo › Datos › '}
            <b>Equivalencias</b>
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
                <div className="gres-f">Resultados · corte 30-11-2026</div>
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
                  <span className="gp-ft">Corte 30-11-2026</span>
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
        <div className="pg">
          <div className="page-head" style={{ alignItems: 'flex-end' }}>
            <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
              <h1>Equivalencias</h1>{' '}
              <div className="pg-meta">{meta}</div>
            </div>{' '}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary tk-sm" type="button" onClick={nw?.openF}>
                <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 4.5v11M4.5 10h11" />
                </svg>
                Nueva equivalencia
              </button>{' '}
              <SelectorClienteBpo className="eq-cli" />{' '}
              <span className="mini">Ver como</span>{' '}
              <div className="seg" role="group" aria-label="Ver como">
                {(roles ?? []).map((r: any, i154: number) => (
                  <button key={i154} type="button" aria-pressed={r?.on} onClick={r?.pick}>
                    {r?.lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>{' '}
          <div className="vk-fb-host" data-vk-fb-host="1" data-vk-fb-skip="dt cli" />{' '}
          <p className="ed-sum">
            {sum}
            <small>{sumSub}</small>
          </p>{' '}
          <div className="ed-tiles" role="group" aria-label="Estado de las equivalencias">
            {(tiles ?? []).map((t: any, i155: number) => (
              <button
                key={i155}
                className="eq-t"
                type="button"
                aria-pressed={t?.on}
                onClick={t?.pick}
              >
                <span className="k">
                  <i className={`sq ${t?.sq ?? ''}`} />
                  {t?.k}
                </span>
                <span className="v">{t?.v}</span>
                <span className="s">{t?.s}</span>
              </button>
            ))}
          </div>{' '}
          <p className="tk-note" style={{ marginTop: '-10px' }}>
            {'Desglose de la validación, no aditivo: A · activo '}
            {ab?.a}
            {' · B · portafolio o cuenta '}
            {ab?.b}
            {' · C · tipo de movimiento '}
            {ab?.c}. Un registro cuenta en cada tipo que lo afecta (ING-15).
          </p>{' '}
          {varias ? (
            <div className="eq-bosque" role="group" aria-label="Equivalencias por cliente">
              {(bosque ?? []).map((c: any) => (
                <button key={c?.id} className="eq-cl" type="button" onClick={c?.pick} title={`Ver solo ${c?.nombre}`}>
                  <b>{c?.nombre}</b>
                  <span className="v">
                    <i className={`sq ${c?.sq ?? ''}`} />
                    {c?.v}
                  </span>
                  <span className="s">{c?.s}</span>
                </button>
              ))}
            </div>
          ) : null}{' '}
          {note?.has ? (
            <div className="vnote ok">
              <span>
                <b>{note?.t}</b> {note?.d}
              </span>
              <a className="btn btn-secondary tk-sm" href="/bpo/gerencial">
                Ver en el monitor
              </a>
            </div>
          ) : null}{' '}
          <section className="eq-sec" aria-label="Equivalencias">
            <div className="fl-tabrow">
              <div className="tabs" role="tablist" aria-label="Vistas de equivalencias">
                {(tabs ?? []).map((t: any, i156: number) => (
                  <button
                    key={i156}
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
              </div>{' '}
              <div className="fl-fl" role="group" aria-label="Filtros">
                <label className="tk-search" style={{ height: '40px' }}>
                  <input
                    type="search"
                    placeholder="Buscar texto de origen o destino"
                    aria-label="Buscar texto de origen o destino"
                    value={q}
                    onChange={setQ}
                  />
                </label>{' '}
                <select className="mv-sel" aria-label="Custodio" value={fCus} onChange={setCus}>
                  <option value="all">Todos los custodios</option>
                  {(custodios ?? []).map((c: string) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>{' '}
                <select className="mv-sel" aria-label="Tipo" value={fTipo} onChange={setTipo}>
                  <option value="all">Todos los tipos</option>
                  <option value="asset">Activo</option>
                  <option value="account">Cuenta o portafolio</option>
                  <option value="transaction_type">Tipo de movimiento</option>
                  <option value="currency">Moneda</option>
                </select>{' '}
                {hasF ? (
                  <button className="mv-pill" type="button" onClick={clearF}>
                    Quitar filtros
                  </button>
                ) : null}
              </div>
            </div>{' '}
            {tCola ? (
              <>
                <p className="eq-lead" style={{ margin: '0' }}>
                  Cola de pendientes ordenada por cuántos registros bloquea cada texto. Cero
                  coincidencias abre «sin equivalencia»; dos o más, «ambigua», que bloquea. El
                  sistema nunca resuelve por parecido, prefijo ni la regla más reciente (R3).
                </p>{' '}
                <div className="vk-w" data-vk-w="eq-cola">
                  <div className="vk-tt" data-vk-for="eq-cola" />{' '}
                  <div
                    className="eqt"
                    style={{
                      '--cols':
                        (varias ? '110px ' : '') + '70px minmax(0,1.6fr) minmax(0,1.1fr) 150px 90px 90px 110px 210px 200px',
                      '--w': varias ? '1370px' : '1260px',
                    }}
                    role="table"
                    aria-label="Cola de pendientes"
                    data-vk="eq-cola"
                    data-vk-name="Equivalencias · cola de pendientes"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      {varias ? <span role="columnheader">Cliente</span> : null}
                      <span role="columnheader">Caso</span>
                      <span role="columnheader">Texto de origen</span>
                      <span role="columnheader">Custodio y fuente</span>
                      <span role="columnheader">Tipo</span>
                      <span role="columnheader" className="n">
                        Registros
                      </span>
                      <span role="columnheader" className="n">
                        Cartolas
                      </span>
                      <span role="columnheader" className="n">
                        Coincidencias
                      </span>
                      <span role="columnheader">Estado</span>
                      <span role="columnheader">Acción</span>
                    </div>{' '}
                    {(cola ?? []).map((r: any, i157: number) => (
                      <div
                        key={r?.gkey ?? i157}
                        className={`eqr ${r?.selCls ?? ''}`}
                        role="row"
                        style={{ minHeight: '72px' }}
                      >
                        {varias ? <span title={r?.firmaNombre}>{r?.firma}</span> : null}
                        <span>
                          <span className={`vnum ${r?.caseCls ?? ''}`}>{r?.caso}</span>
                        </span>{' '}
                        <span>
                          <span className="cm mono">{r?.key}</span>
                          <span className="sub" style={{ whiteSpace: 'normal' }}>
                            {r?.desc}
                          </span>
                        </span>{' '}
                        <span>
                          <span>{r?.cus}</span>
                          <span className="sub">{r?.info}</span>
                        </span>{' '}
                        <span className="muted">{r?.tLbl}</span>{' '}
                        <span className="n">{r?.regs}</span>
                        <span className="n">{r?.carts}</span>
                        <span className={`n ${r?.mCls ?? ''}`}>{r?.match}</span>{' '}
                        <span>
                          <span className={`chip ${r?.stCls ?? ''}`}>{r?.stLbl}</span>
                          <span className="sub">{r?.stSub}</span>
                        </span>{' '}
                        <span>
                          <button
                            className={`btn ${r?.btnCls ?? ''} tk-sm`}
                            type="button"
                            onClick={r?.open}
                          >
                            {r?.cta}
                          </button>
                        </span>
                      </div>
                    ))}{' '}
                    {colaNone ? (
                      <div className="fl-none2">
                        <span>Nada pendiente con estos filtros.</span>
                        <button className="btn btn-secondary tk-sm" type="button" onClick={clearF}>
                          Quitar filtros
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                <p className="tk-note">
                  Los registros afectados quedan «sin resolver» y nunca se publican. El lote no
                  falla: sigue procesando el resto (R4). Ninguna acción de esta cola deja una
                  equivalencia aprobada en el mismo paso (MOV-12).
                </p>
              </>
            ) : null}{' '}
            {tRepo ? (
              <>
                <p className="eq-lead" style={{ margin: '0' }}>
                  Repositorio de reglas. Cada regla tiene tipo, llave, destino, vigencia y quién la
                  propuso y aprobó. Corregir es crear una versión nueva que reemplaza a la anterior
                  desde una fecha; nada se edita ni se borra (R11).
                </p>{' '}
                <div className="vk-w" data-vk-w="eq-repo">
                  <div className="vk-tt" data-vk-for="eq-repo" />{' '}
                  <div
                    className="eqt"
                    style={{
                      '--cols':
                        (varias ? '110px ' : '') + '90px 150px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.4fr) 140px 150px 70px 90px 130px',
                      '--w': varias ? '1530px' : '1420px',
                    }}
                    role="table"
                    aria-label="Repositorio de equivalencias"
                    data-vk="eq-repo"
                    data-vk-name="Equivalencias · repositorio"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      {varias ? <span role="columnheader">Cliente</span> : null}
                      <span role="columnheader">Regla</span>
                      <span role="columnheader">Tipo</span>
                      <span role="columnheader">Texto de origen</span>
                      <span role="columnheader">Custodio y fuente</span>
                      <span role="columnheader">Destino</span>
                      <span role="columnheader">Origen</span>
                      <span role="columnheader">Vigencia</span>
                      <span role="columnheader" className="n">
                        Versión
                      </span>
                      <span role="columnheader" className="n">
                        Hechos 30 días
                      </span>
                      <span role="columnheader">Estado</span>
                    </div>{' '}
                    {(repo ?? []).map((r: any, i158: number) => (
                      <button
                        key={r?.gkey ?? i158}
                        className={`eqr ${r?.selCls ?? ''}`}
                        type="button"
                        role="row"
                        onClick={r?.open}
                      >
                        {varias ? <span title={r?.firmaNombre}>{r?.firma}</span> : null}
                        <span className="mono">{r?.id}</span>
                        <span className="muted">{r?.tLbl}</span>{' '}
                        <span>
                          <span className="cm mono">{r?.key}</span>
                          <span className="sub">{r?.desc}</span>
                        </span>{' '}
                        <span>
                          <span>{r?.cus}</span>
                          <span className="sub">{r?.feedS}</span>
                        </span>{' '}
                        <span style={{ whiteSpace: 'normal' }}>{r?.dest}</span>{' '}
                        <span className="muted">{r?.origin}</span>
                        <span className="muted">{r?.vig}</span>
                        <span className="n">v{r?.ver}</span>
                        <span className="n">{r?.facts}</span>{' '}
                        <span>
                          <span className={`chip ${r?.stCls ?? ''}`}>{r?.stLbl}</span>
                        </span>
                      </button>
                    ))}{' '}
                    {repoNone ? (
                      <div className="fl-none2">
                        <span>Ninguna regla coincide con la búsqueda y los filtros.</span>
                        <button className="btn btn-secondary tk-sm" type="button" onClick={clearF}>
                          Quitar filtros
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>{' '}
                <p className="tk-note">
                  Ninguna fila contiene identidad de un titular (R10). Las cuentas se muestran
                  enmascaradas. Origen «Package Andes Custodia v2»: regla reutilizada de una versión aprobada
                  del custodio; aplicarla no abre firmas nuevas (MAP-02 R16).
                </p>
              </>
            ) : null}{' '}
            {tExcl ? (
              <>
                <p className="eq-lead" style={{ margin: '0' }}>
                  Excluir es un hecho, no un filtro: cada registro dejado fuera queda con su motivo,
                  la regla o el parámetro que lo excluyó y su lote, y se cuenta en el resumen del
                  lote (R13).
                </p>{' '}
                <div className="vk-w" data-vk-w="eq-excl">
                  <div className="vk-tt" data-vk-for="eq-excl" />{' '}
                  <div
                    className="eqt"
                    style={{
                      '--cols': (varias ? '110px ' : '') + 'minmax(0,1.3fr) 120px minmax(0,1.6fr) 150px 150px 90px',
                      '--w': varias ? '1170px' : '1060px',
                    }}
                    role="table"
                    aria-label="Exclusiones"
                    data-vk="eq-excl"
                    data-vk-name="Equivalencias · exclusiones"
                    data-vk-h=".eqh"
                    data-vk-r=".eqr"
                  >
                    <div className="eqh" role="row">
                      {varias ? <span role="columnheader">Cliente</span> : null}
                      <span role="columnheader">Qué se excluyó</span>
                      <span role="columnheader">Custodio</span>
                      <span role="columnheader">Motivo</span>
                      <span role="columnheader">Regla o parámetro</span>
                      <span role="columnheader">Lote</span>
                      <span role="columnheader" className="n">
                        Registros
                      </span>
                    </div>{' '}
                    {(excl ?? []).map((x: any, i159: number) => (
                      <div key={x?.gkey ?? i159} className="eqr" role="row">
                        {varias ? <span title={x?.firmaNombre}>{x?.firma}</span> : null}
                        <span style={{ fontWeight: '500' }}>{x?.what}</span>
                        <span>{x?.cus}</span>
                        <span className="muted" style={{ whiteSpace: 'normal' }}>
                          {x?.why}
                        </span>
                        <span className="mono">{x?.rule}</span>
                        <span className="mono">{x?.lot}</span>
                        <span className="n">{x?.n}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </section>
        </div>{' '}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="q-cerrar" viewBox="0 0 20 20">
            <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
          </symbol>
          <symbol id="q-expandir" viewBox="0 0 20 20">
            <path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5" />
          </symbol>
          <symbol id="q-contraer" viewBox="0 0 20 20">
            <path d="M15.5 9H11V4.5M4.5 11H9v4.5M11 9l5-5M9 11l-5 5" />
          </symbol>
          <symbol id="q-ai" viewBox="0 0 20 20">
            <path d="M10 3.5l1.6 4.9 4.9 1.6-4.9 1.6L10 16.5l-1.6-4.9L3.5 10l4.9-1.6z" />
          </symbol>
          <symbol id="q-doc" viewBox="0 0 20 20">
            <path d="M5.5 3h6l3.5 3.5V17h-9.5z" />
            <path d="M11.5 3v3.5H15M8 10.5h5M8 13.5h5" />
          </symbol>
        </svg>{' '}
        {nw?.open ? (
          <>
            <div className="dv" onClick={nw?.close} />{' '}
            <aside className="dr has-foot" aria-label="Nueva equivalencia">
              <div className="dr-head">
                <div className="top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="tag" style={{ marginLeft: '0' }}>
                      {nw?.tag}
                    </span>
                    <span className={`chip ${nw?.chipC ?? ''}`}>{nw?.chipL}</span>
                  </div>{' '}
                  <button
                    className="icon-btn"
                    type="button"
                    onClick={nw?.close}
                    aria-label="Cerrar"
                    title="Cerrar · Esc"
                  >
                    <svg className="pc-ic">
                      <use href="#q-cerrar" />
                    </svg>
                  </button>
                </div>{' '}
                <h3>Nueva equivalencia</h3> <span className="pg-meta">{nw?.sub}</span>{' '}
                <div className="dr-acts">
                  {nw?.notQ ? (
                    <>
                      <button
                        className="btn btn-primary tk-sm"
                        type="button"
                        onClick={nw?.submit}
                        disabled={nw?.off}
                      >
                        Proponer para aprobación
                      </button>
                      <button className="btn btn-ghost tk-sm" type="button" onClick={nw?.close}>
                        Cancelar
                      </button>
                    </>
                  ) : null}
                  {nw?.isQ ? (
                    <>
                      {(nw?.qActs ?? []).map((a: any, i160: number) => (
                        <button
                          key={i160}
                          className={`btn ${a?.cls ?? ''} tk-sm`}
                          type="button"
                          onClick={a?.go}
                          disabled={a?.off}
                          title={a?.tip}
                        >
                          {a?.lbl}
                        </button>
                      ))}
                    </>
                  ) : null}
                  <span className="mini">{nw?.foot}</span>
                </div>
              </div>{' '}
              <div className="dr-body">
                <div className="mf">
                  {nw?.fromCase ? (
                    <div className="vnote">
                      <span>
                        <b>
                          {'Viene del caso '}
                          {nw?.caseRef}.
                        </b>
                        {' Dejamos llenos los datos del archivo del custodio; revisa y completa.'}
                      </span>
                    </div>
                  ) : null}{' '}
                  {nw?.isQ ? (
                    <div className="mf-q">
                      <span className="mini">{nw?.q?.regs}</span>{' '}
                      {nw?.q?.hasSug ? <b>{nw?.q?.sug}</b> : null} <span>{nw?.q?.expl}</span>{' '}
                      {nw?.q?.hasM ? (
                        <>
                          <b>{nw?.q?.mTit}</b>
                          {(nw?.q?.matches ?? []).map((m: any, i161: number) => (
                            <span key={i161} className="mini">
                              {'· '}
                              {m?.t}
                              {' · '}
                              {m?.at}
                            </span>
                          ))}
                        </>
                      ) : null}{' '}
                      {nw?.q?.isAlta ? <span className="mini">{nw?.q?.altaTxt}</span> : null}{' '}
                      {nw?.hasWho ? (
                        <span className="mf-who">
                          <b>Quién decide:</b> {nw?.who}
                        </span>
                      ) : null}
                    </div>
                  ) : null}{' '}
                  <div className="mf-f">
                    <span className="mf-l">Tipo de equivalencia</span>
                    <div className="mf-chips">
                      {(nw?.types ?? []).map((t: any, i162: number) => (
                        <button
                          key={i162}
                          type="button"
                          aria-pressed={t?.on}
                          onClick={t?.pick}
                          disabled={nw?.ro}
                        >
                          {t?.l}
                        </button>
                      ))}
                    </div>
                  </div>{' '}
                  <div className="mf-g">
                    {nw?.varias ? (
                      <div className="mf-f">
                        <label className="mf-l" htmlFor="nw-firma">
                          Cliente
                        </label>
                        <select
                          id="nw-firma"
                          className="mf-in"
                          disabled={nw?.ro || nw?.isQ || !!nw?.f?.corrige}
                          value={nw?.f?.firmaId}
                          onChange={nw?.setFirma}
                        >
                          {(nw?.firmaOpts ?? []).map((o: any) => (
                            <option key={o?.v} value={o?.v}>
                              {o?.l}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                    <div className="mf-f">
                      <label className="mf-l" htmlFor="nw-cus">
                        Custodio o fuente
                      </label>
                      <select
                        id="nw-cus"
                        className="mf-in"
                        disabled={nw?.ro}
                        value={(nw?.cusOpts ?? []).find((o: any) => o?.sel)?.v ?? ''}
                        onChange={nw?.setCus}
                      >
                        {(nw?.cusOpts ?? []).map((o: any, i163: number) => (
                          <option key={i163} value={o?.v} data-sel={o?.sel || undefined}>
                            {o?.v}
                          </option>
                        ))}
                      </select>
                    </div>{' '}
                    <div className="mf-f">
                      <label className="mf-l" htmlFor="nw-key">
                        {nw?.keyL}
                      </label>
                      <input
                        id="nw-key"
                        className="mf-in mono"
                        type="text"
                        readOnly={nw?.ro}
                        placeholder={nw?.keyPh}
                        value={nw?.f?.key}
                        onChange={nw?.setKey}
                      />
                    </div>{' '}
                    <div className="mf-f mf-w">
                      <label className="mf-l" htmlFor="nw-desc">
                        Texto o glosa del archivo
                      </label>
                      <input
                        id="nw-desc"
                        className="mf-in"
                        type="text"
                        readOnly={nw?.ro}
                        placeholder="Ej.: ABONO X29 REF 5521-09"
                        value={nw?.f?.desc}
                        onChange={nw?.setDesc}
                      />
                    </div>{' '}
                    <div className="mf-f">
                      <label className="mf-l" htmlFor="nw-dst">
                        {nw?.dstL}
                      </label>
                      <select id="nw-dst" className="mf-in" disabled={nw?.ro} onChange={nw?.setDst}>
                        {(nw?.dstOpts ?? []).map((o: any, i164: number) => (
                          <option key={i164} value={o?.v} data-sel={o?.sel || undefined}>
                            {o?.v}
                          </option>
                        ))}
                      </select>
                    </div>{' '}
                    {nw?.isTx ? (
                      <div className="mf-f">
                        <label className="mf-l" htmlFor="nw-sg">
                          Signo
                        </label>
                        <select
                          id="nw-sg"
                          className="mf-in"
                          disabled={nw?.ro}
                          onChange={nw?.setSign}
                        >
                          {(nw?.signOpts ?? []).map((o: any, i165: number) => (
                            <option key={i165} value={o?.v} data-sel={o?.sel || undefined}>
                              {o?.l}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}{' '}
                    <div className="mf-f">
                      <label className="mf-l" htmlFor="nw-vig">
                        Vigente desde
                      </label>
                      <input
                        id="nw-vig"
                        className="mf-in"
                        type="date"
                        readOnly={nw?.ro}
                        value={nw?.f?.vig}
                        onChange={nw?.setVig}
                      />
                    </div>{' '}
                    <div className="mf-f">
                      <label className="mf-l" htmlFor="nw-sc">
                        Alcance
                      </label>
                      <select
                        id="nw-sc"
                        className="mf-in"
                        disabled={nw?.ro}
                        onChange={nw?.setScope}
                      >
                        {(nw?.scopeOpts ?? []).map((o: any, i166: number) => (
                          <option key={i166} value={o?.v} data-sel={o?.sel || undefined}>
                            {o?.v}
                          </option>
                        ))}
                      </select>
                    </div>{' '}
                    <div className="mf-f mf-w">
                      <label className="mf-l" htmlFor="nw-ev">
                        Evidencia
                      </label>
                      <input
                        id="nw-ev"
                        className="mf-in"
                        type="text"
                        readOnly={nw?.ro}
                        placeholder="Línea del archivo, correo del custodio o documento"
                        value={nw?.f?.ev}
                        onChange={nw?.setEv}
                      />
                    </div>{' '}
                    <div className="mf-f mf-w">
                      <label className="mf-l" htmlFor="nw-mo">
                        Motivo
                      </label>
                      <textarea
                        id="nw-mo"
                        className="mf-in mf-ta"
                        rows={2}
                        readOnly={nw?.ro}
                        placeholder="Por qué se crea y qué casos resuelve"
                        value={nw?.f?.mot}
                        onChange={nw?.setMot}
                      />
                    </div>
                  </div>{' '}
                  <div className="mf-prev">
                    <span className="mf-l">Así queda la regla</span>
                    <b>{nw?.sentence}</b>
                    <span className="mini">{nw?.check}</span>
                  </div>{' '}
                  {nw?.isQ ? (
                    <div className="mf-prev">
                      <span className="mf-l">Registros que resuelve</span>{' '}
                      {(nw?.q?.rows ?? []).map((r: any, i167: number) => (
                        <div key={i167} className="mf-qr">
                          <span>{r?.f}</span>
                          <span>{r?.acc}</span>
                          <span className="n">{r?.amt}</span>
                          <span className="mini">{r?.src}</span>
                        </div>
                      ))}{' '}
                      <span className="mini">{nw?.q?.imp}</span>
                    </div>
                  ) : null}{' '}
                  {nw?.qRej ? (
                    <div className="mf-f mf-w">
                      <label className="mf-l" htmlFor="nw-rj">
                        Motivo del rechazo (mínimo 10 caracteres)
                      </label>
                      <textarea
                        id="nw-rj"
                        className="mf-in mf-ta"
                        rows={2}
                        value={nw?.qMot}
                        onChange={nw?.setQMot}
                      />
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-primary tk-sm"
                          type="button"
                          onClick={nw?.qRejGo}
                          disabled={nw?.qRejOff}
                        >
                          Confirmar rechazo
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </aside>
          </>
        ) : null}{' '}
        {open ? (
          <>
            <div className="dv" onClick={close} />{' '}
            <aside className={`dr has-foot ${drCls ?? ''}`} aria-label="Detalle de la equivalencia">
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
                    <span className="tag" style={{ marginLeft: '0' }}>
                      {d?.tag}
                    </span>
                    <span className={`chip ${d?.stCls ?? ''}`}>{d?.stLbl}</span>
                    <span className="mini mono">{d?.auth}</span>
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
                          <use href="#q-contraer" />
                        </svg>
                      ) : null}
                      {notFull ? (
                        <svg className="pc-ic">
                          <use href="#q-expandir" />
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
                        <use href="#q-cerrar" />
                      </svg>
                    </button>
                  </div>
                </div>{' '}
                <h3>{d?.title}</h3> <span className="pg-meta">{d?.meta}</span>{' '}
                <div className="dr-acts">
                  {(d?.acts ?? []).map((a: any, i168: number) => (
                    <button
                      key={i168}
                      className={`btn ${a?.cls ?? ''} tk-sm`}
                      type="button"
                      onClick={a?.go}
                      disabled={a?.off}
                      title={a?.tip}
                    >
                      {a?.lbl}
                    </button>
                  ))}{' '}
                  <span className="mini">{d?.footNote}</span>
                </div>
              </div>{' '}
              <div className="dr-body">
                <div className="fl-dg">
                  <section className="fl-bk">
                    <div className="fl-bt">Texto de origen</div>{' '}
                    <div className="fl-kv">
                      <span>Texto</span>
                      <b className="mono">{d?.key}</b>
                      <span>Descripción del custodio</span>
                      <b>{d?.desc}</b>
                      <span>Custodio y fuente</span>
                      <b>{d?.feed}</b>
                      <span>Tipo de información</span>
                      <b>{d?.info}</b>
                      <span>Columnas de la llave</span>
                      <b>{d?.keyCols}</b>
                      <span>Moneda de origen</span>
                      <b>{d?.ccy}</b>
                    </div>
                  </section>{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">
                      Llave de resolución<small>R2 · única, vigente y aprobada</small>
                    </div>{' '}
                    <div className="fl-kv">
                      <span>Organización</span>
                      <b>Fuenzalida · BPO varenne</b>
                      <span>Fuente</span>
                      <b>{d?.feed}</b>
                      <span>Tipo de equivalencia</span>
                      <b className="mono">{d?.type}</b>
                      <span>Valor de origen</span>
                      <b className="mono">{d?.key}</b>
                      <span>Coincidencias vigentes</span>
                      <b className={d?.mCls}>{d?.matchTxt}</b>
                    </div>{' '}
                    {d?.hasMatches ? (
                      <>
                        <ul className="vhist">
                          {(d?.matches ?? []).map((m: any, i169: number) => (
                            <li key={i169}>
                              <i />
                              <span>{m?.t}</span>
                              <span>{m?.at}</span>
                            </li>
                          ))}
                        </ul>
                        <span className="mini">
                          La ambigüedad es un defecto de configuración, no una elección del sistema:
                          se cierra reemplazando una de las reglas (R5).
                        </span>
                      </>
                    ) : null}
                  </section>{' '}
                  {d?.isRule ? (
                    <section className="fl-bk full">
                      <div className="fl-bt">
                        Destino y efectos<small>{d?.effSub}</small>
                      </div>{' '}
                      <p className="cn-gl">{d?.sentence}</p>{' '}
                      <div className="vkv">
                        {(d?.eff ?? []).map((e: any, i170: number) => (
                          <div key={i170}>
                            <span className="k">{e?.k}</span>
                            <span className="v">{e?.v}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}{' '}
                  {d?.hasHechos ? (
                    <section className="fl-bk full" id="eq-hechos" data-vk-fr="1">
                      <div className="fl-bt">
                        Hechos que resolvió<small>{d?.hechosSub}</small>
                      </div>
                      {d?.hechosNone ? (
                        <p className="eq-lead" style={{ margin: 0 }}>
                          Ningún movimiento del corte se resolvió con esta regla. Una corrida pasada se
                          explica siempre con la regla vigente ese día.
                        </p>
                      ) : (
                        <div className="vk-w" data-vk-w="eq-hechos">
                          <div className="vk-tt" data-vk-for="eq-hechos" />
                          <div
                            className="eqt dense"
                            style={{
                              '--cols': '110px 110px minmax(0,1fr) 150px minmax(0,1.4fr) 120px',
                              '--w': '800px',
                            }}
                            role="table"
                            aria-label="Hechos que resolvió"
                            data-vk="eq-hechos"
                            data-vk-name={`Hechos resueltos con ${d?.key ?? ''}`}
                            data-vk-h=".eqh"
                            data-vk-r=".eqr"
                            data-vk-inline="1"
                          >
                            <div className="eqh" role="row">
                              <span role="columnheader">Fecha</span>
                              <span role="columnheader">Cartola</span>
                              <span role="columnheader">Cliente</span>
                              <span role="columnheader" className="n">
                                Importe
                              </span>
                              <span role="columnheader">Movimiento</span>
                              <span role="columnheader">Estado</span>
                            </div>
                            {(d?.hechos ?? []).map((x: any, i: number) => (
                              <div className="eqr" role="row" key={i}>
                                <span className="n">{x?.f}</span>
                                <span className="mono">{x?.acc}</span>
                                <span>{x?.cli}</span>
                                <span className="n">{x?.amt}</span>
                                <span className="muted">{x?.src}</span>
                                <span>
                                  <span className={`chip ${x?.st === 'Confirmado' ? 'c-ok' : 'c-wait'}`}>
                                    {x?.st}
                                  </span>
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </section>
                  ) : null}{' '}
                  {d?.isQueue ? (
                    <>
                      <section className="fl-bk full" data-vk-fr="1">
                        <div className="fl-bt">
                          Registros afectados
                          <small>
                            quedan sin resolver y no se publican hasta que haya una regla aprobada
                          </small>
                        </div>{' '}
                        <div className="vk-w" data-vk-w="eq-regs">
                          <div className="vk-tt" data-vk-for="eq-regs" />{' '}
                          <div
                            className="eqt dense"
                            style={{
                              '--cols': '110px 110px minmax(0,1.2fr) 140px 130px 120px',
                              '--w': '760px',
                            }}
                            role="table"
                            aria-label="Registros afectados"
                            data-vk="eq-regs"
                            data-vk-name={`Registros afectados ${d?.key ?? ''}`}
                            data-vk-h=".eqh"
                            data-vk-r=".eqr"
                            data-vk-inline="1"
                          >
                            <div className="eqh" role="row">
                              <span role="columnheader">Fecha</span>
                              <span role="columnheader">Cartola</span>
                              <span role="columnheader">Cliente</span>
                              <span role="columnheader" className="n">
                                Importe o cantidad
                              </span>
                              <span role="columnheader">Archivo</span>
                              <span role="columnheader">Estado</span>
                            </div>{' '}
                            {(d?.rows ?? []).map((x: any, i171: number) => (
                              <div key={i171} className="eqr" role="row">
                                <span className="n">{x?.f}</span>
                                <span className="mono">{x?.acc}</span>
                                <span>{x?.cli}</span>
                                <span className="n">{x?.amt}</span>
                                <span className="muted">{x?.src}</span>
                                <span>
                                  <span className={`chip ${x?.stCls ?? ''}`}>{x?.st}</span>
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>{' '}
                      {d?.hasSug ? (
                        <div className="vai">
                          <span className="vdraft">
                            <svg className="pc-ic">
                              <use href="#q-ai" />
                            </svg>
                            {'Sugerencia del modelo · '}
                            {d?.sug?.model}
                          </span>
                          <b>
                            {d?.sug?.lbl}
                            {' · certeza '}
                            {d?.sug?.band}, sin calibrar
                          </b>
                          <span style={{ font: '400 13px/1.5 var(--font-sans)' }}>
                            {d?.sug?.expl}
                          </span>
                          <span className="mini">
                            Es una propuesta: no escribe ninguna regla, no aprueba y no activa (R14,
                            regla 37). La certeza no aprueba nada.
                          </span>
                        </div>
                      ) : null}{' '}
                      {d?.hasCands ? (
                        <section className="fl-bk">
                          <div className="fl-bt">
                            Maestro y candidatos
                            <small>identificador exacto, alias y listing; nunca por parecido</small>
                          </div>
                          <p className="eq-lead" style={{ margin: '0' }}>
                            {d?.cands}
                          </p>
                        </section>
                      ) : null}{' '}
                      {d?.hasProp ? (
                        <section className="fl-bk full">
                          <div className="fl-bt">
                            {d?.propT}
                            <small>{d?.propSub}</small>
                          </div>{' '}
                          <p className="cn-gl">{d?.sentence}</p>{' '}
                          <div className="vkv">
                            {(d?.eff ?? []).map((e: any, i172: number) => (
                              <div key={i172}>
                                <span className="k">{e?.k}</span>
                                <span className="v">{e?.v}</span>
                              </div>
                            ))}
                          </div>{' '}
                          <span className="mini">{d?.propNote}</span>
                        </section>
                      ) : null}{' '}
                      <section className="fl-bk">
                        <div className="fl-bt">
                          Vista previa de impacto
                          <small>
                            MAP-02 R12 · el impacto ordena la revisión, no aprueba nada (R14)
                          </small>
                        </div>{' '}
                        <div className="vkv">
                          {(d?.imp ?? []).map((b: any, i173: number) => (
                            <div key={i173}>
                              <span className="k">{b?.k}</span>
                              <span className="v">{b?.v}</span>
                            </div>
                          ))}
                        </div>{' '}
                        <span className="mini">{d?.impNote}</span>
                      </section>
                    </>
                  ) : null}{' '}
                  <section className="fl-bk">
                    <div className="fl-bt">
                      Historial y cuatro ojos<small>append-only · regla 28</small>
                    </div>
                    <ul className="vhist">
                      {(d?.hist ?? []).map((h: any, i174: number) => (
                        <li key={i174}>
                          <i />
                          <span>{h?.t}</span>
                          <span>{h?.at}</span>
                        </li>
                      ))}
                    </ul>
                  </section>{' '}
                  {rejOpen ? (
                    <section className="fl-bk full">
                      <div className="fl-bt">Rechazar con motivo</div>
                      <div className="field">
                        <label htmlFor="eq-mot">
                          Motivo (10 caracteres o más; queda en la regla y se audita)
                        </label>
                        <textarea
                          id="eq-mot"
                          className="input"
                          rows={3}
                          style={{ height: 'auto', padding: '12px 16px' }}
                          placeholder="Ej.: la glosa coincide con una instrucción de aporte registrada por la firma"
                          onChange={setMot}
                        />
                      </div>{' '}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary tk-sm"
                          type="button"
                          onClick={doReject}
                          disabled={rejOff}
                        >
                          Confirmar rechazo
                        </button>
                        <button className="btn btn-ghost" type="button" onClick={cancelRej}>
                          Cancelar
                        </button>
                      </div>
                    </section>
                  ) : null}
                </div>
              </div>
            </aside>
          </>
        ) : null}
      </div>
    </>
  )
}
