// Cifras antes → después de un cambio de estructura (vista previa del cajón «Editar estructura» y revisión del BPO).
import { deltaEfectivo, type EfectoCambio as Ef } from '@/datos/estructura-edicion'
import { fecha as fechaTxt, millones, numero } from '@/varenne/formato'

/** Cifras antes → después de un cambio (familia, cuenta, libro, portafolio o perímetro). */
export default function Efecto({
  ef,
  cuenta = (id) => id,
}: {
  ef: Ef
  cuenta?: (cuentaId: string) => string
}) {
  const sujeto =
    {
      familia: 'Familia consolidada',
      parte: 'Parte con look-through',
      cuenta: 'Cuenta',
      libro: 'Libro',
      portafolio: 'Portafolio',
      perimetro: 'Perímetro',
    }[ef.sujeto] ?? ef.sujeto
  const deltas = deltaEfectivo(ef)
  const fa =
    ef.faltanteAntes.map((f) => `${numero(f.puntos, 0)} en ${cuenta(f.cuentaId)}`).join(' · ') ||
    'ninguno'
  const fd =
    ef.faltanteDespues.map((f) => `${numero(f.puntos, 0)} en ${cuenta(f.cuentaId)}`).join(' · ') ||
    'ninguno'
  return (
    <div className="ep-efecto" aria-live="polite">
      <span className="ep-kick">
        Efecto en las cifras · {sujeto} al {fechaTxt(ef.fecha)}
      </span>
      {deltas.map((x) => {
        const a = ef.antes.find((y) => y.moneda === x.moneda)
        const dsp = ef.despues.find((y) => y.moneda === x.moneda)
        return (
          <div key={x.moneda} className="ep-efecto-f">
            <span>Efectivo {x.moneda}</span>
            <span>{millones(a?.efectivo ?? '0', x.moneda)}</span>
            <span aria-hidden="true">→</span>
            <b>{millones(dsp?.efectivo ?? '0', x.moneda)}</b>
            <small>
              ({x.delta.startsWith('-') ? '' : '+'}
              {millones(x.delta, x.moneda)})
            </small>
          </div>
        )
      })}
      {fa !== fd ? (
        <div className="ep-efecto-f">
          <span>Puntos sin declarar</span>
          <span>{fa}</span>
          <span aria-hidden="true">→</span>
          <b>{fd}</b>
        </div>
      ) : null}
    </div>
  )
}
