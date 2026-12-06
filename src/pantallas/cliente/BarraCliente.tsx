// Partes de la barra superior del cliente que antes eran texto fijo: búsqueda, pendientes y cuenta.
// Los datos salen de src/datos/vistas-barra.ts (firma activa). Las barras propias (Cubo, Cartola, Carteras, Ajustes,
// CuboOps, Posiciones, Head) reutilizan estas piezas.
import { gruposBusqueda, mensajesBarra, pendientesBarra, rotuloBusqueda, usuarioBarra } from '@/datos/vistas-barra'
import { DATOS } from '@/varenne/lectura'
import { DECISIONES_CIERRE, RESPUESTAS_PREGUNTAS, useMapa } from '@/comp/sesion'

import { FIRMAS, elegirFirma, firmaActiva } from '@/datos/firma-seleccion'

/** «Cambiar de organización»: las firmas que atiende varenne; elegir una guarda la firma activa y recarga. */
export function CambiarOrganizacion() {
  const activa = firmaActiva()
  return (
    <>
      <span className="gp-h gp-org" style={{ padding: '10px 14px 2px' }}>
        <b>Cambiar de organización</b>
      </span>
      {FIRMAS.map((f) => (
        <button
          key={f.id}
          className={`gp-s ${f.id === activa ? 'cur' : ''}`}
          type="button"
          role="menuitemradio"
          aria-checked={f.id === activa}
          data-firma={f.id}
          onClick={() => {
            if (f.id !== activa) elegirFirma(f.id)
          }}
        >
          <b>{f.nombre}</b>
          <span>{f.id === activa ? 'Activa · ' : ''}{`${f.familias} ${f.perimetro.plural}`}</span>
        </button>
      ))}
    </>
  )
}

export function ResultadosBusqueda() {
  return (
    <>
      {gruposBusqueda().map((g) => (
        <div key={g.grupo} style={{ display: 'contents' }}>
          <div className="gh">{g.grupo}</div>
          {g.resultados.map((r) => (
            <a key={r.titulo} className="gr" href={r.href} data-k={r.claves}>
              <b>{r.titulo}</b>
              <span>{r.detalle}</span>
            </a>
          ))}
        </div>
      ))}
      <div className="gnone" hidden>
        Sin resultados. Prueba con un cliente, una cuenta o un ISIN.
      </div>
      <div className="gres-f">{rotuloBusqueda()}</div>
    </>
  )
}

/** Búsqueda «Clientes + Mensajes» (barras de Gerencia: Cubo, Ajustes), de la firma activa. */
export function ResultadosClientesMensajes() {
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const m = mensajesBarra(respuestas)
  return (
    <>
      <div className="gh">Clientes</div>
      {DATOS.familias.slice(0, 5).map((f) => (
        <a key={f.id} className="gr" href="/cliente/crm" data-k={`clientes ${f.nombre.toLowerCase()}`}>
          <b>{f.nombre}</b>
          <span>Ficha en CRM</span>
        </a>
      ))}
      {m.canales.length > 0 && <div className="gh">Mensajes</div>}
      {m.canales.slice(0, 3).map((c) => (
        <a key={c.id} className="gr" href="/cliente/preguntas" data-k={`mensajes ${c.nombre.toLowerCase()}`}>
          <b>{c.nombre}</b>
          <span>{c.detalle}</span>
        </a>
      ))}
      <div className="gnone" hidden>
        Sin resultados. Prueba con un cliente o una pantalla.
      </div>
      <div className="gres-f">{rotuloBusqueda()}</div>
    </>
  )
}

/** Menú «Mensajes» de la barra: canales de la firma activa con preguntas sin responder. */
export function MenuMensajes() {
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const m = mensajesBarra(respuestas)
  const rotulo = m.cantidad === 0 ? 'Todo respondido' : `${m.cantidad} sin responder`
  return (
    <div className="gi gw">
      <button className="gl" type="button" aria-haspopup="menu" aria-expanded="false" aria-label={`Mensajes, ${rotulo.toLowerCase()}`}>
        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 5.5h12v8H9.5L6 16v-2.5H4z" />
        </svg>
        {m.cantidad > 0 && <span className="gb">{m.cantidad}</span>}
      </button>
      <div className="gp gp-R gp-w" role="menu">
        <span className="gp-h">
          <b>Mensajes</b>
          <em>{rotulo}</em>
        </span>
        <div className="gp-list">
          {m.canales.map((c) => (
            <span key={c.id} className="gp-s">
              <b>{c.nombre}</b>
              <span>{c.detalle}</span>
            </span>
          ))}
        </div>
        <a className="gp-cta" role="menuitem" href="/cliente/preguntas">
          Abrir Mensajes
        </a>
        <span className="gp-ft">{m.pie}</span>
      </div>
    </div>
  )
}

export function MenuPendientes() {
  const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
  const decisiones = useMapa(DECISIONES_CIERRE)
  const p = pendientesBarra({ respuestas, decisiones })
  return (
    <div className="gi gw">
      <button className="gl" type="button" aria-haspopup="menu" aria-expanded="false" aria-label={`Pendientes, ${p.cantidad} esperan tu respuesta`}>
        <svg className="pc-ic" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="6.5" />
          <path d="M10 6.5V10l2.2 1.6" />
        </svg>
        <span className="gb">{p.cantidad}</span>
      </button>
      <div className="gp gp-R gp-w" role="menu">
        <span className="gp-h">
          <b>Pendientes</b>
          <em>{p.cantidad} esperan tu respuesta</em>
        </span>
        <div className="gp-list">
          {p.items.map((i) => (
            <span key={i.titulo} className="gp-s">
              <b>{i.titulo}</b>
              <span>{i.detalle}</span>
            </span>
          ))}
        </div>
        <a className="gp-cta" role="menuitem" href="/cliente/clivalidar">
          Abrir Tickets
        </a>
        <span className="gp-ft">{p.pie}</span>
      </div>
    </div>
  )
}

/** Menú de la cuenta. `rol` se agrega al nombre («… · Gerencia») y `descripcion` reemplaza la línea de alcance. */
export function MenuCuenta({ rol, descripcion }: { rol?: string; descripcion?: string } = {}) {
  const u = usuarioBarra()
  const titulo = rol ? `${u.nombre} · ${rol}` : u.nombre
  return (
    <div className="gi gav">
      <button className="gl" type="button" aria-haspopup="menu" aria-expanded="false" aria-label={`${titulo} · menú de tu cuenta`}>
        <span className="gm">{u.iniciales}</span>
      </button>
      <div className="gp gp-R" role="menu">
        <div className="gp-top">
          <span className="gp-h">
            <b>{titulo}</b>
          </span>
          <span className="gp-d">{descripcion ?? `${u.funcion}. Ves el cierre y los datos de toda la firma.`}</span>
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
          <a className="gp-s" role="menuitem" href="/cliente/clisolic">
            <b>Ayuda</b>
            <span>Guías y contacto con el equipo de varenne.</span>
          </a>
          <CambiarOrganizacion />
          <button className="gp-s gp-out" type="button" role="menuitem" data-vk-logout="1">
            <b>Cerrar sesión</b>
          </button>
        </div>
      </div>
    </div>
  )
}
