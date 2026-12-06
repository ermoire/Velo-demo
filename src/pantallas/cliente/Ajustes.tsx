// Origen: Ajustes.dc.html (Ajustes). El cuerpo (secciones, acciones en sesión con Deshacer, temas) es el de
// src/comp/AjustesCuerpo.tsx, compartido con /bpo/ajustes. Aquí van la barra, el menú y los datos de la firma activa.
import AjustesCuerpo from '@/comp/AjustesCuerpo'
import EstilosPantalla from '@/comp/EstilosPantalla'
import MenuCliente, { MigasCliente, PaletaPantallas } from '@/comp/MenuCliente'
import { ResultadosClientesMensajes, MenuMensajes, MenuCuenta } from './BarraCliente'
import {
  CORREO_YO,
  CORTO_FIRMA,
  CUSTODIOS,
  DOMINIO,
  FAMILIAS,
  FIRMA_ID,
  NOMBRE_FIRMA,
  PERSONAS,
  PROVEEDOR_PRECIOS,
  YO,
} from './Ajustes.datos'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Ajustes.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]
const INICIOS = ['Según mi rol', 'Cierre de hoy', 'Visión general', 'Cartola 360']

export default function Ajustes() {
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell" data-brand="" style={{}}>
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
                <ResultadosClientesMensajes />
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
              <MenuMensajes />
            </div>
            <MenuCuenta rol="Gerencia" descripcion="Ves la firma completa y tus clientes." />
          </div>
        </div>{' '}
        <div className="pg" style={{ maxWidth: '1180px' }}>
          <div style={{ display: 'grid', gap: '6px' }}>
            <h1>Ajustes</h1>
            <div className="pg-meta">
              Tu cuenta, tu organización y las reglas con que opera el servicio. Lo personal se
              guarda solo; las políticas se proponen y se aprueban.
            </div>
          </div>{' '}
          <AjustesCuerpo
            lado="cliente"
            firmaId={FIRMA_ID}
            organizacion={CORTO_FIRMA}
            yo={{
              id: YO.id,
              nombre: YO.nombre,
              correo: CORREO_YO,
              rolTexto: 'Administración · toda la organización',
              firma: `${YO.nombre} · ${CORTO_FIRMA}`,
            }}
            inicios={INICIOS}
            personas={PERSONAS}
            dominio={DOMINIO}
            firmaAcuerdo={YO.nombre}
            familias={FAMILIAS}
            custodios={CUSTODIOS}
            proveedorPrecios={PROVEEDOR_PRECIOS}
            nombreLegal={`${NOMBRE_FIRMA} SpA`}
            dominioPortal={`clientes.${DOMINIO} · verificado`}
            remitente={`cartolas@${DOMINIO} · verificado`}
          />
        </div>
      </div>
    </>
  )
}
