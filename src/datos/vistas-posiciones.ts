// Vista «Posiciones» del lado BPO. Lee las posiciones del JSON (una por cuenta e instrumento, con su valor en la moneda
// base de la cartera y los últimos 12 cierres) y las filtra y ordena. No suma, no convierte monedas ni calcula pesos.
import { DATOS, SIN_DATO, alcance, carterasDeFamilia, conDato, patrimonioCartera, rotuloCorte } from '@/datos/vistas'
import { compararDecimal, custodio, cuenta, instrumento, nombreFamilia } from '@/varenne/lectura'
import { cantidad, etiquetaMoneda, fecha, mesCorto, millones, monto, numero, porcentaje, signo } from '@/varenne/formato'
import type { Posicion, ResumenMoneda } from '@/varenne/tipos'

export type Nivel = 'port' | 'cta'
export type Metrica = 'val' | 'qty' | 'var'

export interface FiltroPosiciones {
  nivel: Nivel
  /** Familia elegida o 'all'. */
  cli: string
  /** Carteras elegidas. */
  carteras: readonly string[]
  /** Cuentas excluidas (solo en el nivel «Cuenta»). */
  ctasOff: readonly string[]
  tipo: string
  moneda: string
  custodio: string
  q: string
  /** Cuántos cierres mostrar: '3', '6', 'ytd' o 'all'. */
  rango: string
}

export const ETIQUETA_TIPO: Record<string, string> = {
  accion: 'Acción',
  etf: 'ETF',
  bono: 'Renta fija',
  deposito: 'Renta fija',
  nota: 'Renta fija',
  fondo_mutuo: 'Fondo mutuo',
  fondo_inversion: 'Fondo de inversión',
  caja: 'Caja',
  derivado: 'Derivado',
  otro: 'Otro',
}

export const RANGOS: { id: string; n: string }[] = [
  { id: '3', n: 'Últimos 3 cierres' },
  { id: '6', n: 'Últimos 6 cierres' },
  { id: 'ytd', n: 'Año 2026' },
  { id: 'all', n: 'Todos (12)' },
]

export const familias = () => DATOS.familias.map((f) => ({ id: f.id, nombre: f.nombre }))
export const carterasDe = (cli: string) => DATOS.carteras.filter((c) => cli === 'all' || c.familiaId === cli)

/** Clave de alcance que coincide exactamente con la selección (para leer sus totales ya calculados), o null. */
export function claveExacta(carteras: readonly string[]): string | null {
  if (carteras.length === 0) return null
  if (carteras.length === 1) return `cartera:${carteras[0] ?? ''}`
  const igual = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x))
  if (igual(carteras, DATOS.carteras.map((c) => c.id))) return 'organizacion'
  for (const f of DATOS.familias) {
    if (igual(carteras, carterasDeFamilia(f.id).map((c) => c.id))) return `familia:${f.id}`
  }
  return null
}

export interface LineaPos {
  key: string
  p: Posicion
  nemo: string
  nombre: string
  tipo: string
  unidad: string
  unidadSub: string
  cuentaTxt: string
  custodioId: string
}

/** Posiciones que cumplen la selección y los filtros. */
export function lineas(f: FiltroPosiciones): LineaPos[] {
  const q = f.q.trim().toLowerCase()
  return DATOS.posiciones
    .filter((p) => {
      if (!f.carteras.includes(p.carteraId)) return false
      if (f.nivel === 'cta' && f.ctasOff.includes(p.cuentaId)) return false
      if (f.custodio !== 'all' && p.custodioId !== f.custodio) return false
      const ins = instrumento(p.instrumentoId)
      if (!ins) return false
      if (f.tipo !== 'all' && (ETIQUETA_TIPO[ins.tipo] ?? 'Otro') !== f.tipo) return false
      if (f.moneda !== 'all' && etiquetaMoneda(ins.moneda) !== f.moneda) return false
      if (q && `${ins.nemotecnico ?? ''} ${ins.nombre}`.toLowerCase().indexOf(q) < 0) return false
      return true
    })
    .map((p) => {
      const ins = instrumento(p.instrumentoId)
      const cta = cuenta(p.cuentaId)
      const cart = DATOS.carteras.find((c) => c.id === p.carteraId)
      const cus = custodio(p.custodioId)
      const port = f.nivel === 'port'
      return {
        key: p.id,
        p,
        nemo: ins?.nemotecnico ?? ins?.isin ?? p.instrumentoId,
        nombre: ins?.nombre ?? 'Instrumento no encontrado',
        tipo: ETIQUETA_TIPO[ins?.tipo ?? 'otro'] ?? 'Otro',
        unidad: port ? (cart?.nombre ?? p.carteraId) : `${cta?.referencia ?? ''} · ${cart?.nombre ?? ''}`,
        unidadSub: port ? `${cta?.id ?? ''} · ${cus?.nombre ?? ''}` : `${cus?.nombre ?? ''} · ${etiquetaMoneda(p.monedaBase)}`,
        cuentaTxt: cta?.id ?? '',
        custodioId: p.custodioId,
      }
    })
}

export const mesesDisponibles = (): string[] => {
  const primero = DATOS.posiciones[0]
  return (primero?.porMes ?? []).map((m) => m.fecha).reverse()
}

/** Cierres (del más nuevo al más antiguo) que entran en el rango elegido. */
export function cierresDelRango(rango: string): string[] {
  const todos = mesesDisponibles()
  if (rango === '3') return todos.slice(0, 3)
  if (rango === '6') return todos.slice(0, 6)
  if (rango === 'ytd') return todos.filter((x) => x.startsWith(DATOS.firma.corte.slice(0, 4)))
  return todos
}

export const celdaMes = (p: Posicion, fechaMes: string) => p.porMes.find((m) => m.fecha === fechaMes)

export function textoMetrica(p: Posicion, fechaMes: string, m: Metrica): { t: string; vacio: boolean } {
  const c = celdaMes(p, fechaMes)
  if (!c) return { t: '—', vacio: true }
  if (m === 'val') return { t: monto(c.valor, p.monedaBase), vacio: false }
  if (m === 'qty') return { t: cantidad(c.cantidad, instrumento(p.instrumentoId)?.decimalesCantidad ?? 0), vacio: false }
  return { t: porcentaje(c.variacionPrecioPct, 2, true), vacio: c.variacionPrecioPct === null }
}

/** ¿cambió la cantidad frente al cierre anterior? (comparación de textos, sin restar). */
export function cambioCantidad(p: Posicion, fechaMes: string): boolean {
  const i = p.porMes.findIndex((m) => m.fecha === fechaMes)
  const ant = i > 0 ? p.porMes[i - 1] : undefined
  const cur = p.porMes[i]
  return !!cur && !!ant && compararDecimal(cur.cantidad, ant.cantidad) !== 0
}

export interface ResumenSeleccion {
  clave: string | null
  nombre: string
  /** Patrimonio por moneda del alcance exacto (nunca sumadas). */
  monedas: readonly ResumenMoneda[]
  serie: { etiqueta: string; valor: string }[]
}

export function resumenSeleccion(carteras: readonly string[]): ResumenSeleccion {
  const clave = claveExacta(carteras)
  const a = clave ? alcance(clave) : undefined
  const mon = a?.monedas ?? []
  return {
    clave,
    nombre: a?.nombre ?? '',
    monedas: mon,
    serie: (mon[0]?.serie ?? []).map((s) => ({ etiqueta: fecha(s.fecha), valor: s.valor })),
  }
}

export interface Ficha {
  k: string
  v: string
  u: string
  s: string
}

export function fichas(sel: ResumenSeleccion, filas: LineaPos[], cierres: string[]): Ficha[] {
  const m0 = sel.monedas[0]
  const m1 = sel.monedas[1]
  const valor = m0 ? millones(m0.patrimonio, m0.moneda) : null
  const partes = valor ? valor.split(' MM ') : null
  const ctas = new Set(filas.map((l) => l.p.cuentaId))
  return [
    {
      k: `Valor al ${fecha(DATOS.firma.corte)}`,
      v: partes ? (partes[0] ?? SIN_DATO) : SIN_DATO,
      u: partes ? `MM ${partes[1] ?? ''}` : '',
      s: partes
        ? m1
          ? `y ${millones(m1.patrimonio, m1.moneda)} · monedas separadas`
          : rotuloCorte()
        : 'elige una cartera o una familia completa para ver el patrimonio',
    },
    {
      k: 'No realizado',
      v: m0 ? conDato(m0.noRealizado, (x) => millones(x, m0.moneda).split(' MM ')[0] ?? SIN_DATO) : SIN_DATO,
      u: m0 ? `MM ${m0.moneda}` : '',
      s: m0 ? `costo ${millones(m0.costo, m0.moneda)} · no es rentabilidad` : 'solo con una cartera o una familia completa',
    },
    {
      k: 'Posiciones',
      v: numero(String(filas.length)),
      u: '',
      s: `en ${numero(String(ctas.size))} ${ctas.size === 1 ? 'cuenta' : 'cuentas'}`,
    },
    {
      k: 'Cierres',
      v: numero(String(cierres.length)),
      u: '',
      s: cierres.length ? `${mesCorto(cierres[cierres.length - 1] ?? '')} al ${mesCorto(cierres[0] ?? '')}` : '—',
    },
  ]
}

export { nombreFamilia, patrimonioCartera, signo }
