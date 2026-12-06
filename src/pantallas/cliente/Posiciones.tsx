// Origen: Posiciones.dc.html (O4 · Operación · Cartolas · Posiciones)
// Generado por scripts/convertir-dc.mjs; el cuerpo, compartido con /bpo/posiciones, está en src/comp/PosicionesCuerpo.tsx
import EstilosPantalla from '@/comp/EstilosPantalla'
import PosicionesCuerpo from '@/comp/PosicionesCuerpo'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Posiciones.css?inline'
import cssCuerpo from '@/comp/PosicionesCuerpo.css?inline'
import cssEstructura from '@/comp/EstructuraPosiciones.css?inline'
import EstructuraPosiciones, { type FirmaEstructura } from '@/comp/EstructuraPosiciones'
import datos, { FIRMA_ACTIVA } from '@/datos/firma-activa'
import { estructuraDeFirma } from '@/datos/estructura-archivo'
import { firmaCatalogo } from '@/datos/firma-seleccion'
import { USUARIO_ID } from '@/datos/vistas-barra'

const hojas = [hVkTokens, hVkComponents, hVelo]
const cssPantalla = css + cssCuerpo + cssEstructura
// La firma activa con su estructura ADR-058 (el cliente solo ve la suya).
const FIRMA: FirmaEstructura[] = [{ id: FIRMA_ACTIVA, nombre: firmaCatalogo(FIRMA_ACTIVA)?.nombre ?? datos.firma.nombre, datos, estructura: estructuraDeFirma(FIRMA_ACTIVA) }]

export default function Posiciones() {
  return (
    <>
      <EstilosPantalla hojas={hojas} css={cssPantalla} />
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
                  <path d="M13 13l4 4" />
                </svg>
              </label>
              <input
                id="gq"
                className="gq"
                type="search"
                placeholder="Buscar cliente, cuenta, activo o movimiento"
                autoComplete="off"
                aria-label="Buscar cliente, cuenta, activo o movimiento"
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
                  Escribe un cliente, una cuenta, un activo o un movimiento. Toca el ícono y empieza
                  a teclear.
                </span>
              </div>
              <div className="gres" role="listbox" aria-label="Resultados">
                <PaletaPantallas />
                <div className="gh">Clientes</div>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Altamira</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Cifuentes</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Donoso</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Garcés</b>
                  <span>Cartera</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="clientes">
                  <b>Familia Beltrán</b>
                  <span>Cartera</span>
                </a>
                <div className="gh">Cuentas</div>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-013</b>
                  <span>Familia Donoso · cierre de noviembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-009</b>
                  <span>Familia Cifuentes · cierre de noviembre</span>
                </a>
                <a className="gr" href="/cliente/main" data-k="cuentas">
                  <b>CTA-005</b>
                  <span>Familia Beltrán · cierre de noviembre</span>
                </a>
                <a className="gr" href="/cliente/carteras" data-k="cuentas">
                  <b>CTA-002</b>
                  <span>Altamira · Largo plazo</span>
                </a>
                <div className="gh">Activos</div>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Bono Tesorería UF 2030</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo privado infraestructura</b>
                  <span>Ficha del activo</span>
                </a>
                <a className="gr" href="/cliente/activos" data-k="activos">
                  <b>Fondo de inversión rentas inmobiliarias</b>
                  <span>Ficha del activo</span>
                </a>
                <div className="gh">Movimientos</div>
                <a className="gr" href="/cliente/movimientos" data-k="movimientos">
                  <b>Transferencias entre custodios</b>
                  <span>Por clasificar</span>
                </a>
                <a className="gr" href="/cliente/movimientos" data-k="movimientos">
                  <b>Comisiones</b>
                  <span>Por clasificar</span>
                </a>
                <div className="gh">Tickets</div>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>INC-20261202-0011 · ¿El abono del 27-11 es un aporte del titular?</b>
                  <span>Familia Beltrán · esperamos tu respuesta</span>
                </a>
                <a className="gr" href="/cliente/clivalidar" data-k="por validar">
                  <b>INC-20261201-0012 · ¿Qué es el abono «ABONO VARIOS REF 4471»?</b>
                  <span>Familia Donoso · esperamos tu respuesta</span>
                </a>
                <div className="gh">Solicitudes</div>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>INC-20261202-0013 · Cartola de movimientos de noviembre de Puerto Valores</b>
                  <span>Dato · esperamos tu respuesta</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>INC-20261128-0014 · ¿El dividendo de Minera Cumbre se reinvirtió?</b>
                  <span>Pregunta · en revisión</span>
                </a>
                <a className="gr" href="/cliente/clisolic" data-k="solicitudes">
                  <b>INC-20261120-0015 · Cambio de custodio de la Familia Garcés</b>
                  <span>Pregunta · resuelta</span>
                </a>
                <div className="gnone" hidden>
                  Sin resultados. Prueba con un cliente, una cuenta o un ISIN.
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
                  aria-label="Pendientes, 3 esperan tu respuesta"
                >
                  <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="6.5" />
                    <path d="M10 6.5V10l2.2 1.6" />
                  </svg>
                  <span className="gb">3</span>
                </button>
                <div className="gp gp-R gp-w" role="menu">
                  <span className="gp-h">
                    <b>Pendientes</b>
                    <em>3 esperan tu respuesta</em>
                  </span>
                  <div className="gp-list">
                    <span className="gp-s">
                      <b>Familia Donoso</b>
                      <span>Pregunta de varenne · esperamos tu respuesta</span>
                    </span>
                    <span className="gp-s">
                      <b>Familia Beltrán</b>
                      <span>Pregunta de varenne · esperamos tu respuesta</span>
                    </span>
                    <span className="gp-s">
                      <b>INC-20261202-0013 · Cartola de Puerto Valores</b>
                      <span>varenne espera tu respuesta desde el 02-12-2026</span>
                    </span>
                  </div>
                  <a className="gp-cta" role="menuitem" href="/cliente/clivalidar">
                    Abrir Tickets
                  </a>
                  <span className="gp-ft">Datos al corte 30-11-2026</span>
                </div>
              </div>
            </div>
            <div className="gi gav">
              <button
                className="gl"
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label="Carla Ibáñez · Banquera · menú de tu cuenta"
              >
                <span className="gm">CI</span>
              </button>
              <div className="gp gp-R" role="menu">
                <div className="gp-top">
                  <span className="gp-h">
                    <b>Carla Ibáñez · Banquera</b>
                  </span>
                  <span className="gp-d">
                    Ves el cierre y los datos de toda la firma.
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
                  <button className="gp-s gp-out" type="button" role="menuitem" data-vk-logout="1">
                    <b>Cerrar sesión</b>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>{' '}
        <div className="pg">
          <PosicionesCuerpo lado="cliente" estructura={<EstructuraPosiciones lado="cliente" firmas={FIRMA} elegida={FIRMA_ACTIVA} personaId={USUARIO_ID} />} />
        </div>
      </div>
    </>
  )
}
