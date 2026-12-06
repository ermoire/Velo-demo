// Mi día (BPO) · el bosque de los clientes: primero las 4 firmas (avance del cierre, cuentas-día liberadas, cartolas
// recibidas, casos abiertos y patrimonio, con el total), luego la firma elegida con sus familias y, al abrir una
// familia, cada cuenta-día con sus casos. La elección de cliente es la del selector compartido (useClienteBpo).
import { useState } from 'react'
import { TODAS } from '@/datos/cliente-bpo'
import { numero } from '@/varenne/formato'
import { exportarCSV, hojaContexto, exportarXLSX, type Columna } from '@/comp/exportar'
import { ENVIOS_VALORIZACION, haceCuanto, useAhora, useMapa } from '@/comp/sesion'
import type { DiaAgregado, DiaFirma, FamiliaDia } from './Main.firmas'

const pct = (avance: string): string => `${numero(avance, 1)} %`
const ESTADO_TONO: Record<string, string> = { Conciliado: 'st-ok', 'En curso': 'st-run', 'Con bloqueos': 'st-warn' }
const VISIBLES = 8

const COLS_FIRMAS: Columna<DiaFirma>[] = [
  { titulo: 'Cliente', valor: (f) => f.nombre },
  { titulo: 'Familias o clientes', valor: (f) => f.resumen.familias },
  { titulo: 'Avance del cierre', valor: (f) => pct(f.resumen.cierre.avance) },
  { titulo: 'Estado', valor: (f) => f.resumen.cierre.estado },
  { titulo: 'Cuentas-día liberadas', valor: (f) => `${f.liberadas} de ${f.cuentasDia}` },
  { titulo: 'Cartolas recibidas', valor: (f) => `${f.resumen.cartolas.recibidas} de ${f.resumen.cartolas.esperadas}` },
  { titulo: 'Casos abiertos', valor: (f) => f.casosAbiertos },
  { titulo: 'Patrimonio', valor: (f) => f.resumen.patrimonio.totalMmClp },
]
const COLS_FAMILIAS: Columna<FamiliaDia>[] = [
  { titulo: 'Familia o cliente', valor: (f) => f.nombre },
  { titulo: 'Cuentas-día liberadas', valor: (f) => `${f.liberadas} de ${f.total}` },
  { titulo: 'En proceso', valor: (f) => f.enProceso },
  { titulo: 'Casos abiertos', valor: (f) => f.abiertos },
  { titulo: 'Archivos sin recibir', valor: (f) => f.faltantes },
]

function Barra({ ok, wa = 0, total, aria }: { ok: number; wa?: number; total: number; aria: string }) {
  const w = (n: number) => (total ? `${((100 * n) / total).toFixed(1)}%` : '0%')
  return (
    <span className="md-bq-bar" role="img" aria-label={aria}>
      <i className="ok" style={{ width: w(ok) }} />
      {wa ? <i className="wa" style={{ width: w(wa) }} /> : null}
    </span>
  )
}

function Familia({ f, abierta, alternar }: { f: FamiliaDia; abierta: boolean; alternar: () => void }) {
  return (
    <div className={`md-bq-fam ${abierta ? 'open' : ''}`}>
      <button className="md-bq-r md-bq-rf" type="button" aria-expanded={abierta} onClick={alternar}>
        <span className="md-bq-c1">
          <b>{f.nombre}</b>
          <small>
            {f.total} {f.total === 1 ? 'cuenta-día' : 'cuentas-día'}
          </small>
        </span>
        <span className="md-bq-c">
          <span className="md-bq-k">Liberadas</span>
          <span className="md-bq-v">
            {f.liberadas} de {f.total}
          </span>
          <Barra ok={f.liberadas} wa={f.enProceso} total={f.total} aria={`${f.nombre}: ${f.liberadas} liberadas de ${f.total}`} />
        </span>
        <span className="md-bq-c">
          <span className="md-bq-k">Casos abiertos</span>
          <span className="md-bq-v">{f.abiertos}</span>
        </span>
        <span className="md-bq-c">
          <span className="md-bq-k">Archivos</span>
          <span className={`md-bq-v ${f.faltantes ? 'md-bq-warn' : ''}`}>{f.faltantes ? `${f.faltantes} sin recibir` : 'Completos'}</span>
        </span>
        <svg className="md-bq-ch" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M6 8l4 4 4-4" />
        </svg>
      </button>
      {abierta ? (
        <ul className="md-bq-ctas" aria-label={`Cuentas-día de ${f.nombre}`}>
          {f.cuentas.map((c) => (
            <li key={c.clave} className="md-bq-cta">
              <span className="md-bq-c1">
                <b>{c.cuenta}</b>
                <small>
                  {c.cartera} · {c.veredicto}
                </small>
              </span>
              <span>
                <span className={`chip st-${c.tono}`}>{c.estado}</span>
              </span>
              <span className="md-bq-casos">
                {c.casos.length === 0 ? <span className="mini">Sin casos</span> : null}
                {c.casos.map((k) => (
                  <span key={k.clave} className="md-bq-caso">
                    <span className={`chip st-${k.tono}`}>{k.estado}</span>
                    <span>{k.titulo}</span>
                  </span>
                ))}
                {c.faltaArchivo ? <span className="mini md-bq-warn">{c.faltaArchivo}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export default function Bosque({ dia, elegido, elegir, rotulo }: { dia: DiaAgregado; elegido: string; elegir: (id: string) => void; rotulo: string }) {
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({})
  const [todas, setTodas] = useState(false)
  const envios = useMapa(ENVIOS_VALORIZACION)
  const ahora = useAhora()
  const firma = elegido !== TODAS ? dia.firmas[0] : undefined

  if (!firma) {
    const t = dia.total
    return (
      <section className="md-bq" aria-label="Tus clientes">
        <div className="md-bq-h">
          <div>
            <h2>Tus {dia.firmas.length} clientes</h2>
            <span className="mini">
              {dia.familias} familias y clientes · {dia.cuentasDia} cuentas-día · {rotulo} · elige un cliente para ver sus familias
            </span>
          </div>
          <button
            className="btn btn-secondary tk-sm"
            type="button"
            onClick={() => exportarXLSX('Mi día · clientes', COLS_FIRMAS, dia.firmas, [hojaContexto([['Alcance', 'Todos los clientes'], ['Corte', rotulo]])])}
          >
            Exportar
          </button>
        </div>
        <div className="md-bq-t" role="list">
          <div className="md-bq-r md-bq-hd" aria-hidden="true">
            <span>Cliente</span>
            <span>Avance del cierre</span>
            <span>Cuentas-día liberadas</span>
            <span>Cartolas recibidas</span>
            <span>Casos abiertos</span>
            <span>Patrimonio</span>
            <span />
          </div>
          {dia.firmas.map((f) => {
            const env = envios[f.id]
            return (
              <button key={f.id} className="md-bq-r" type="button" role="listitem" onClick={() => elegir(f.id)} aria-label={`Ver ${f.nombre}`}>
                <span className="md-bq-c1">
                  <b>{f.nombre}</b>
                  <small>
                    {f.resumen.familias} {f.perimetro.plural} · {f.resumen.cuentas} cuentas
                  </small>
                  {env ? (
                    <span className="chip st-ok">
                      {env.cartolas.length} enviadas a valorización · {haceCuanto(env.en, ahora)}
                    </span>
                  ) : null}
                </span>
                <span className="md-bq-c">
                  <span className="md-bq-k">Avance del cierre</span>
                  <span className="md-bq-v">
                    {pct(f.resumen.cierre.avance)} <span className={`chip ${ESTADO_TONO[f.resumen.cierre.estado] ?? ''}`}>{f.resumen.cierre.estado}</span>
                  </span>
                  <Barra ok={f.resumen.cierre.conciliadas} total={f.resumen.cierre.cuentasDia} aria={`Avance del cierre ${pct(f.resumen.cierre.avance)}`} />
                </span>
                <span className="md-bq-c">
                  <span className="md-bq-k">Liberadas</span>
                  <span className="md-bq-v">
                    {f.liberadas} de {f.cuentasDia}
                  </span>
                  <Barra ok={f.liberadas} wa={f.enProceso} total={f.cuentasDia} aria={`${f.liberadas} cuentas-día liberadas de ${f.cuentasDia}`} />
                </span>
                <span className="md-bq-c">
                  <span className="md-bq-k">Cartolas</span>
                  <span className="md-bq-v">
                    {f.resumen.cartolas.recibidas} de {f.resumen.cartolas.esperadas}
                  </span>
                  <small className={f.resumen.cartolas.faltantes ? 'md-bq-warn' : ''}>
                    {f.resumen.cartolas.faltantes ? `${f.resumen.cartolas.faltantes} sin recibir` : 'todas recibidas'}
                  </small>
                </span>
                <span className="md-bq-c">
                  <span className="md-bq-k">Casos abiertos</span>
                  <span className="md-bq-v">{f.casosAbiertos}</span>
                  <small>{f.esperanFirma} esperan a la firma</small>
                </span>
                <span className="md-bq-c">
                  <span className="md-bq-k">Patrimonio</span>
                  <span className="md-bq-v">{f.resumen.patrimonio.totalMmClp}</span>
                </span>
                <svg className="md-bq-ch md-bq-go" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M8 5l5 5-5 5" />
                </svg>
              </button>
            )
          })}
          <div className="md-bq-r md-bq-tot" role="listitem">
            <span className="md-bq-c1">
              <b>Total</b>
              <small>
                {dia.familias} familias y clientes · {t.cuentas} cuentas
              </small>
            </span>
            <span className="md-bq-c">
              <span className="md-bq-k">Avance del cierre</span>
              <span className="md-bq-v">{pct(t.cierre.avance)}</span>
              <Barra ok={t.cierre.conciliadas} total={t.cierre.cuentasDia} aria={`Avance del cierre total ${pct(t.cierre.avance)}`} />
            </span>
            <span className="md-bq-c">
              <span className="md-bq-k">Liberadas</span>
              <span className="md-bq-v">
                {dia.liberadas} de {dia.cuentasDia}
              </span>
            </span>
            <span className="md-bq-c">
              <span className="md-bq-k">Cartolas</span>
              <span className="md-bq-v">
                {t.cartolas.recibidas} de {t.cartolas.esperadas}
              </span>
              <small>{t.cartolas.faltantes} sin recibir</small>
            </span>
            <span className="md-bq-c">
              <span className="md-bq-k">Casos abiertos</span>
              <span className="md-bq-v">{dia.casosAbiertos}</span>
              <small>{dia.esperanFirma} esperan a la firma</small>
            </span>
            <span className="md-bq-c">
              <span className="md-bq-k">Patrimonio</span>
              <span className="md-bq-v">{t.patrimonio.totalMmClp}</span>
            </span>
            <span />
          </div>
        </div>
      </section>
    )
  }

  const fams = todas ? firma.familias : firma.familias.slice(0, VISIBLES)
  const resto = firma.familias.length - fams.length
  const r = firma.resumen
  return (
    <section className="md-bq" aria-label={`Familias de ${firma.nombre}`}>
      <div className="md-bq-h">
        <div>
          <nav className="md-bq-crumb" aria-label="Ruta">
            <button type="button" onClick={() => elegir(TODAS)}>
              Todos los clientes
            </button>
            <span aria-hidden="true">›</span>
            <b>{firma.nombre}</b>
          </nav>
          <span className="mini">
            {r.familias} {firma.perimetro.plural} · {firma.cuentasDia} cuentas-día · {rotulo} · abre una para ver sus cuentas y casos
          </span>
        </div>
        <button
          className="btn btn-secondary tk-sm"
          type="button"
          onClick={() => exportarCSV(`Mi día · ${firma.nombre}`, COLS_FAMILIAS, firma.familias)}
        >
          Exportar
        </button>
      </div>
      <div className="md-bq-kpi" role="group" aria-label={`Resumen de ${firma.nombre}`}>
        <span>
          <small>Avance del cierre</small>
          <b>{pct(r.cierre.avance)}</b>
          <span className={`chip ${ESTADO_TONO[r.cierre.estado] ?? ''}`}>{r.cierre.estado}</span>
        </span>
        <span>
          <small>Liberadas</small>
          <b>
            {firma.liberadas} de {firma.cuentasDia}
          </b>
        </span>
        <span>
          <small>Cartolas recibidas</small>
          <b>
            {r.cartolas.recibidas} de {r.cartolas.esperadas}
          </b>
          {firma.custodiosSinArchivo.length ? <span className="mini">sin recibir: {firma.custodiosSinArchivo.join(', ')}</span> : null}
        </span>
        <span>
          <small>Casos abiertos</small>
          <b>{firma.casosAbiertos}</b>
          <span className="mini">{firma.esperanFirma} esperan a la firma</span>
        </span>
        <span>
          <small>Patrimonio</small>
          <b>{r.patrimonio.totalMmClp}</b>
        </span>
      </div>
      <div className="md-bq-t" role="list">
        <div className="md-bq-r md-bq-rf md-bq-hd" aria-hidden="true">
          <span>{firma.perimetro.singular === 'cliente' ? 'Cliente' : 'Familia'}</span>
          <span>Cuentas-día liberadas</span>
          <span>Casos abiertos</span>
          <span>Archivos del período</span>
          <span />
        </div>
        {fams.map((f) => (
          <div key={f.clave} role="listitem">
            <Familia f={f} abierta={!!abiertas[f.clave]} alternar={() => setAbiertas((a) => ({ ...a, [f.clave]: !a[f.clave] }))} />
          </div>
        ))}
      </div>
      {resto > 0 || todas ? (
        <button className="btn btn-ghost tk-sm md-bq-more" type="button" onClick={() => setTodas(!todas)}>
          {todas ? 'Mostrar menos' : `Mostrar ${resto} más`}
        </button>
      ) : null}
    </section>
  )
}
