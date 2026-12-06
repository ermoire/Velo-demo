// Lo que se descarga al «Exportar cartolas» de /bpo/carteras: una hoja de resumen (una fila por cartera) y, si se pide,
// una hoja por cartera con sus posiciones al corte. Solo busca y da formato (src/varenne/lectura y formato): las cifras
// son las mismas que muestra la pantalla.
import { aXLSX, aTabla, descargarBlob, nombreArchivo, type Columna, type Tabla } from '@/comp/exportar'
import { DATOS } from '@/datos/vistas'
import { ETIQUETA_CLASE, alcancePorClave, cartera, familia, instrumento, nombreCustodio, perfilDe, rentabilidad } from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, millones, numero, porcentaje, precio } from '@/varenne/formato'
import type { Posicion } from '@/varenne/tipos'

export interface FilaResumenCartola {
  cartera: string
  codigo: string
  familia: string
  perfil: string
  moneda: string
  patrimonio: string
  rentabilidad: string
  posiciones: number
}

export function resumenCartola(carteraId: string, ventana: string): FilaResumenCartola | null {
  const c = cartera(carteraId)
  if (!c) return null
  const r = alcancePorClave(`cartera:${carteraId}`)?.monedas[0]
  const ren = rentabilidad(carteraId, ventana)
  return {
    cartera: c.nombre,
    codigo: c.codigo,
    familia: familia(c.familiaId)?.nombre ?? c.familiaId,
    perfil: perfilDe(c.perfilId)?.nombre ?? c.perfilId,
    moneda: etiquetaMoneda(c.monedaBase),
    patrimonio: r ? millones(r.patrimonio, r.moneda) : '—',
    rentabilidad: ren?.pct ? porcentaje(ren.pct, 2, true) : (ren?.estado ?? '—'),
    posiciones: DATOS.posiciones.filter((p) => p.carteraId === carteraId).length,
  }
}

const COLS_RESUMEN: Columna<FilaResumenCartola>[] = [
  { titulo: 'Cartera', valor: (f) => f.cartera },
  { titulo: 'Código', valor: (f) => f.codigo },
  { titulo: 'Familia', valor: (f) => f.familia },
  { titulo: 'Perfil', valor: (f) => f.perfil },
  { titulo: 'Moneda base', valor: (f) => f.moneda },
  { titulo: 'Patrimonio', valor: (f) => f.patrimonio },
  { titulo: 'Rentabilidad TWR', valor: (f) => f.rentabilidad },
  { titulo: 'Posiciones', valor: (f) => f.posiciones },
]

/** Posiciones de una cartera al corte, como en la pestaña «Posiciones». */
export function tablaPosiciones(carteraId: string): Tabla {
  const r = alcancePorClave(`cartera:${carteraId}`)?.monedas[0]
  const pos = DATOS.posiciones.filter((p) => p.carteraId === carteraId)
  const cols: Columna<Posicion>[] = [
    { titulo: 'Instrumento', valor: (p) => instrumento(p.instrumentoId)?.nombre ?? p.instrumentoId },
    { titulo: 'Clase', valor: (p) => ETIQUETA_CLASE[p.clase] },
    { titulo: 'Custodio', valor: (p) => nombreCustodio(p.custodioId) },
    { titulo: 'Cuenta', valor: (p) => p.cuentaId },
    { titulo: 'Cantidad', valor: (p) => numero(p.cantidad, 4) },
    { titulo: 'Precio', valor: (p) => precio(p.precio, p.monedaInstrumento) },
    { titulo: 'Fecha del precio', valor: (p) => fecha(p.fechaPrecio) },
    { titulo: `Valor (${etiquetaMoneda(r?.moneda ?? 'CLP')})`, valor: (p) => numero(p.valor, decimalesDe(p.monedaBase)) },
    { titulo: 'Peso', valor: (p) => (r?.pesoPosicion[p.id] ? porcentaje(r.pesoPosicion[p.id] ?? null, 2) : '—') },
  ]
  return aTabla(cols, pos)
}

/**
 * Descarga las cartolas elegidas en un .xlsx: hoja «Resumen» (una fila por cartera) y, con `porCartera`, una hoja por
 * cartera con sus posiciones. Devuelve el nombre del archivo y cuántas cartolas lleva.
 */
export function descargarCartolas(ids: readonly string[], ventana: string, rotuloPeriodo: string, firma: string, porCartera: boolean): { archivo: string; n: number } {
  const filas = ids.map((id) => resumenCartola(id, ventana)).filter((f): f is FilaResumenCartola => f !== null)
  const hojas: { nombre: string; tabla: Tabla }[] = [
    { nombre: 'Resumen', tabla: aTabla(COLS_RESUMEN, filas) },
    ...(porCartera ? ids.map((id) => ({ nombre: cartera(id)?.codigo ?? id, tabla: tablaPosiciones(id) })) : []),
    {
      nombre: 'Contexto',
      tabla: {
        encabezados: ['Dato', 'Valor'],
        filas: [
          ['Firma', firma],
          ['Período', rotuloPeriodo],
          ['Corte', fecha(DATOS.firma.corte)],
          ['Corrida', DATOS.snapshot.runId],
          ['Carteras', String(filas.length)],
        ],
      },
    },
  ]
  const archivo = `${nombreArchivo(`cartolas ${firma} ${rotuloPeriodo}`)}.xlsx`
  descargarBlob(archivo, new Blob([aXLSX(hojas) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  return { archivo, n: filas.length }
}
