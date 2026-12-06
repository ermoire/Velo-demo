// Proceso del día (BPO) · con «Todos los clientes», el bosque: un resumen de los tres pasos por firma (completitud,
// casuísticas y pase a valorización) con el total. Al elegir una firma se trabaja su proceso completo.
import { exportarXLSX, hojaContexto, type Columna } from '@/comp/exportar'
import { ENVIOS_VALORIZACION, haceCuanto, useAhora, useMapa } from '@/comp/sesion'
import type { ProcesoFirma } from './Proceso.firmas'

const COLS: Columna<ProcesoFirma>[] = [
  { titulo: 'Cliente', valor: (f) => f.nombre },
  { titulo: 'Cartolas completas', valor: (f) => `${f.completas} de ${f.cartolas}` },
  { titulo: 'Archivos sin recibir', valor: (f) => f.incompletas },
  { titulo: 'Casos por resolver', valor: (f) => f.porResolver },
  { titulo: 'Esperando a otros', valor: (f) => f.esperando },
  { titulo: 'Pasan a valorización', valor: (f) => `${f.pasan} de ${f.cartolas}` },
  { titulo: 'Solicitudes a la familia', valor: (f) => f.solicitudes },
]

export default function ProcesoBosque({ filas, elegir, rotulo }: { filas: ProcesoFirma[]; elegir: (id: string) => void; rotulo: string }) {
  const envios = useMapa(ENVIOS_VALORIZACION)
  const ahora = useAhora()
  const suma = (k: (f: ProcesoFirma) => number) => filas.reduce((a, f) => a + k(f), 0)
  const tot = {
    cartolas: suma((f) => f.cartolas),
    completas: suma((f) => f.completas),
    incompletas: suma((f) => f.incompletas),
    porResolver: suma((f) => f.porResolver),
    esperando: suma((f) => f.esperando),
    pasan: suma((f) => f.pasan),
    solicitudes: suma((f) => f.solicitudes),
    familias: suma((f) => f.familias),
  }
  return (
    <section className="pr-bq" aria-label="Proceso por cliente">
      <div className="pr-bq-h">
        <div>
          <h2 className="card-t" style={{ margin: 0 }}>
            El proceso de tus {filas.length} clientes
          </h2>
          <p className="eq-lead">
            {tot.familias} familias y clientes · {tot.cartolas} cartolas · {rotulo}. Elige un cliente para trabajar sus casos, paso a paso.
          </p>
        </div>
        <button
          className="btn btn-secondary tk-sm"
          type="button"
          onClick={() => exportarXLSX('Proceso del día · clientes', COLS, filas, [hojaContexto([['Alcance', 'Todos los clientes'], ['Corte', rotulo]])])}
        >
          Exportar
        </button>
      </div>
      <div className="pr-bq-t" role="list">
        <div className="pr-bq-r pr-bq-hd" aria-hidden="true">
          <span>Cliente</span>
          <span>Paso 1 · Ingesta y completitud</span>
          <span>Paso 2 · Casuísticas</span>
          <span>Paso 3 · Pase a valorización</span>
          <span>Solicitudes</span>
        </div>
        {filas.map((f) => {
          const env = envios[f.id]
          return (
            <button key={f.id} className="pr-bq-r" type="button" role="listitem" aria-label={`Trabajar el proceso de ${f.nombre}`} onClick={() => elegir(f.id)}>
              <span className="pr-bq-c">
                <b>{f.nombre}</b>
                <small>
                  {f.familias} {f.perimetro.plural} · {f.cartolas} cartolas
                </small>
              </span>
              <span className="pr-bq-c">
                <i className="pr-bq-k">Paso 1 · Ingesta y completitud</i>
                <b>
                  {f.completas} de {f.cartolas} completas
                </b>
                <small className={f.incompletas ? 'pr-bq-warn' : ''}>{f.incompletas ? `${f.incompletas} ${f.incompletas === 1 ? 'archivo' : 'archivos'} sin recibir` : 'todo recibido'}</small>
              </span>
              <span className="pr-bq-c">
                <i className="pr-bq-k">Paso 2 · Casuísticas</i>
                <b>{f.porResolver} por resolver</b>
                <small>
                  {f.esperando} esperando a otros{f.resueltosHoy ? ` · ${f.resueltosHoy} resueltos hoy` : ''}
                </small>
              </span>
              <span className="pr-bq-c">
                <i className="pr-bq-k">Paso 3 · Pase a valorización</i>
                <b>
                  {f.pasan} de {f.cartolas} pasan
                </b>
                {env ? (
                  <span className="chip st-ok">
                    {env.cartolas.length} enviadas · {haceCuanto(env.en, ahora)}
                  </span>
                ) : (
                  <small>{f.noPasan} todavía no</small>
                )}
              </span>
              <span className="pr-bq-c">
                <i className="pr-bq-k">Solicitudes</i>
                <b>{f.solicitudes}</b>
                <small>a la familia</small>
              </span>
            </button>
          )
        })}
        <div className="pr-bq-r pr-bq-tot" role="listitem">
          <span className="pr-bq-c">
            <b>Total</b>
            <small>{tot.familias} familias y clientes</small>
          </span>
          <span className="pr-bq-c">
            <i className="pr-bq-k">Paso 1</i>
            <b>
              {tot.completas} de {tot.cartolas} completas
            </b>
            <small>{tot.incompletas} archivos sin recibir</small>
          </span>
          <span className="pr-bq-c">
            <i className="pr-bq-k">Paso 2</i>
            <b>{tot.porResolver} por resolver</b>
            <small>{tot.esperando} esperando a otros</small>
          </span>
          <span className="pr-bq-c">
            <i className="pr-bq-k">Paso 3</i>
            <b>
              {tot.pasan} de {tot.cartolas} pasan
            </b>
          </span>
          <span className="pr-bq-c">
            <i className="pr-bq-k">Solicitudes</i>
            <b>{tot.solicitudes}</b>
          </span>
        </div>
      </div>
    </section>
  )
}
