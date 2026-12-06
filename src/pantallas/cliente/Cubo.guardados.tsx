// Guardar cubo, convertir en reporte y la lista de cubos guardados de /cliente/cubo y /cliente/cuboops. Los dos cubos
// leen los mismos datos de renta fija, así que comparten CUBOS_GUARDADOS y REPORTES_CUBO (src/comp/sesion.ts): un cubo
// guardado en uno se abre en el otro. Cada acción avisa en pasado y ofrece «Deshacer» (docs/ACCIONES.md).
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  CUBOS_GUARDADOS,
  REPORTES_CUBO,
  haceCuanto,
  siguienteId,
  useAhora,
  useMapa,
  type ConfigCubo,
  type CuboGuardado,
} from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { exportarXLSX, hojaContexto, type Columna } from '@/comp/exportar'
import css from './Cubo.guardados.css?inline'

export const cssCuboGuardados = css

const DIM_NOMBRE: Record<string, string> = {
  clase: 'clase de activo',
  custodio: 'custodio',
  cliente: 'familia',
  cuenta: 'cuenta',
  moneda: 'moneda',
  perfil: 'perfil de riesgo',
  instrumento: 'instrumento',
  concil: 'estado de conciliación',
}
const MODO_NOMBRE: Record<string, string> = { val: 'valores', pct: '% del total', var: 'variación' }
const MAX_NOMBRE = 80

/** Dos configuraciones son el mismo cubo si coinciden dimensiones, moneda, modo, período y métricas (en cualquier orden). */
export function mismaConfig(a: ConfigCubo, b: ConfigCubo): boolean {
  const ex = (c: ConfigCubo) => [...c.extra].sort().join(',')
  return a.cur === b.cur && a.mode === b.mode && a.rd === b.rd && a.cd === b.cd && a.per === b.per && ex(a) === ex(b)
}

/** Error de validación del nombre de un cubo, o null si sirve. `idPropio` permite dejar el mismo nombre al renombrar. */
export function errorNombre(
  nombre: string,
  guardados: Readonly<Record<string, CuboGuardado>>,
  idPropio?: string,
): string | null {
  const n = nombre.trim()
  if (!n) return 'Escribe un nombre para el cubo.'
  if (n.length > MAX_NOMBRE) return `Usa hasta ${MAX_NOMBRE} caracteres.`
  const igual = Object.entries(guardados).find(
    ([id, c]) => id !== idPropio && c.nombre.trim().toLowerCase() === n.toLowerCase(),
  )
  return igual ? `Ya tienes un cubo con ese nombre (${igual[0]}).` : null
}

/** Una línea que describe la configuración: «Filas: clase de activo · columnas: custodio · CLP · valores · Noviembre 2026». */
export function describirConfig(c: ConfigCubo, nombrePeriodo: (id: string) => string): string {
  const partes = [
    `Filas: ${DIM_NOMBRE[c.rd] ?? c.rd}`,
    `columnas: ${DIM_NOMBRE[c.cd] ?? c.cd}`,
    c.cur,
    MODO_NOMBRE[c.mode] ?? c.mode,
    nombrePeriodo(c.per),
  ]
  if (c.extra.length) partes.push(`+ ${c.extra.map((k) => (k === 'pos' ? 'posiciones' : 'duración')).join(' y ')}`)
  return partes.join(' · ')
}

interface CeldaVista {
  txt: string
}
/** Lo que pinta la tabla del cubo (valores de renderVals). */
export interface VistaCubo {
  rowHead: string
  heads: readonly { l: string }[]
  rows: readonly { l: string; cells: readonly CeldaVista[]; rest: readonly CeldaVista[] }[]
  footL: string
  foot: readonly CeldaVista[]
  subline: string
  cubeName: string
}

/** Filas del cubo tal como se ven (con la fila de totales al final), listas para exportar. */
export function filasVistaCubo(v: VistaCubo): { titulos: string[]; filas: string[][] } {
  return {
    titulos: [v.rowHead, ...v.heads.map((h) => h.l)],
    filas: [
      ...v.rows.map((r) => [r.l, ...r.cells.map((c) => c.txt), ...r.rest.map((c) => c.txt)]),
      [v.footL, ...v.foot.map((c) => c.txt)],
    ],
  }
}

/** Descarga el cubo visible a Excel (hoja con la tabla y hoja «Contexto» con el punto de vista). */
export function exportarVistaCubo(v: VistaCubo, pantalla: string): void {
  const { titulos, filas } = filasVistaCubo(v)
  const columnas: Columna<string[]>[] = titulos.map((t, i) => ({ titulo: t, valor: (f) => f[i] ?? '' }))
  exportarXLSX(`Cubo ${v.cubeName}`, columnas, filas, [
    hojaContexto([
      ['Pantalla', pantalla],
      ['Cubo', v.cubeName],
      ['Punto de vista', v.subline],
    ]),
  ])
}

/** Descarga los registros de la celda abierta en el panel lateral. */
export function exportarRegistros(
  rc: { title: string; meta: string; valK: string; lines: readonly { inst: string; cli: string; val: string }[]; hasMore: boolean; moreTxt: string; moreVal: string },
  pantalla: string,
): void {
  const filas = rc.lines.map((l) => [l.inst, l.cli, l.val])
  if (rc.hasMore) filas.push([rc.moreTxt, '', rc.moreVal])
  const columnas: Columna<string[]>[] = ['Instrumento', 'Familia · cuenta', rc.valK].map((t, i) => ({
    titulo: t,
    valor: (f) => f[i] ?? '',
  }))
  exportarXLSX('Registros de la celda', columnas, filas, [
    hojaContexto([
      ['Pantalla', pantalla],
      ['Celda', rc.title],
      ['Corte', rc.meta],
    ]),
  ])
}

const entradas = (m:Readonly<Record<string, CuboGuardado>>) =>
  Object.entries(m).sort((a, b) => b[1].en - a[1].en)

interface Dialogo {
  nombre: string
  error: string | null
}

/** Estado y acciones del cubo actual frente a lo guardado en la sesión. */
export function useCubos(origen: string, cfg: ConfigCubo, nombreSugerido: string, periodoNombre: string) {
  const guardados = useMapa(CUBOS_GUARDADOS)
  const reportes = useMapa(REPORTES_CUBO)
  const [dialogo, setDialogo] = useState<Dialogo | null>(null)
  const actual = entradas(guardados).find(([, c]) => mismaConfig(c.config, cfg))
  const reporte = entradas(reportes).find(([, c]) => mismaConfig(c.config, cfg))
  const config: ConfigCubo = { ...cfg, extra: [...cfg.extra] }

  const abrirGuardar = () => {
    if (actual) return
    setDialogo({ nombre: nombreSugerido, error: null })
  }
  const guardar = (nombre: string) => {
    const error = errorNombre(nombre, guardados)
    if (error) return setDialogo({ nombre, error })
    const id = siguienteId(CUBOS_GUARDADOS, 'CB')
    const n = nombre.trim()
    CUBOS_GUARDADOS.hacer(
      id,
      { nombre: n, config, origen, personaId: USUARIO_ID, en: Date.now() },
      `Cubo guardado: «${n}»`,
      { detalle: 'Queda en «Cubos guardados»: lo puedes abrir, renombrar o borrar.', textoDeshecho: `Cubo «${n}» sin guardar` },
    )
    setDialogo(null)
  }
  const convertir = () => {
    if (reporte) return
    const id = siguienteId(REPORTES_CUBO, 'RP')
    const n = `${actual?.[1].nombre ?? nombreSugerido} · ${periodoNombre}`
    REPORTES_CUBO.hacer(
      id,
      { nombre: n, config, origen, personaId: USUARIO_ID, en: Date.now() },
      'Borrador de reporte creado con las cifras de este cubo',
      { detalle: `${id} · lo encuentras en Reporting`, textoDeshecho: `Borrador ${id} descartado` },
    )
  }
  return { guardados, reportes, actual, reporte, dialogo, setDialogo, abrirGuardar, guardar, convertir }
}

type Cubos = ReturnType<typeof useCubos>

/** «Guardar cubo» y «Convertir en reporte» de la cabecera, con el diálogo para nombrar el cubo. */
export function BotonesCubo({ cubos, primario }: { cubos: Cubos; primario: 'btn-primary' | 'btn-accent' }) {
  const { actual, reporte, dialogo, setDialogo, abrirGuardar, guardar, convertir } = cubos
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (dialogo && input.current && document.activeElement !== input.current) {
      input.current.focus()
      input.current.select()
    }
  }, [dialogo])
  useEffect(() => {
    if (!dialogo) return
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setDialogo(null)
    }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [dialogo, setDialogo])
  return (
    <>
      <button
        className="btn btn-secondary"
        type="button"
        aria-disabled={actual ? 'true' : 'false'}
        title={actual ? `Este cubo ya está guardado como «${actual[1].nombre}»` : 'Guardar esta vista del cubo'}
        onClick={abrirGuardar}
        style={{ height: '40px' }}
      >
        {actual ? 'Cubo guardado' : 'Guardar cubo'}
      </button>{' '}
      <button
        className={`btn ${primario}`}
        type="button"
        aria-disabled={reporte ? 'true' : 'false'}
        title={reporte ? `Borrador ${reporte[0]} creado ${haceCuanto(reporte[1].en)}` : 'Crear un borrador de reporte con estas cifras'}
        onClick={convertir}
        style={{ height: '40px' }}
      >
        {reporte ? 'Reporte en borrador' : 'Convertir en reporte'}
      </button>
      {dialogo ? (
        <>
          <div className="cbg-veil" onClick={() => setDialogo(null)} />
          <form
            className="cbg-dlg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cbg-t"
            onSubmit={(e) => {
              e.preventDefault()
              guardar(dialogo.nombre)
            }}
          >
            <h2 id="cbg-t">Guardar cubo</h2>
            <div className="field">
              <label htmlFor="cbg-n">Nombre</label>
              <input
                ref={input}
                id="cbg-n"
                className="input"
                value={dialogo.nombre}
                maxLength={MAX_NOMBRE + 20}
                aria-invalid={dialogo.error ? 'true' : 'false'}
                aria-describedby="cbg-h"
                onChange={(e) => setDialogo({ nombre: e.target.value, error: null })}
              />
              {dialogo.error ? (
                <span id="cbg-h" className="err" role="alert">
                  {dialogo.error}
                </span>
              ) : (
                <span id="cbg-h" className="hint">
                  Guarda las dimensiones, la moneda, lo que muestran las celdas, las métricas y el período.
                </span>
              )}
            </div>
            <div className="cbg-acts">
              <button className="btn btn-ghost" type="button" onClick={() => setDialogo(null)}>
                Cancelar
              </button>
              <button className="btn btn-primary" type="submit">
                Guardar
              </button>
            </div>
          </form>
        </>
      ) : null}
    </>
  )
}

interface PropsPanel {
  cubos: Cubos
  /** Ruta de esta pantalla, para decir «desde Operación» cuando el cubo se guardó en el otro. */
  origen: string
  abrir: (c: ConfigCubo) => void
  exportar: () => void
  nombrePeriodo: (id: string) => string
}

/** Lista de cubos guardados y borradores de reporte, con abrir, renombrar, borrar y exportar el cubo visible. */
export function PanelCubos({ cubos, origen, abrir, exportar, nombrePeriodo }: PropsPanel) {
  const { guardados, reportes, actual, reporte } = cubos
  const ahora = useAhora()
  const [editando, setEditando] = useState<{ id: string; nombre: string; error: string | null } | null>(null)
  const lista = entradas(guardados)
  const borradores = entradas(reportes)
  const otro = (o: string) =>
    o === origen ? '' : o === '/cliente/cuboops' ? ' · guardado en Operación' : ' · guardado en Gerencial'
  const renombrar = () => {
    if (!editando) return
    const c = guardados[editando.id]
    if (!c) return setEditando(null)
    const error = errorNombre(editando.nombre, guardados, editando.id)
    if (error) return setEditando({ ...editando, error })
    const n = editando.nombre.trim()
    if (n !== c.nombre) {
      CUBOS_GUARDADOS.hacer(editando.id, { ...c, nombre: n }, `Cubo renombrado: «${n}»`, {
        detalle: `Antes: «${c.nombre}»`,
      })
    }
    setEditando(null)
  }
  const teclaRenombrar = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      setEditando(null)
    }
  }
  return (
    <section className="cbg" aria-label="Cubos guardados">
      <div className="cbg-top">
        <h2>
          Cubos guardados
          {lista.length ? <span className="cbg-n">{lista.length}</span> : null}
        </h2>
        <button className="btn btn-ghost" type="button" onClick={exportar} style={{ height: '32px' }}>
          Exportar este cubo a Excel
        </button>
      </div>
      {lista.length === 0 ? (
        <p className="cbg-vacio">Todavía no guardas cubos. «Guardar cubo» deja esta vista a mano para volver a abrirla.</p>
      ) : (
        <ul className="cbg-l">
          {lista.map(([id, c]) => {
            const abierto = actual?.[0] === id
            const ed = editando?.id === id ? editando : null
            return (
              <li key={id} className={abierto ? 'on' : ''}>
                <div className="cbg-q">
                  {ed ? (
                    <form
                      className="cbg-ren"
                      onSubmit={(e) => {
                        e.preventDefault()
                        renombrar()
                      }}
                    >
                      <input
                        className="input"
                        aria-label={`Nuevo nombre de ${c.nombre}`}
                        value={ed.nombre}
                        autoFocus
                        aria-invalid={ed.error ? 'true' : 'false'}
                        onKeyDown={teclaRenombrar}
                        onChange={(e) => setEditando({ id, nombre: e.target.value, error: null })}
                      />
                      <button className="btn btn-primary" type="submit">
                        Guardar
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={() => setEditando(null)}>
                        Cancelar
                      </button>
                      {ed.error ? (
                        <span className="cbg-err" role="alert">
                          {ed.error}
                        </span>
                      ) : null}
                    </form>
                  ) : (
                    <b>
                      {c.nombre}
                      {abierto ? <span className="tag">Abierto</span> : null}
                    </b>
                  )}
                  <span className="cbg-m">
                    {describirConfig(c.config, nombrePeriodo)}
                    {' · '}
                    {id} · tú, {haceCuanto(c.en, ahora)}
                    {otro(c.origen)}
                  </span>
                </div>
                {ed ? null : (
                  <div className="cbg-a">
                    <button className="btn btn-secondary" type="button" disabled={abierto} onClick={() => abrir(c.config)}>
                      {abierto ? 'Abierto' : 'Abrir'}
                    </button>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => setEditando({ id, nombre: c.nombre, error: null })}
                    >
                      Renombrar
                    </button>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() =>
                        CUBOS_GUARDADOS.hacer(id, undefined, `Cubo borrado: «${c.nombre}»`, {
                          textoDeshecho: `Cubo «${c.nombre}» recuperado`,
                        })
                      }
                    >
                      Borrar
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {borradores.length ? (
        <>
          <h3 className="cbg-h3">Borradores de reporte</h3>
          <ul className="cbg-l">
            {borradores.map(([id, c]) => (
              <li key={id} className={reporte?.[0] === id ? 'on' : ''}>
                <div className="cbg-q">
                  <b>
                    {c.nombre}
                    <span className="chip c-wait">Borrador · {haceCuanto(c.en, ahora)}</span>
                  </b>
                  <span className="cbg-m">
                    {describirConfig(c.config, nombrePeriodo)} · {id}
                    {otro(c.origen)}
                  </span>
                </div>
                <div className="cbg-a">
                  <a className="btn btn-secondary" href="/cliente/cartola">
                    Abrir en Reporting
                  </a>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    disabled={reporte?.[0] === id}
                    onClick={() => abrir(c.config)}
                  >
                    Ver el cubo
                  </button>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() =>
                      REPORTES_CUBO.hacer(id, undefined, `Borrador ${id} descartado`, {
                        textoDeshecho: `Borrador ${id} recuperado`,
                      })
                    }
                  >
                    Descartar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}
