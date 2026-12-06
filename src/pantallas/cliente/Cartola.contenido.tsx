// Contenido de la Cartola 360: todo sale de src/datos/vistas-cartola-cliente.ts (lecturas del conjunto de Quillay).
// Ningún bloque calcula: busca, ordena y formatea lo que ya viene armado.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import DialogoAccion from '@/comp/DialogoAccion'
import EstadoAccion from '@/comp/EstadoAccion'
import { CIERRES_PUBLICADOS, CLAVE_CARTERAS_FAVORITAS, ENVIOS_CARTOLA, deFirma, haceCuanto, idEnFirma, idsDeFirma, useAhora, useMapa, useSesion } from '@/comp/sesion'
import { firmaActiva } from '@/datos/firma-seleccion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { snapshot } from '@/varenne/lectura'
import {
  CLAVE_SEL_CARTOLA,
  VISTAS_CARTOLA,
  errorEnvio,
  errorNombreVista,
  familiaDeAlcance,
  formatosEnvio,
  opcionesFavoritas,
  siguienteVista,
  vistaActiva,
  vistasOrdenadas,
  type FormEnvio,
} from './Cartola.acciones'
import {
  SEL_INICIAL,
  SIN_DATO,
  cifra,
  normalizar,
  opcionesAlcance,
  opcionesMoneda,
  opcionesVentana,
  vistaCartola,
  type Kpi,
  type SelCartola,
} from '@/datos/vistas-cartola-cliente'
import { etiquetaMoneda, fecha, mesCorto, monto, numero, plural } from '@/varenne/formato'
import { BarrasContribucion, BarrasLiquidez, CurvaCaida, FlujosEsperados, RentaFijaBloque } from '@/comp/GraficosRendimiento'
import { CORTE as CORTE_CARTOLA } from '@/datos/vistas'
import { posicionesDe } from '@/varenne/lectura'
import { BarraApilada, BarrasConSigno, BarrasMensuales, BarrasPeso, LineaAcumulada, LineaPatrimonio, PuenteBarras, intensidad, mayorAbsoluto } from './Cartola.graficos'
import {
  acumulada,
  capitalSerie,
  celdaMonto,
  composicionReferencia,
  conReferencia,
  escalaPista,
  nombreRefElegida,
  exposicionEfectiva,
  opcionesReferencia,
  pesoPorEmisor,
  politicaPorClase,
  resumenDe,
  senalesExtra,
  tituloAcumulada,
  totalAlternativos,
  totalesPosiciones,
  visible,
  type SelPantalla,
} from './Cartola.logica'

const SECCIONES: [string, string][] = [
  ['Resumen', 's-res'],
  ['Patrimonio', 's-evo'],
  ['Rentabilidad', 's-ren'],
  ['Composición', 's-com'],
  ['Atribución', 's-atr'],
  ['Riesgo y liquidez', 's-rie'],
  ['Flujos y renta fija', 's-fl'],
  ['Alternativos y costos', 's-alt'],
  ['Posiciones', 's-pos'],
  ['Señales y calidad', 's-sig'],
]

const irA = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function Tarjeta({ id, ancho, titulo, sub, derecha, children }: { id: string; ancho: string; titulo: string; sub?: string; derecha?: ReactNode; children: ReactNode }) {
  return (
    <section className={`x-card ${ancho}`} id={id} aria-labelledby={`${id}-t`}>
      <div className="x-h">
        <div>
          <h2 id={`${id}-t`}>{titulo}</h2>
          {sub ? <div className="x-s">{sub}</div> : null}
        </div>
        {derecha}
      </div>
      {children}
    </section>
  )
}

/** Bloque cuya cifra no existe en el ejemplo: lo dice y explica por qué. */
function BloqueSinDato({ id, ancho, titulo, sub, motivo }: { id: string; ancho: string; titulo: string; sub: string; motivo: string }) {
  return (
    <Tarjeta id={id} ancho={ancho} titulo={titulo} sub={sub}>
      <p className="sd-b">
        <b>Sin cierres</b>
        <span>{motivo}</span>
      </p>
    </Tarjeta>
  )
}

const celdaKpi = (k: Kpi, clase: string, esKp: boolean): ReactNode => (
  <div className={esKp ? 'k' : 'k2'} key={k.l}>
    <span className="l">{k.l}</span>
    <b className={`${clase}${k.v === SIN_DATO ? ' sd' : ''}`}>
      {visible(k.v)}
      {k.u ? <small>{k.u}</small> : null}
    </b>
    <span className="s">{k.s}</span>
  </div>
)

const COLORES_ESTADO = { ok: 'var(--p-st-ok)', aviso: 'var(--p-st-warn)', neutro: 'var(--p-d-5)' } as const

const FIRMA = firmaActiva()
const SEL_PANTALLA: SelPantalla = { ...SEL_INICIAL, referencia: '', transparencia: false }
const FORM_ENVIO: FormEnvio = { correo: '', mensaje: '', pdf: true, excel: false }

export default function CartolaContenido() {
  // La selección de filtros persiste en la sesión: al volver a la cartola sigue el mismo alcance.
  const { valor: sel, set: setSel } = useSesion<SelPantalla>(CLAVE_SEL_CARTOLA, SEL_PANTALLA)
  const s = useMemo<SelPantalla>(() => ({ ...sel, ...normalizar(sel) }), [sel])
  const todasVistas = useMapa(VISTAS_CARTOLA)
  const vistas = useMemo(() => deFirma(todasVistas, FIRMA), [todasVistas])
  const activa = vistaActiva(vistas, s)
  const { valor: favIds } = useSesion<string[]>(CLAVE_CARTERAS_FAVORITAS, [])
  const favoritas = useMemo(() => opcionesFavoritas(idsDeFirma(favIds, FIRMA)), [favIds])
  const envios = useMapa(ENVIOS_CARTOLA)
  const envio = envios[idEnFirma(FIRMA, s.alcance)]
  const publicado = useMapa(CIERRES_PUBLICADOS)[idEnFirma(FIRMA, snapshot.runId)]
  const ahora = useAhora()
  const [dialogo, setDialogo] = useState<null | 'vista' | 'envio'>(null)
  const [nombreVista, setNombreVista] = useState('')
  const [form, setForm] = useState<FormEnvio>(FORM_ENVIO)
  const destino = familiaDeAlcance(s.alcance)
  const v = useMemo(() => conReferencia(vistaCartola(s), s), [s])
  const r = useMemo(() => resumenDe(s), [s])
  const alcances = useMemo(opcionesAlcance, [])
  const ventanas = useMemo(opcionesVentana, [])
  const monedas = opcionesMoneda(s.alcance)
  const referencias = opcionesReferencia(s.alcance, s.moneda)
  const acum = useMemo(() => acumulada(s.alcance, s.moneda, s.referencia), [s])
  const ta = tituloAcumulada(acum)
  const capital = useMemo(() => (r ? capitalSerie(r) : []), [r])
  const pol = r ? politicaPorClase(s.alcance, r.asignacion.clase) : null
  const escala = escalaPista(pol, v.composicion.filas)
  const expo = useMemo(() => (r ? exposicionEfectiva(r, s.transparencia) : null), [r, s.transparencia])
  const emisores = useMemo(() => (r ? pesoPorEmisor(r, s.alcance) : null), [r, s.alcance])
  const totPos = useMemo(() => (r ? totalesPosiciones(r) : null), [r])
  const totAlt = useMemo(() => (r ? totalAlternativos(r) : null), [r])
  const senales = useMemo(() => (r ? senalesExtra(s, r, v) : v.senales), [s, r, v])
  const dentro = pol ? Object.values(pol).filter((p) => p.fuera === null).length : 0
  const nPol = pol ? Object.keys(pol).length : 0
  const tituloComposicion = pol ? (dentro === nPol ? `Las ${nPol} clases están dentro de su política.` : `${dentro} de ${nPol} clases están dentro de su política.`) : v.composicion.titulo
  const posValor = useMemo(() => new Map((r ? posicionesDe(r) : []).map((p) => [p.id, p.valor])), [r])
  const enMM = v.moneda === 'CLP'
  const unidad = enMM ? 'MM CLP' : etiquetaMoneda(v.moneda)

  const maxMapa = v.mapa ? mayorAbsoluto(v.mapa.flatMap((f) => f.celdas.map((c) => c.pct ?? '0'))) : '0'

  const etiquetaPeriodo = ventanas.find((o) => o.valor === s.ventana)?.etiqueta ?? s.ventana
  const nombreAlcance = alcances.find((o) => o.valor === s.alcance)?.etiqueta ?? s.alcance
  const errVista = errorNombreVista(nombreVista, vistas)
  const errEnvio = errorEnvio(form)

  const abrirVista = () => {
    setNombreVista(`${nombreAlcance.split(' · ').slice(0, 2).join(' · ')} · ${etiquetaPeriodo}`)
    setDialogo('vista')
  }
  const guardarVista = () => {
    const id = siguienteVista(vistas)
    const nombre = nombreVista.trim()
    VISTAS_CARTOLA.hacer(idEnFirma(FIRMA, id), { nombre, sel: s, en: Date.now() }, `Vista «${nombre}» guardada`, {
      detalle: 'Aparece en el selector Vista de la cartola.',
      textoDeshecho: `Vista «${nombre}» quitada`,
    })
  }
  const quitarVista = (id: string) => {
    const x = vistas[id]
    if (x) VISTAS_CARTOLA.hacer(idEnFirma(FIRMA, id), undefined, `Vista «${x.nombre}» quitada`, { textoDeshecho: `Vista «${x.nombre}» repuesta` })
  }
  const elegirVista = (id: string) => {
    const x = vistas[id]
    if (x) setSel(x.sel)
  }
  const abrirEnvio = () => {
    setForm(envio ? { correo: envio.correo, mensaje: '', pdf: envio.formatos.includes('PDF'), excel: envio.formatos.includes('Excel') } : FORM_ENVIO)
    setDialogo('envio')
  }
  const enviar = () => {
    if (!destino) return
    const formatos = formatosEnvio(form)
    const mensaje = form.mensaje.trim()
    ENVIOS_CARTOLA.hacer(
      idEnFirma(FIRMA, s.alcance),
      {
        alcance: s.alcance,
        nombre: nombreAlcance,
        familia: destino.nombre,
        correo: form.correo.trim(),
        periodo: etiquetaPeriodo,
        moneda: etiquetaMoneda(v.moneda),
        ...(mensaje ? { mensaje } : {}),
        formatos,
        personaId: USUARIO_ID,
        en: Date.now(),
      },
      `Cartola enviada a ${destino.nombre}`,
      { detalle: `${form.correo.trim()} · ${etiquetaPeriodo} · ${formatos.join(' y ')}`, textoDeshecho: `Envío a ${destino.nombre} anulado` },
    )
  }

  return (
    <div className="pg ct2">
      <div className="page-head">
        <div style={{ display: 'grid', gap: '6px', minWidth: '0' }}>
          <h1>{v.titulo}</h1>{' '}
          <div className="pg-meta">
            {v.meta} · {v.rotulo}
            {publicado ? ` · cierre de ${publicado.mes} publicado por ti ${haceCuanto(publicado.en, ahora)}` : ''}
          </div>
          {envio ? (
            <div className="ct-env" aria-live="polite">
              <EstadoAccion texto={`Enviada a ${envio.familia}`} en={envio.en} tono="chip-ok" />
              <span>
                {envio.periodo} · {envio.formatos.join(' y ')} · {envio.correo}
              </span>
            </div>
          ) : null}
        </div>{' '}
        <div className="ph-acts">
          <button className="btn btn-secondary" type="button" onClick={abrirVista} disabled={activa !== ''} title={activa ? `Esta vista ya está guardada como «${vistas[activa]?.nombre ?? ''}»` : undefined}>
            {activa ? 'Vista guardada' : 'Guardar vista'}
          </button>
          <button className="btn btn-secondary" type="button" data-vk-pgx="1">
            Exportar
          </button>
          {destino ? (
            <button className="btn btn-primary" type="button" onClick={abrirEnvio}>
              {envio ? 'Reenviar al cliente' : 'Enviar al cliente'}
            </button>
          ) : null}
        </div>
      </div>{' '}
      {dialogo === 'vista' ? (
        <DialogoAccion
          titulo="Guardar vista"
          sub="Guarda el alcance, el período, la moneda, la referencia y la transparencia de fondos. La vista aparece en el selector Vista."
          textoEnviar="Guardar vista"
          error={errVista}
          onEnviar={guardarVista}
          onCerrar={() => setDialogo(null)}
        >
          <label>
            Nombre de la vista
            <input type="text" value={nombreVista} maxLength={80} autoFocus aria-invalid={errVista !== null} onChange={(e) => setNombreVista(e.target.value)} />
          </label>
          <div className="dla-res">
            <span>
              <b>Alcance</b> {nombreAlcance}
            </span>
            <span>
              <b>Período</b> {etiquetaPeriodo} · <b>Moneda</b> {etiquetaMoneda(s.moneda)}
            </span>
            <span>
              <b>Referencia</b> {nombreRefElegida(s.alcance, s.moneda, s.referencia)} · <b>A través de los fondos</b> {s.transparencia ? 'sí' : 'no'}
            </span>
          </div>
        </DialogoAccion>
      ) : null}
      {dialogo === 'envio' && destino ? (
        <DialogoAccion
          titulo={`Enviar la cartola a ${destino.nombre}`}
          sub={`${nombreAlcance} · ${etiquetaPeriodo} · ${etiquetaMoneda(v.moneda)}. Se envía la vista que ves, con los filtros aplicados.`}
          textoEnviar="Enviar"
          error={errEnvio}
          onEnviar={enviar}
          onCerrar={() => setDialogo(null)}
        >
          <label>
            Correo de la familia
            <input type="email" value={form.correo} autoFocus autoComplete="off" placeholder="nombre@dominio.cl" aria-invalid={errEnvio !== null && !form.correo.includes('@')} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
          </label>
          <label>
            Mensaje (opcional)
            <textarea value={form.mensaje} maxLength={700} placeholder={`Hola, te envío la cartola de ${etiquetaPeriodo.toLowerCase()}.`} onChange={(e) => setForm({ ...form, mensaje: e.target.value })} />
            <small>{form.mensaje.length} de 600 caracteres</small>
          </label>
          <fieldset className="dla-fl" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ padding: 0, marginBottom: '6px' }}>Adjuntos</legend>
            <div className="dla-row">
              <label className="dla-ck">
                <input type="checkbox" checked={form.pdf} onChange={(e) => setForm({ ...form, pdf: e.target.checked })} />
                PDF de la cartola
              </label>
              <label className="dla-ck">
                <input type="checkbox" checked={form.excel} onChange={(e) => setForm({ ...form, excel: e.target.checked })} />
                Excel con las tablas
              </label>
            </div>
          </fieldset>
        </DialogoAccion>
      ) : null}
      <div className="ct-f">
        <label>
          Vista
          <select aria-label="Vista" value={activa} onChange={(e) => elegirVista(e.target.value)}>
            <option value="">{Object.keys(vistas).length ? 'Sin guardar' : 'Sin vistas guardadas'}</option>
            {Object.keys(vistas).length ? (
              <optgroup label="Tus vistas">
                {vistasOrdenadas(vistas).map(([id, x]) => (
                  <option key={id} value={id}>
                    {x.nombre}
                  </option>
                ))}
              </optgroup>
            ) : null}
          </select>
          {activa ? (
            <button className="ct-vq" type="button" aria-label={`Quitar la vista «${vistas[activa]?.nombre ?? ''}»`} title="Quitar esta vista" onClick={() => quitarVista(activa)}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 6l8 8M14 6l-8 8" />
              </svg>
            </button>
          ) : null}
        </label>{' '}
        <label>
          Alcance
          <select aria-label="Alcance" value={s.alcance} onChange={(e) => setSel({ ...s, alcance: e.target.value })}>
            {favoritas.length ? (
              <optgroup label="Tus favoritas">
                {favoritas.map((o) => (
                  <option key={`fav-${o.valor}`} value={o.valor}>
                    {`★ ${o.etiqueta}`}
                  </option>
                ))}
              </optgroup>
            ) : null}
            <optgroup label="Familias y carteras">
              {alcances.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </option>
              ))}
            </optgroup>
          </select>
        </label>{' '}
        <label>
          Período
          <select aria-label="Período" value={s.ventana} onChange={(e) => setSel({ ...s, ventana: e.target.value })}>
            {ventanas.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Moneda
          <select aria-label="Moneda" value={s.moneda} onChange={(e) => setSel({ ...s, moneda: e.target.value })}>
            {monedas.map((m) => (
              <option key={m} value={m}>
                {etiquetaMoneda(m)}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Referencia
          <select aria-label="Referencia" value={s.referencia} onChange={(e) => setSel({ ...s, referencia: e.target.value })}>
            {referencias.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Mirar a través de los fondos
          <select aria-label="Mirar a través de los fondos" value={s.transparencia ? 'si' : 'no'} onChange={(e) => setSel({ ...s, transparencia: e.target.value === 'si' })}>
            <option value="no">No</option>
            <option value="si">Sí, exposición efectiva</option>
          </select>
        </label>
      </div>{' '}
      <nav className="ct-nav" aria-label="Secciones de la cartola">
        {SECCIONES.map(([l, id]) => (
          <button key={id} type="button" onClick={irA(id)}>
            {l}
          </button>
        ))}
      </nav>{' '}
      <section className="kp" id="s-res" aria-label="Indicadores principales">
        {v.kpis.map((k) => celdaKpi(k, 'num', true))}
      </section>{' '}
      <section className="kp2" aria-label="Riesgo, liquidez y costo">
        {v.kpis2.map((k) => celdaKpi(k, 'num', false))}
      </section>{' '}
      <div className="x-g">
        <Tarjeta id="s-evo" ancho="c7" titulo={v.evo.titulo} sub={v.evo.sub}>
          <LineaPatrimonio puntos={v.evo.puntos} moneda={v.moneda} capital={capital} />
          <div className="x-lg">
            <span>
              <i style={{ background: 'var(--p-d-1)' }} />
              Patrimonio
            </span>
            <span>
              <i style={{ background: '#0B0B0C' }} />
              Capital aportado (valor inicial más aportes netos): {visible(v.capitalAportado)}
            </span>
          </div>
        </Tarjeta>{' '}
        <Tarjeta id="s-pte" ancho="c5" titulo="De dónde viene el cambio." sub={v.puente.sub}>
          <PuenteBarras lineas={v.puente.lineas} moneda={v.moneda} />
          <p className="mini">
            {v.puente.cuadra} Valorización es el cambio de precio y de moneda; ingresos son dividendos, cupones e intereses cobrados.
          </p>
        </Tarjeta>{' '}
        {v.mensual ? (
          <Tarjeta id="s-ren" ancho="c7" titulo={ta.titulo} sub={ta.sub}>
            <LineaAcumulada puntos={acum} />
            <div className="x-lg">
              <span>
                <i style={{ background: 'var(--p-d-1)' }} />
                Cartera
              </span>
              {acum[0]?.ref !== null ? (
                <span>
                  <i style={{ background: '#0B0B0C' }} />
                  Referencia: {s.referencia === '' && v.esCartera ? 'política del perfil · ' : ''}
                  {nombreRefElegida(s.alcance, s.moneda, s.referencia)}
                </span>
              ) : null}
            </div>
            <p className="mini" style={{ margin: '14px 0 4px' }}>
              {v.mensual.sub}
            </p>
            <BarrasMensuales barras={v.mensual.barras} />
          </Tarjeta>
        ) : (
          <BloqueSinDato id="s-ren" ancho="c7" titulo="Rentabilidad mes a mes." sub="TWR neta de gastos" motivo="Este alcance aún no tiene cierres mensuales." />
        )}{' '}
        <Tarjeta id="s-per" ancho="c5" titulo="Rentabilidad por período." sub={v.subPeriodos}>
          {v.periodos ? (
            <div className="vk-w" data-vk-w="ct-per">
              <div className="vk-tt" data-vk-for="ct-per" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.5fr) repeat(3,minmax(0,.8fr))' } as CSSProperties}
                role="table"
                aria-label="Rentabilidad por período"
                data-vk="ct-per"
                data-vk-name="Rentabilidad por período"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Período</span>
                  <span className="r">TWR</span>
                  <span className="r">Referencia</span>
                  <span className="r">Exceso, pts</span>
                </div>
                {v.periodos.map((p, i) => (
                  <div className="x-tr" role="row" key={`${p.etiqueta}-${i}`}>
                    <span>{p.etiqueta}</span>
                    <span className="r">{p.pct}</span>
                    <span className="r">{p.ref}</span>
                    <span className="r">{p.exceso}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="sd-b">
              <b>Sin cierres</b>
              <span>Este alcance aún no tiene cierres mensuales.</span>
            </p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-hm" ancho="c12" titulo="Tres años, mes a mes." sub={v.mapa ? 'Rentabilidad mensual · el tono crece con el tamaño del resultado · año calendario de la cartera' : 'Rentabilidad mensual de cada cartera'}>
          {v.mapa ? (
            <div className="hm" role="table" aria-label="Rentabilidad mensual por año">
              <div className="hr hh" role="row">
                <span />
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i}>{mesCorto(`2026-${String(i + 1).padStart(2, '0')}-01`).slice(0, 3)}</span>
                ))}
                <span>Año</span>
              </div>
              {v.mapa.map((f) => (
                <div className="hr" role="row" key={f.anio}>
                  <span className="hy">{f.anio}</span>
                  {f.celdas.map((c) => {
                    if (c.pct === null) {
                      return (
                        <span className="hc num" key={c.mes} style={{ color: 'var(--fg-muted)' }}>
                          —
                        </span>
                      )
                    }
                    const neg = c.pct.startsWith('-')
                    const base = neg ? 'var(--p-st-err)' : 'var(--p-n-900)'
                    return (
                      <span className="hc num" key={c.mes} style={{ background: `color-mix(in srgb, ${base} ${intensidad(c.pct, maxMapa)}%, var(--p-n-0))` }}>
                        {numero(c.pct, 1, true)}
                      </span>
                    )
                  })}
                  <span className={`hc num${f.anual === SIN_DATO ? ' sd' : ''}`}>{f.anual === SIN_DATO ? '—' : f.anual}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="sd-b">
              <b>Por cartera</b>
              <span>El mapa de tres años es de una cartera: elige una cartera en Alcance para verlo.</span>
            </p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-com" ancho="c7" titulo={tituloComposicion} sub={v.composicion.sub}>
          <div className="bds">
            {v.composicion.filas.map((f) => {
              const p = pol?.[f.clave]
              const pos = (x: string) => `${((Number(x) / escala) * 100).toFixed(1)}%`
              return (
                <div className="bd" key={f.clave} title={p ? `${f.etiqueta}: peso ${numero(f.peso, 1)} % · objetivo ${p.objetivo} % · rango ${p.min}–${p.max} %` : `${f.etiqueta}: peso ${numero(f.peso, 1)} %`}>
                  <span className="n">
                    <i className="x-dot" style={{ background: `var(--p-d-${(f.indice % 6) + 1})` }} />
                    {f.etiqueta}
                  </span>
                  <div className="tr">
                    {p ? <i className="rg" style={{ left: pos(p.min), width: `${(((Number(p.max) - Number(p.min)) / escala) * 100).toFixed(1)}%` }} /> : null}
                    {p ? <i className="tg" style={{ left: pos(p.objetivo) }} /> : null}
                    <i className={`ac${p?.fuera ? ' out' : ''}`} style={{ left: pos(f.peso) }} />
                  </div>
                  <b className="num">{numero(f.peso, 1)} %</b>
                  <span className="mini num">{p ? `${p.min}–${p.max} %` : '—'}</span>
                  {p?.fuera ? (
                    <span className="x-pill o">
                      {numero(p.fuera, 1, true)} pts {p.fuera.startsWith('-') ? 'bajo el mínimo' : 'sobre el máximo'}
                    </span>
                  ) : (
                    <span className="mini">{p ? 'en rango' : 'rango por cartera'}</span>
                  )}
                </div>
              )
            })}
          </div>
          <div className="x-lg">
            {pol ? (
              <>
                <span>
                  <i style={{ background: 'var(--p-n-200)' }} />
                  rango de la política
                </span>
                <span>
                  <i style={{ background: 'var(--p-n-900)', width: 2 }} />
                  objetivo
                </span>
              </>
            ) : null}
            <span>
              <i style={{ background: 'var(--accent)', borderRadius: '50%' }} />
              peso actual
            </span>
          </div>
        </Tarjeta>{' '}
        <Tarjeta
          id="s-exp"
          ancho="c5"
          titulo="Dónde está el patrimonio."
          sub={
            s.transparencia && expo
              ? `Exposición efectiva: ${plural(expo.fondos, 'fondo abierto', 'fondos abiertos')} en sus subyacentes (${numero(expo.divulgado, 1)} % del patrimonio); lo no divulgado queda en la moneda y región del fondo`
              : 'Exposición por moneda, región, custodio y cartera'
          }
        >
          <div className="sp">
            <div className="sp-h">
              <b>{s.transparencia ? 'Por moneda efectiva' : 'Por moneda del instrumento'}</b>
            </div>
            <BarraApilada partes={s.transparencia && expo ? expo.moneda : v.exposicion.moneda} />
          </div>
          <div className="sp">
            <div className="sp-h">
              <b>Por región</b>
            </div>
            <BarraApilada partes={s.transparencia && expo ? expo.region : v.exposicion.region} />
          </div>
          <div className="sp">
            <div className="sp-h">
              <b>Por custodio</b>
            </div>
            <BarraApilada partes={v.exposicion.custodio} />
          </div>
          {v.exposicion.cartera ? (
            <div className="sp">
              <div className="sp-h">
                <b>Por cartera</b>
              </div>
              <BarraApilada partes={v.exposicion.cartera} />
            </div>
          ) : null}
        </Tarjeta>{' '}
        <Tarjeta id="s-atr" ancho="c6" titulo={v.atribucion.titulo} sub={v.atribucion.sub}>
          <BarrasContribucion filas={v.atribucion.filas} />
        </Tarjeta>{' '}
        <Tarjeta id="s-top" ancho="c6" titulo="Qué subió y qué bajó." sub="Variación de precio del mes por posición · las cuatro que más subieron y las cuatro que más bajaron">
          {v.movedores.length > 0 ? <BarrasConSigno filas={v.movedores} rotulo="Posiciones con mayor variación de precio" /> : <p className="mini">Ninguna posición tiene variación de precio en el mes.</p>}
        </Tarjeta>{' '}
        {v.caida ? (
          <Tarjeta id="s-rie" ancho="c4" titulo={v.caida.titulo} sub={v.caida.sub}>
            <CurvaCaida puntos={v.caida.puntos} />
          </Tarjeta>
        ) : null}{' '}
        <Tarjeta
          id={v.caida ? 's-con' : 's-rie'}
          ancho="c4"
          titulo={
            emisores?.limite
              ? emisores.sobre.length === 0
                ? `Ningún emisor supera el límite de ${emisores.limite} %.`
                : `${plural(emisores.sobre.length, 'emisor supera', 'emisores superan')} el límite de ${emisores.limite} %.`
              : 'Peso por emisor.'
          }
          sub={`Exposición directa por emisor · siete mayores · límite: ${v.limiteEmisor}; los fondos no cuentan`}
        >
          {emisores && emisores.filas.length > 0 ? <BarrasPeso filas={emisores.filas} rotulo="Peso por emisor" /> : <p className="mini">Este alcance no tiene exposición directa a emisores: todo está en fondos o caja.</p>}
        </Tarjeta>{' '}
        {v.liquidez ? (
          <Tarjeta id="s-liq" ancho="c4" titulo={v.liquidez.titulo} sub="Plazo para convertir cada posición en caja">
            <BarrasLiquidez plazos={v.liquidez.plazos} />
          </Tarjeta>
        ) : null}{' '}
        {v.esperados ? (
          <Tarjeta id="s-fl" ancho="c7" titulo={v.esperados.titulo} sub={v.esperados.sub}>
            <FlujosEsperados meses={v.esperados.meses} moneda={v.moneda} />
          </Tarjeta>
        ) : (
          <Tarjeta id="s-fl" ancho="c7" titulo="Flujos esperados." sub="Cupones, dividendos y vencimientos proyectados">
            <p className="mini">Este alcance no tiene flujos proyectados para los próximos doce meses.</p>
          </Tarjeta>
        )}{' '}
        {v.rentaFija ? (
          <Tarjeta id="s-rf" ancho="c5" titulo={v.rentaFija.titulo} sub={v.rentaFija.sub}>
            <RentaFijaBloque rf={v.rentaFija.rf} moneda={v.moneda} corte={fecha(CORTE_CARTOLA)} />
          </Tarjeta>
        ) : (
          <Tarjeta id="s-rf" ancho="c5" titulo="Renta fija." sub="TIR, duración, DV01 y clasificación de riesgo">
            <p className="mini">Este alcance no tiene renta fija.</p>
          </Tarjeta>
        )}{' '}
        <Tarjeta id="s-flh" ancho="c12" titulo="Flujos de caja de los últimos meses." sub={`Por cartera · ${etiquetaMoneda(v.moneda)} · lo ocurrido; la proyección está arriba`}>
          <div className="vk-w" data-vk-w="ct-fl">
            <div className="vk-tt" data-vk-for="ct-fl" />
            <div
              className="x-t"
              style={{ '--cols': 'minmax(0,.7fr) minmax(0,1.5fr) repeat(5,minmax(0,.9fr))' } as CSSProperties}
              role="table"
              aria-label="Flujos de caja"
              data-vk="ct-fl"
              data-vk-name="Flujos de caja"
              data-vk-h=".x-th"
              data-vk-r=".x-tr"
            >
              <div className="x-th" role="row">
                <span>Mes</span>
                <span>Cartera</span>
                <span className="r">Aportes</span>
                <span className="r">Retiros</span>
                <span className="r">Ingresos</span>
                <span className="r">Gastos</span>
                <span className="r">Caja al cierre</span>
              </div>
              {v.flujos.map((f, i) => (
                <div className="x-tr" role="row" key={`${f.mes}-${f.cartera}-${i}`}>
                  <span>{f.mes}</span>
                  <span>{f.cartera}</span>
                  <span className="r">{f.aportes}</span>
                  <span className="r">{f.retiros}</span>
                  <span className="r">{f.ingresos}</span>
                  <span className="r">{f.gastos}</span>
                  <span className="r">{f.caja}</span>
                </div>
              ))}
            </div>
          </div>
        </Tarjeta>{' '}
        <Tarjeta
          id="s-alt"
          ancho="c7"
          titulo={totAlt ? `Alternativos: ${cifra(totAlt.llamado, totAlt.moneda)} llamados de ${cifra(totAlt.compromiso, totAlt.moneda)} comprometidos.` : 'Alternativos.'}
          sub={
            totAlt
              ? `Quedan ${cifra(totAlt.porLlamar, totAlt.moneda)} por llamar · ${etiquetaMoneda(totAlt.moneda)} · el NAV conserva su fecha`
              : 'Compromiso, llamado, distribuido y valor (NAV) en la moneda de cada fondo · sin totales entre monedas'
          }
        >
          {v.alternativos.length > 0 ? (
            <div className="vk-w" data-vk-w="ct-alt">
              <div className="vk-tt" data-vk-for="ct-alt" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.6fr) repeat(6,minmax(0,.7fr))' } as CSSProperties}
                role="table"
                aria-label="Alternativos"
                data-vk="ct-alt"
                data-vk-name="Alternativos"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Fondo</span>
                  <span className="r">Comprometido</span>
                  <span className="r">Llamado</span>
                  <span className="r">Distribuido</span>
                  <span className="r">Valor (NAV)</span>
                  <span className="r">TVPI</span>
                  <span className="r">TIR</span>
                </div>
                {v.alternativos.map((f) => (
                  <div className="x-tr" role="row" key={f.nombre}>
                    <span>
                      {f.nombre}
                      <small>{f.sub}</small>
                    </span>
                    <span className="r">{f.compromiso}</span>
                    <span className="r">{f.llamado}</span>
                    <span className="r">{f.distribuido}</span>
                    <span className="r">{f.nav}</span>
                    <span className="r">{f.tvpi}</span>
                    <span className="r">{f.tir}</span>
                  </div>
                ))}
                {totAlt && v.alternativos.length > 1 ? (
                  <div className="x-tr tot" role="row">
                    <span>Total</span>
                    <span className="r">{monto(totAlt.compromiso, totAlt.moneda)}</span>
                    <span className="r">{monto(totAlt.llamado, totAlt.moneda)}</span>
                    <span className="r">{monto(totAlt.distribuido, totAlt.moneda)}</span>
                    <span className="r">{monto(totAlt.nav, totAlt.moneda)}</span>
                    <span className="r" />
                    <span className="r" />
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mini">Este alcance no tiene fondos privados con compromiso de capital.</p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-fee" ancho="c5" titulo={v.costosRef?.titulo ?? 'Gastos y comisiones.'} sub={`Gastos del período en el puente: ${v.gastosPeriodo} · costo total (TER) a 12 meses: ${v.ter}`}>
          {v.costosRef ? (
            <div className="vk-w" data-vk-w="ct-fee">
              <div className="vk-tt" data-vk-for="ct-fee" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.5fr) minmax(0,.8fr) minmax(0,.6fr)' } as CSSProperties}
                role="table"
                aria-label="Comisiones y gastos"
                data-vk="ct-fee"
                data-vk-name="Comisiones y gastos"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Concepto</span>
                  <span className="r">Monto</span>
                  <span className="r">% patrim.</span>
                </div>
                {v.costosRef.lineas.map((c) => (
                  <div className="x-tr" role="row" key={c.concepto}>
                    <span>
                      {c.concepto}
                      <small>{c.como}</small>
                    </span>
                    <span className="r">{c.monto}</span>
                    <span className="r">{c.pct}</span>
                  </div>
                ))}
                <div className="x-tr tot" role="row">
                  <span>Total</span>
                  <span className="r">{v.costosRef.total}</span>
                  <span className="r">{v.costosRef.pct}</span>
                </div>
              </div>
            </div>
          ) : v.costos.length > 0 ? (
            <div className="vk-w" data-vk-w="ct-fee">
              <div className="vk-tt" data-vk-for="ct-fee" />
              <div
                className="x-t"
                style={{ '--cols': 'minmax(0,1.6fr) minmax(0,.7fr) minmax(0,.8fr)' } as CSSProperties}
                role="table"
                aria-label="Comisiones"
                data-vk="ct-fee"
                data-vk-name="Comisiones"
                data-vk-h=".x-th"
                data-vk-r=".x-tr"
              >
                <div className="x-th" role="row">
                  <span>Concepto</span>
                  <span>Fecha</span>
                  <span className="r">Monto</span>
                </div>
                {v.costos.map((c, i) => (
                  <div className="x-tr" role="row" key={`${c.fecha}-${i}`}>
                    <span>
                      {c.concepto}
                      <small>{c.sub}</small>
                    </span>
                    <span>{c.fecha}</span>
                    <span className="r">{c.monto}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mini">No hay comisiones registradas como movimiento en este período.</p>
          )}
        </Tarjeta>{' '}
        <Tarjeta
          id="s-pos"
          ancho="c12"
          titulo={
            totPos && totPos.listadas < totPos.total
              ? `${totPos.listadas === 10 ? 'Diez' : numero(String(totPos.listadas))} posiciones concentran el ${numero(totPos.peso, 1)} % del patrimonio.`
              : `Las ${v.posiciones.fila.length} posiciones del alcance.`
          }
          sub={`Posiciones principales al ${fecha(CORTE_CARTOLA)} · ${unidad} · aporte: peso por variación del precio en 12 meses`}
          derecha={
            <a className="btn btn-secondary" href="/cliente/posiciones">
              Ver las {v.posiciones.carteraFilas} posiciones
            </a>
          }
        >
          <div className="vk-w" data-vk-w="ct-pos">
            <div className="vk-tt" data-vk-for="ct-pos" />
            <div
              className="x-t"
              style={{ '--cols': 'minmax(0,2fr) minmax(0,1fr) repeat(5,minmax(0,.7fr)) minmax(0,1fr)' } as CSSProperties}
              role="table"
              aria-label="Posiciones principales"
              data-vk="ct-pos"
              data-vk-name="Posiciones principales"
              data-vk-h=".x-th"
              data-vk-r=".x-tr"
            >
              <div className="x-th" role="row">
                <span>Posición</span>
                <span>Clase</span>
                <span className="r">{`Valor, ${unidad}`}</span>
                <span className="r">Peso</span>
                <span className="r">Var. precio mes</span>
                <span className="r">No realizado</span>
                <span className="r">Aporte 12 m, pts</span>
                <span>Estado del precio</span>
              </div>
              {v.posiciones.fila.map((p) => (
                <div className="x-tr" role="row" key={p.id}>
                  <span>
                    {p.nombre}
                    <small>{p.sub}</small>
                  </span>
                  <span>{p.clase}</span>
                  <span className="r">{celdaMonto(posValor.get(p.id) ?? '0', v.moneda)}</span>
                  <span className="r">{p.peso}</span>
                  <span className="r">
                    <span className={p.variacionPct?.startsWith('-') ? 'neg' : 'pos'}>{p.variacion}</span>
                  </span>
                  <span className="r">{visible(p.noRealizadoPct)}</span>
                  <span className="r">{totPos?.aportes[p.id] != null ? numero(totPos.aportes[p.id]!, 2, true) : '—'}</span>
                  <span>
                    <span>
                      <i className="x-dot" style={{ background: p.estadoOk ? 'var(--p-d-1)' : 'var(--p-st-warn)' }} />
                      {p.estado}
                    </span>
                  </span>
                </div>
              ))}
              {totPos && totPos.listadas < totPos.total ? (
                <div className="x-tr tot" role="row">
                  <span>{`${totPos.listadas} de ${plural(totPos.total, 'posición', 'posiciones')}`}</span>
                  <span />
                  <span className="r">{celdaMonto(totPos.valor, v.moneda)}</span>
                  <span className="r">{numero(totPos.peso, 1)} %</span>
                  <span className="r" />
                  <span className="r" />
                  <span className="r">{numero(totPos.aporte, 2, true)}</span>
                  <span />
                </div>
              ) : null}
            </div>
          </div>
        </Tarjeta>{' '}
        <Tarjeta id="s-sig" ancho="c7" titulo="Lo que varenne miraría." sub="Señales calculadas sobre esta cartola · varenne prepara, la decisión es tuya">
          {senales.length > 0 ? (
            <ul className="sg">
              {senales.map((g, i) => (
                <li key={`${g.titulo}-${i}`}>
                  <span className="x-pill v">{g.etiqueta}</span>
                  <div>
                    <b>{g.titulo}</b>
                    <p>{g.detalle}</p>
                  </div>
                  <a className="btn btn-ghost" href={g.href}>
                    {g.enlace}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mini">Sin señales abiertas para este alcance al corte.</p>
          )}
        </Tarjeta>{' '}
        <Tarjeta id="s-cal" ancho="c5" titulo="Qué tan firme es cada cifra." sub="Calidad del dato y supuestos">
          <div className="qs">
            {v.calidad.map((q, i) => (
              <div className="q" key={`${q.titulo}-${i}`}>
                <i className="x-dot" style={{ background: COLORES_ESTADO[q.tono] }} />
                <div>
                  <b>{q.titulo}</b>
                  <span>{q.detalle}</span>
                </div>
              </div>
            ))}
          </div>
          <details className="mt">
            <summary>Cómo se calcula cada cifra</summary>
            <p>
              <b>TWR</b> encadena la rentabilidad de cada mes y neutraliza aportes y retiros: mide la gestión. <b>TIR</b> pondera por las fechas y montos reales de tus flujos: mide el resultado de tu
              dinero. <b>Referencia</b> ({nombreRefElegida(s.alcance, s.moneda, s.referencia)}): {composicionReferencia(s.alcance, s.referencia)}. <b>Volatilidad</b>: desviación estándar de la
              rentabilidad mensual de los últimos doce cierres, anualizada. <b>Máxima caída</b>: mayor baja desde un máximo previo. <b>Liquidez</b>: plazo para convertir cada posición en caja.{' '}
              <b>Aporte</b> de una posición: su peso por la variación de su precio en 12 meses. <b>Mirar a través de los fondos</b> usa la composición que publica cada administradora.{' '}
              <b>Método del cierre:</b> {v.metodo}. Las cifras vienen calculadas en el cierre; la pantalla no las recalcula. Rentabilidad pasada no asegura rentabilidad futura.
            </p>
          </details>
        </Tarjeta>
      </div>
    </div>
  )
}
