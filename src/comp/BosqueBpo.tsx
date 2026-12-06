// «El bosque» del BPO: lo que ven Carteras, Cartola 360 y la slide de cartola con «Todos los clientes» (o la lista de
// casos de un cliente). Primero las firmas (totales y una fila por cliente), luego las familias o los casos agrupados
// por cliente; un clic baja al cliente, a la familia o al caso. Las cifras salen de src/datos/bosque-bpo.ts.
import { useMemo, useState, type ReactNode } from 'react'
import SelectorClienteBpo from '@/comp/SelectorClienteBpo'
import { exportarXLSX, hojaContexto, type Columna } from '@/comp/exportar'
import { firmasVisibles, useClienteBpo } from '@/datos/cliente-bpo'
import { casosBosque, familiasBosque, firmasBosque, totalBosque, type CasoBosque, type FamiliaBosque } from '@/datos/bosque-bpo'
import { fecha } from '@/varenne/formato'

export interface EstadoFila {
  texto: string
  tono: 'ok' | 'warn' | 'err' | 'mut'
}

interface Props {
  modo: 'familias' | 'casos'
  /** Rótulo de la pantalla para las migas del encabezado y el archivo exportado («Carteras», «Cartola 360»). */
  pantalla: string
  onFirma: (firmaId: string) => void
  onFamilia?: (f: FamiliaBosque) => void
  onCaso?: (c: CasoBosque) => void
  /** Estado de la sesión de un caso («Liberada · ahora»), si lo hay. */
  estadoCaso?: (c: CasoBosque) => EstadoFila | null
  /** Contenido extra bajo el encabezado (p. ej. un aviso). */
  children?: ReactNode
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const CSS = `
.bq{max-width:1400px;margin:0 auto;padding:28px 32px 56px;display:grid;gap:26px;color:var(--fg)}
.bq-h{display:flex;gap:18px;align-items:flex-end;justify-content:space-between;flex-wrap:wrap}
.bq-h h1{margin:4px 0 0;font-size:30px;font-weight:400;line-height:1.2;letter-spacing:-.4px;max-width:900px;text-wrap:balance}
.bq-ey{font-size:13px;color:var(--fg-muted)}
.bq-acts{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.sel-cliente-bpo{display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 6px 0 14px;border:1px solid var(--line-2);border-radius:12px;background:var(--bg);font-size:14px}
.sel-cliente-bpo-r{color:var(--fg-muted)}
html body .bq .sel-cliente-bpo select{border:0!important;box-shadow:none!important;background-color:transparent!important;font:inherit;color:var(--fg);height:36px;padding:0 28px 0 6px!important;max-width:220px;cursor:pointer}
.bq-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.bq-k>div{padding:16px 18px;display:grid;gap:4px;border-right:1px solid var(--line);min-width:0}
.bq-k>div:last-child{border-right:0}
.bq-k span{font-size:13px;color:var(--fg-muted)}
.bq-k b{font-size:26px;font-weight:400;letter-spacing:-.3px;font-variant-numeric:tabular-nums}
.bq-k small{font-size:12px;color:var(--fg-muted)}
.bq-sec{display:grid;gap:12px}
.bq-sec h2{margin:0;font-size:19px;font-weight:500}
.bq-sh{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.bq-sub{font-size:13px;color:var(--fg-muted);margin:2px 0 0}
.bq-t{display:grid;border:1px solid var(--line);border-radius:16px;overflow:hidden}
.bq-r{display:grid;grid-template-columns:var(--c);gap:12px;align-items:center;padding:11px 18px;border-top:1px solid var(--line);font-size:14px;text-align:left;background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit;width:100%;min-width:0}
.bq-r>*{min-width:0;overflow:hidden;text-overflow:ellipsis}
.bq-r:first-child{border-top:0}
button.bq-r{cursor:pointer}
button.bq-r:hover{background:var(--vk-hover,rgba(0,0,0,.03))}
button.bq-r:focus-visible{outline:2px solid var(--accent-ink);outline-offset:-2px}
.bq-th{font-size:12px;color:var(--fg-muted);background:var(--surface-2,transparent)}
.bq-g{font-size:13px;font-weight:500;background:var(--surface-2,transparent);padding:9px 18px}
.bq-tot{font-weight:500}
.bq-n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.bq-m{color:var(--fg-muted);font-size:13px}
.bq-q{height:40px;border-radius:12px;border:1px solid var(--line-2);background:var(--bg);padding:0 14px;font:inherit;color:var(--fg);min-width:0;width:280px;max-width:100%}
.bq-st{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;font-size:12px;white-space:nowrap;background:var(--surface-2,#f2f2f2)}
.bq-st.err{background:var(--err-bg);color:var(--err)}
.bq-st.warn{background:var(--warn-bg);color:var(--warn)}
.bq-st.ok{background:var(--ok-bg);color:var(--ok)}
.bq-go{color:var(--accent-ink);font-size:13px;white-space:nowrap;text-align:right}
.bq-vacio{padding:18px;color:var(--fg-muted);font-size:14px}
@media (max-width:900px){.bq{padding:20px 16px 40px}.bq-h h1{font-size:24px}.bq-o,.bq-go{display:none}.bq-r{--c:var(--cm)!important;padding:11px 14px}}
`

export default function BosqueBpo({ modo, pantalla, onFirma, onFamilia, onCaso, estadoCaso, children }: Props) {
  const [elegido] = useClienteBpo()
  const firmas = useMemo(() => firmasBosque(firmasVisibles(elegido)), [elegido])
  const total = useMemo(() => totalBosque(firmas), [firmas])
  const familias = useMemo(() => (modo === 'familias' ? familiasBosque(firmasVisibles(elegido)) : []), [modo, elegido])
  const casos = useMemo(() => (modo === 'casos' ? casosBosque(firmasVisibles(elegido)) : []), [modo, elegido])
  const [q, setQ] = useState('')
  const nq = norm(q.trim())
  const varias = firmas.length > 1
  const una = firmas.length === 1 ? firmas[0] : undefined
  const corte = firmas[0]?.corte ?? ''
  const plural = varias ? 'familias y clientes' : (una?.perimetro.plural ?? 'familias')

  const famVis = familias.filter((f) => !nq || norm(`${f.nombre} ${f.firma} ${f.familiaId}`).includes(nq))
  const casVis = casos.filter((c) => !nq || norm(`${c.familia} ${c.firma} ${c.cuentaId} ${c.custodio} ${c.veredicto}`).includes(nq))

  const titulo =
    modo === 'familias'
      ? varias
        ? `${total.familias} ${plural} en ${total.firmas} clientes: ${total.patrimonio.totalMmClp} al cierre.`
        : `${una?.nombre ?? ''}: ${total.familias} ${plural}, ${total.patrimonio.totalMmClp} al cierre.`
      : total.casos.total === 0
        ? 'No hay cartolas por trabajar en este corte.'
        : `${total.casos.total} cartolas por trabajar${varias ? ` en ${total.firmas} clientes` : ` de ${una?.nombre ?? ''}`}; ${total.casos.abiertos} ${total.casos.abiertos === 1 ? 'sigue abierta' : 'siguen abiertas'}.`

  const exportar = () => {
    const ctx = hojaContexto([
      ['Pantalla', pantalla],
      ['Clientes', firmas.map((f) => f.nombre).join(', ')],
      ['Corte', fecha(corte)],
      ...(q ? ([['Búsqueda', q]] as [string, string][]) : []),
    ])
    if (modo === 'familias') {
      const cols: Columna<FamiliaBosque>[] = [
        { titulo: 'Cliente', valor: (f) => f.firma },
        { titulo: 'Familia o cliente', valor: (f) => f.nombre },
        { titulo: 'Carteras', valor: (f) => f.carteras },
        { titulo: 'Cuentas', valor: (f) => f.cuentas },
        { titulo: 'Patrimonio por moneda', valor: (f) => f.porMoneda.join(' · ') },
        { titulo: 'Patrimonio en MM CLP', valor: (f) => f.totalMmClp },
        { titulo: 'Cartolas abiertas', valor: (f) => f.abiertos },
      ]
      exportarXLSX(`${pantalla} por familia`, cols, famVis, [ctx])
    } else {
      const cols: Columna<CasoBosque>[] = [
        { titulo: 'Cliente', valor: (c) => c.firma },
        { titulo: 'Prioridad', valor: (c) => c.prioridad },
        { titulo: 'Cuenta', valor: (c) => c.cuentaId },
        { titulo: 'Familia', valor: (c) => c.familia },
        { titulo: 'Custodio', valor: (c) => c.custodio },
        { titulo: 'Cuadre', valor: (c) => c.veredicto },
        { titulo: 'Diferencia', valor: (c) => c.diferencia },
        { titulo: 'Etapa', valor: (c) => c.etapa },
        { titulo: 'En la sesión', valor: (c) => estadoCaso?.(c)?.texto ?? '' },
      ]
      exportarXLSX(`${pantalla} casos del corte`, cols, casVis, [ctx])
    }
  }

  const colsF = '--c:minmax(0,1.6fr) 90px 90px 90px minmax(0,1.2fr) 120px 120px 90px;--cm:minmax(0,1fr) 40px 150px'
  const colsFam = '--c:minmax(0,1.6fr) 80px 80px minmax(0,1.5fr) minmax(0,1.1fr) 110px 70px;--cm:minmax(0,1fr) 92px'
  const colsCas = '--c:44px 110px minmax(0,1.3fr) minmax(0,1.1fr) 140px minmax(0,1fr) 120px minmax(0,1fr) 70px;--cm:28px 76px minmax(0,1fr)'
  const estilo = (v: string) => Object.fromEntries(v.split(';').map((p) => p.split(/:(.*)/s).slice(0, 2))) as React.CSSProperties

  return (
    <div className="bq">
      <style>{CSS}</style>
      <header className="bq-h">
        <div>
          <div className="bq-ey">
            Equipo BPO · {pantalla} · corte {fecha(corte)}
          </div>
          <h1>{titulo}</h1>
        </div>
        <div className="bq-acts">
          <SelectorClienteBpo />
          <button className="btn btn-secondary" type="button" onClick={exportar}>
            Exportar a Excel
          </button>
        </div>
      </header>
      {children}
      <section className="bq-k" aria-label="Resumen del corte">
        <div>
          <span>{varias ? 'Clientes' : 'Cliente'}</span>
          <b>{varias ? total.firmas : (una?.corto ?? '')}</b>
          <small>{varias ? 'firmas que atiende el BPO' : (una?.tipo === 'wealth_manager' ? 'wealth manager' : 'family office')}</small>
        </div>
        <div>
          <span>{plural.charAt(0).toUpperCase() + plural.slice(1)}</span>
          <b>{total.familias}</b>
          <small>
            {total.carteras} carteras · {total.cuentas} cuentas
          </small>
        </div>
        <div>
          <span>Patrimonio</span>
          <b>{total.patrimonio.totalMmClp.replace(' MM CLP', '')}</b>
          <small>MM CLP · USD al dólar observado del {fecha(corte)}</small>
        </div>
        <div>
          <span>Cartolas del período</span>
          <b>
            {total.cartolas.recibidas} de {total.cartolas.esperadas}
          </b>
          <small>
            recibidas · {total.cartolas.tarde} con retraso · {total.cartolas.faltantes} sin recibir
          </small>
        </div>
        <div>
          <span>Cierre del día</span>
          <b>{total.cierre.avance.replace('.', ',')} %</b>
          <small>
            {total.cierre.conciliadas} de {total.cierre.cuentasDia} cuentas-día conciliadas
          </small>
        </div>
      </section>

      {varias ? (
        <section className="bq-sec" aria-labelledby="bq-firmas">
          <div>
            <h2 id="bq-firmas">Por cliente</h2>
            <p className="bq-sub">Cada fila es una firma que atiende el BPO. Ábrela para ver su {modo === 'familias' ? 'vista de carteras' : 'lista de casos'}.</p>
          </div>
          <div className="bq-t" role="table" aria-label="Por cliente">
            <div className="bq-r bq-th" role="row" style={estilo(colsF)}>
              <span role="columnheader">Cliente</span>
              <span role="columnheader" className="bq-n">
                Familias
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Carteras
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Cuentas
              </span>
              <span role="columnheader" className="bq-n">
                Patrimonio
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Cartolas
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Abiertas
              </span>
              <span role="columnheader" />
            </div>
            {firmas.map((f) => (
              <button key={f.id} className="bq-r" type="button" role="row" style={estilo(colsF)} onClick={() => onFirma(f.id)} aria-label={`Abrir ${f.nombre}`}>
                <span role="cell">
                  {f.nombre}
                  <span className="bq-m"> · {f.tipo === 'wealth_manager' ? 'wealth manager' : 'family office'}</span>
                </span>
                <span role="cell" className="bq-n">
                  {f.familias}
                </span>
                <span role="cell" className="bq-n bq-o">
                  {f.carteras}
                </span>
                <span role="cell" className="bq-n bq-o">
                  {f.cuentas}
                </span>
                <span role="cell" className="bq-n">
                  {f.patrimonio.totalMmClp}
                </span>
                <span role="cell" className="bq-n bq-o">
                  {f.cartolas.recibidas}/{f.cartolas.esperadas}
                </span>
                <span role="cell" className="bq-n bq-o">
                  {f.casos.abiertos}
                </span>
                <span role="cell" className="bq-go">
                  Abrir →
                </span>
              </button>
            ))}
            <div className="bq-r bq-tot" role="row" style={estilo(colsF)}>
              <span role="cell">Total BPO</span>
              <span role="cell" className="bq-n">
                {total.familias}
              </span>
              <span role="cell" className="bq-n bq-o">
                {total.carteras}
              </span>
              <span role="cell" className="bq-n bq-o">
                {total.cuentas}
              </span>
              <span role="cell" className="bq-n">
                {total.patrimonio.totalMmClp}
              </span>
              <span role="cell" className="bq-n bq-o">
                {total.cartolas.recibidas}/{total.cartolas.esperadas}
              </span>
              <span role="cell" className="bq-n bq-o">
                {total.casos.abiertos}
              </span>
              <span role="cell" />
            </div>
          </div>
        </section>
      ) : null}

      <section className="bq-sec" aria-labelledby="bq-lista">
        <div className="bq-sh">
          <div>
            <h2 id="bq-lista">{modo === 'familias' ? `${plural.charAt(0).toUpperCase() + plural.slice(1)} por cliente` : 'Casos del corte'}</h2>
            <p className="bq-sub">
              {modo === 'familias'
                ? `Patrimonio de cada ${varias ? 'familia o cliente' : (una?.perimetro.singular ?? 'familia')} por moneda y en MM CLP. Clic para abrir su vista.`
                : 'Cuentas-día que no cuadran sin toque, en el orden de trabajo de cada cliente. Clic para abrir la cartola.'}
            </p>
          </div>
          <input className="bq-q" type="search" placeholder={modo === 'familias' ? 'Buscar familia o cliente' : 'Buscar cuenta, familia o custodio'} aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {modo === 'familias' ? (
          <div className="bq-t" role="table" aria-label={`${plural} por cliente`}>
            <div className="bq-r bq-th" role="row" style={estilo(colsFam)}>
              <span role="columnheader">Familia o cliente</span>
              <span role="columnheader" className="bq-n bq-o">
                Carteras
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Cuentas
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Por moneda
              </span>
              <span role="columnheader" className="bq-n">
                MM CLP
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Abiertas
              </span>
              <span role="columnheader" />
            </div>
            {firmas.map((f) => {
              const filas = famVis.filter((x) => x.firmaId === f.id)
              if (filas.length === 0) return null
              return (
                <div key={f.id} role="rowgroup">
                  {varias ? (
                    <div className="bq-g" role="row">
                      {f.nombre} · {filas.length} {filas.length === 1 ? f.perimetro.singular : f.perimetro.plural}
                    </div>
                  ) : null}
                  {filas.map((x) => (
                    <button key={x.clave} className="bq-r" type="button" role="row" style={estilo(colsFam)} onClick={() => onFamilia?.(x)} aria-label={`Abrir ${x.nombre} de ${x.firma}`}>
                      <span role="cell">
                        {x.nombre}
                        <span className="bq-m"> · {x.familiaId}</span>
                      </span>
                      <span role="cell" className="bq-n bq-o">
                        {x.carteras}
                      </span>
                      <span role="cell" className="bq-n bq-o">
                        {x.cuentas}
                      </span>
                      <span role="cell" className="bq-n bq-o bq-m">
                        {x.porMoneda.join(' · ')}
                      </span>
                      <span role="cell" className="bq-n">
                        {x.totalMmClp.replace(' MM CLP', '')}
                      </span>
                      <span role="cell" className="bq-n bq-o">
                        {x.abiertos > 0 ? <span className="bq-st err">{x.abiertos}</span> : '—'}
                      </span>
                      <span role="cell" className="bq-go">
                        Abrir →
                      </span>
                    </button>
                  ))}
                </div>
              )
            })}
            {famVis.length === 0 ? <div className="bq-vacio">Ninguna familia coincide con «{q}».</div> : null}
          </div>
        ) : (
          <div className="bq-t" role="table" aria-label="Casos del corte">
            <div className="bq-r bq-th" role="row" style={estilo(colsCas)}>
              <span role="columnheader">#</span>
              <span role="columnheader">Cuenta</span>
              <span role="columnheader">Familia</span>
              <span role="columnheader" className="bq-o">
                Custodio
              </span>
              <span role="columnheader" className="bq-o">
                Cuadre
              </span>
              <span role="columnheader" className="bq-n bq-o">
                Diferencia
              </span>
              <span role="columnheader" className="bq-o">
                Etapa
              </span>
              <span role="columnheader" className="bq-o">
                En la sesión
              </span>
              <span role="columnheader" />
            </div>
            {firmas.map((f) => {
              const filas = casVis.filter((x) => x.firmaId === f.id)
              if (filas.length === 0) return null
              return (
                <div key={f.id} role="rowgroup">
                  {varias ? (
                    <div className="bq-g" role="row">
                      {f.nombre} · {filas.length} {filas.length === 1 ? 'caso' : 'casos'}
                    </div>
                  ) : null}
                  {filas.map((x) => {
                    const e = estadoCaso?.(x) ?? null
                    return (
                      <button key={x.clave} className="bq-r" type="button" role="row" style={estilo(colsCas)} onClick={() => onCaso?.(x)} aria-label={`Abrir la cartola ${x.cuentaId} de ${x.familia}`}>
                        <span role="cell" className="bq-m">
                          {x.prioridad}
                        </span>
                        <span role="cell">{x.cuentaId}</span>
                        <span role="cell">{x.familia}</span>
                        <span role="cell" className="bq-o bq-m">
                          {x.custodio}
                        </span>
                        <span role="cell" className="bq-o">
                          <span className={`bq-st ${x.tono}`}>{x.veredicto}</span>
                        </span>
                        <span role="cell" className="bq-n bq-o">
                          {x.diferencia}
                        </span>
                        <span role="cell" className="bq-o bq-m">
                          {x.etapa}
                        </span>
                        <span role="cell" className="bq-o">
                          {e ? <span className={`bq-st ${e.tono}`}>{e.texto}</span> : null}
                        </span>
                        <span role="cell" className="bq-go">
                          Abrir →
                        </span>
                      </button>
                    )
                  })}
                </div>
              )
            })}
            {casVis.length === 0 ? <div className="bq-vacio">{q ? `Ningún caso coincide con «${q}».` : 'No hay cartolas por trabajar en este corte.'}</div> : null}
          </div>
        )}
      </section>
    </div>
  )
}
