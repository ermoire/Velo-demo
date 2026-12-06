// «Carteras» de Precios en el BPO: con el selector «Cliente», cuántas carteras de cada firma tienen el instrumento.
// Los precios son de mercado (los mismos en todas las firmas); las carteras y posiciones son de cada firma, así que
// se leen de los datos de cada una (src/datos/firmas-carga). Los ids de cartera son locales a cada firma: se cuentan
// por firma. Solo cuenta y da formato.
import { cargarDatos, datosEnCache } from '@/datos/firmas-carga'
import { firmaCatalogo } from '@/datos/firma-seleccion'
import { numero } from '@/varenne/formato'

export interface CarterasInstrumento {
  /** Total de carteras con posición, ya formateado («12»). */
  total: string
  /** Con varios clientes: «Quillay 5 · Arrayán 4 …» (solo los que lo tienen). Vacío con un cliente. */
  porCliente: string
  /** Con varios clientes: «en 3 clientes» (para la celda; el desglose va en el título y en el detalle). */
  enClientes: string
  /** Nombres para el detalle; con varios clientes, «Cartera · Corto». */
  nombres: string[]
}

const promesas = new Map<string, Promise<void>>()
const LISTA: Promise<void> = Object.assign(Promise.resolve(), {
  status: 'fulfilled',
  value: undefined,
})

/** Carga (una vez) los datos de las firmas. Misma promesa por conjunto, marcada como resuelta para `use()`. */
export function prepararCarteras(firmas: readonly string[]): Promise<void> {
  if (!firmas.length || firmas.every((f) => datosEnCache(f))) return LISTA
  const clave = firmas.join(',')
  let p = promesas.get(clave)
  if (!p) {
    const q: Promise<void> = Promise.all(firmas.map((f) => cargarDatos(f))).then(() => {
      Object.assign(q, { status: 'fulfilled', value: undefined })
    })
    p = q
    promesas.set(clave, p)
  }
  return p
}

const memo = new Map<string, Map<string, CarterasInstrumento>>()

/** Carteras por instrumento en las firmas indicadas (deben estar preparadas). */
export function carterasPorInstrumento(
  firmas: readonly string[],
): ReadonlyMap<string, CarterasInstrumento> {
  const clave = firmas.join(',')
  const hecho = memo.get(clave)
  if (hecho) return hecho
  const varias = firmas.length > 1
  // instrumento → firma → ids de cartera
  const por = new Map<string, Map<string, Set<string>>>()
  for (const f of firmas) {
    const d = datosEnCache(f)
    if (!d) continue
    for (const p of d.posiciones) {
      if (!p.carteraId) continue
      const m = por.get(p.instrumentoId) ?? new Map<string, Set<string>>()
      const s = m.get(f) ?? new Set<string>()
      s.add(p.carteraId)
      m.set(f, s)
      por.set(p.instrumentoId, m)
    }
  }
  const out = new Map<string, CarterasInstrumento>()
  for (const [id, m] of por) {
    const lista = firmas.filter((f) => m.has(f))
    const corto = (f: string) => firmaCatalogo(f)?.corto ?? f
    const nombreDe = (f: string, c: string) =>
      datosEnCache(f)?.carteras.find((x) => x.id === c)?.nombre ?? c
    out.set(id, {
      total: numero(String(lista.reduce((a, f) => a + m.get(f)!.size, 0))),
      porCliente: varias ? lista.map((f) => `${corto(f)} ${m.get(f)!.size}`).join(' · ') : '',
      enClientes: varias ? `en ${lista.length} ${lista.length === 1 ? 'cliente' : 'clientes'}` : '',
      nombres: lista.flatMap((f) =>
        [...m.get(f)!].map((c) => (varias ? `${nombreDe(f, c)} · ${corto(f)}` : nombreDe(f, c))),
      ),
    })
  }
  memo.set(clave, out)
  return out
}

export const SIN_CARTERAS: CarterasInstrumento = {
  total: '0',
  porCliente: '',
  enClientes: '',
  nombres: [],
}
