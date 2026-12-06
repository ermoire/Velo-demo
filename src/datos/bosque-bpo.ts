// «El bosque» de las pantallas BPO de carteras y cartolas: lo que se ve con «Todos los clientes» antes de bajar a una
// firma, una familia, una cuenta y su detalle. Lee las 4 firmas (src/datos/firmas.ts) y suma con decimal.js; las
// pantallas solo pintan. Las cifras por firma reutilizan resumenFirma() (src/datos/universo.ts), así el total de un
// cliente es el mismo en todas las pantallas del BPO.
//
//   firmasBosque(ids)    una fila por firma (familias, carteras, cuentas, patrimonio, cartolas, casos abiertos)
//   totalBosque(ids)     suma de esas firmas (decimal.js)
//   familiasBosque(ids)  una fila por familia o cliente, con su firma y su patrimonio por moneda y en MM CLP
//   casosBosque(ids)     cuentas-día que no cuadran «sin toque» (los casos de la slide de cartola), con su firma
import { Decimal } from '@/varenne/decimal'
import { etiquetaMoneda, millones, numero } from '@/varenne/formato'
import type { CuentaDia, DatosApex } from '@/varenne/tipos'
import { claveGlobal, datosDe, FIRMAS } from './firmas'
import { resumenFirma, totalUniverso, type ResumenFirma, type TotalUniverso } from './universo'

type Dec = InstanceType<typeof Decimal>

/** Dólar observado al corte de la firma (USD/CLP), o null si no lo hay. */
function dolarAlCorte(d: DatosApex): { valor: string; id: string } | null {
  const fx = d.tiposDeCambio.find((t) => t.par === 'USD/CLP' && t.fecha === d.firma.corte)
  return fx ? { valor: fx.valor, id: fx.id } : null
}

/** Casos de la slide de cartola de una firma: cuentas-día que no cuadran sin toque, en el orden del modelo. */
export const casosDeFirma = (d: DatosApex): readonly CuentaDia[] => d.cuentasDia.filter((c) => c.veredicto !== 'CUADRA_SIN_TOQUE')

const abiertos = (cs: readonly CuentaDia[]) => cs.filter((c) => c.veredicto === 'DESCUADRA' || c.veredicto === 'SIN_EVALUAR').length

export interface FirmaBosque extends ResumenFirma {
  /** Casos de cartola del corte (cuentas-día que no cuadran sin toque) y cuántos siguen abiertos. */
  casos: { total: number; abiertos: number }
}

export function firmasBosque(ids: readonly string[] = FIRMAS.map((f) => f.id)): FirmaBosque[] {
  return ids.map((id) => {
    const cs = casosDeFirma(datosDe(id))
    return { ...resumenFirma(id), casos: { total: cs.length, abiertos: abiertos(cs) } }
  })
}

export interface TotalBosque extends TotalUniverso {
  casos: { total: number; abiertos: number }
}

export function totalBosque(fs: readonly FirmaBosque[]): TotalBosque {
  return {
    ...totalUniverso(fs),
    casos: { total: fs.reduce((a, f) => a + f.casos.total, 0), abiertos: fs.reduce((a, f) => a + f.casos.abiertos, 0) },
  }
}

export interface FamiliaBosque {
  /** firmaId/F01: única entre firmas. */
  clave: string
  firmaId: string
  firma: string
  familiaId: string
  nombre: string
  carteras: number
  cuentas: number
  /** Patrimonio por moneda base, ya formateado («3.326,9 MM CLP», «2,07 MM USD»). */
  porMoneda: string[]
  /** CLP + USD × dólar observado del corte, en CLP (0 decimales). Para ordenar y sumar; se muestra con totalMmClp. */
  totalClp: string
  totalMmClp: string
  /** Cuentas-día del corte que no cuadran sin toque, y las que siguen abiertas (no cuadra o sin evaluar). */
  casos: number
  abiertos: number
}

export function familiasBosque(ids: readonly string[] = FIRMAS.map((f) => f.id)): FamiliaBosque[] {
  return ids.flatMap((firmaId) => {
    const d = datosDe(firmaId)
    const f = FIRMAS.find((x) => x.id === firmaId)
    const fx = dolarAlCorte(d)
    const cs = casosDeFirma(d)
    return d.familias.map((x) => {
      const monedas = d.alcances[`familia:${x.id}`]?.monedas ?? []
      const total = monedas
        .reduce((a: Dec, m) => a.plus(m.moneda === 'CLP' ? new Decimal(m.patrimonio) : new Decimal(m.patrimonio).times(fx?.valor ?? '0')), new Decimal(0))
        .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
      const propios = cs.filter((c) => c.familiaId === x.id)
      return {
        clave: claveGlobal(firmaId, x.id),
        firmaId,
        firma: f?.nombre ?? firmaId,
        familiaId: x.id,
        nombre: x.nombre,
        carteras: d.carteras.filter((c) => c.familiaId === x.id).length,
        cuentas: d.cuentas.filter((c) => c.familiaId === x.id).length,
        porMoneda: monedas.map((m) => millones(m.patrimonio, m.moneda)),
        totalClp: total.toFixed(0),
        totalMmClp: millones(total.toFixed(0), 'CLP'),
        casos: propios.length,
        abiertos: abiertos(propios),
      }
    })
  })
}

const VEREDICTO: Record<CuentaDia['veredicto'], string> = {
  CUADRA_SIN_TOQUE: 'Cuadra',
  CUADRA_CON_TOQUE: 'Cuadra con ajuste',
  DESCUADRA: 'No cuadra',
  SIN_EVALUAR: 'Sin evaluar',
  CON_RESIDUAL_ACEPTADO: 'Residual aceptado',
}

export interface CasoBosque {
  clave: string
  firmaId: string
  firma: string
  /** Id de la cuenta-día (para ?cid=). */
  id: string
  /** Prioridad dentro de su firma (1 = primero de la lista de trabajo). */
  prioridad: number
  cuentaId: string
  familia: string
  custodio: string
  veredicto: string
  tono: 'err' | 'warn' | 'ok'
  diferencia: string
  etapa: string
}

export function casosBosque(ids: readonly string[] = FIRMAS.map((f) => f.id)): CasoBosque[] {
  return ids.flatMap((firmaId) => {
    const d = datosDe(firmaId)
    const f = FIRMAS.find((x) => x.id === firmaId)
    return casosDeFirma(d).map((c, i) => ({
      clave: claveGlobal(firmaId, c.id),
      firmaId,
      firma: f?.nombre ?? firmaId,
      id: c.id,
      prioridad: i + 1,
      cuentaId: c.cuentaId,
      familia: d.familias.find((x) => x.id === c.familiaId)?.nombre ?? c.familiaId,
      custodio: d.custodios.find((x) => x.id === c.custodioId)?.nombre ?? c.custodioId,
      veredicto: VEREDICTO[c.veredicto],
      tono: c.veredicto === 'DESCUADRA' || c.veredicto === 'SIN_EVALUAR' ? 'err' : c.veredicto === 'CUADRA_CON_TOQUE' ? 'ok' : 'warn',
      diferencia: c.diferencia === null ? '—' : `${numero(c.diferencia, c.moneda === 'CLP' ? 0 : 2, true)} ${etiquetaMoneda(c.moneda)}`,
      etapa: c.etapa,
    }))
  })
}
