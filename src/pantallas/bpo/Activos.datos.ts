// Datos de Activos (cuerpo compartido BPO / cliente), del alcance fijado en ./Activos.fuente (la firma activa en el
// cliente; las firmas del selector «Cliente» en el BPO). Solo busca, filtra, cuenta y da formato.
import { ETIQUETA_CLASE } from '@/varenne/lectura'
import { corte, custodio, esUniverso, instrumentos, porCliente, posicionesDe, precioDe } from './Activos.fuente'
import { fecha, monto, numero, precio } from '@/varenne/formato'
import type { Instrumento, Preparacion } from '@/varenne/tipos'
import { rotuloCorte } from '@/datos/vistas'

export type Propósito = 'i' | 't' | 'f' | 'p'
export type FiltroActivo = 'todos' | 'imp' | 'inact' | 'desf' | 'conc' | 'norating'

const ETIQUETA_TIPO: Record<Instrumento['tipo'], string> = {
  accion: 'Acción',
  bono: 'Bono',
  deposito: 'Depósito',
  fondo_mutuo: 'Fondo mutuo',
  fondo_inversion: 'Fondo de inversión',
  etf: 'ETF',
  caja: 'Caja',
  derivado: 'Derivado',
  nota: 'Nota estructurada',
  otro: 'Otro',
}

/** Sigla del estado del propósito: ok, miss, conf, pre, ne, ns, na (clases rd-*). */
const siglaDe = (k: Propósito, p: Preparacion): string => {
  const v = k === 'i' ? p.identidad : k === 't' ? p.terminos : k === 'f' ? p.flujos : p.publicar
  switch (v) {
    case 'Disponible':
      return 'ok'
    case 'Falta':
      return 'miss'
    case 'En conflicto':
      return 'conf'
    case 'Preliminar':
      return 'pre'
    case 'No evaluado':
      return 'ne'
    case 'No soportado':
      return 'ns'
    default:
      return 'na'
  }
}

const NOMBRE_PROPÓSITO: Record<Propósito, string> = {
  i: 'Identidad',
  t: 'Términos para valorizar',
  f: 'Flujos calculables',
  p: 'Apto para publicar',
}
const LETRA: Record<Propósito, string> = { i: 'I', t: 'T', f: 'F', p: 'P' }
const ORDEN: Propósito[] = ['i', 't', 'f', 'p']

const textoDe = (k: Propósito, p: Preparacion): string =>
  k === 'i' ? p.identidad : k === 't' ? p.terminos : k === 'f' ? p.flujos : p.publicar

const impedido = (p: Preparacion, k?: Propósito): boolean =>
  (k ? [k] : ORDEN).some((x) => {
    const s = siglaDe(x, p)
    return s === 'miss' || s === 'conf'
  })

/** Carteras con posición en el activo (las ids de cartera son locales a cada firma: se cuentan por firma). */
const carterasDe = (id: string): number => new Set(posicionesDe(id).map((p) => `${p.firmaId}/${p.carteraId}`)).size
const custodiosDe = (id: string): string[] => [...new Set(posicionesDe(id).map((p) => p.custodioId))]

export interface FilaActivo {
  id: string
  name: string
  ids: string
  tipo: string
  clsCcy: string
  issuer: string
  nPort: string
  custs: string
  src: string
  freq: string
  rd: { k: string; c: string; t: string }[]
  rdA: string
  rdNext: string
  rdNextCls: string
  tipoKey: Instrumento['tipo']
  /** Carteras con posición al corte; 0 = inactivo (sin posiciones). */
  enCarteras: number
  impedido: boolean
  desfasado: boolean
}

const aFila = (i: Instrumento): FilaActivo => {
  const pr = precioDe(i.id)
  const n = carterasDe(i.id)
  const cs = custodiosDe(i.id).map((c) => custodio(c)?.nombre ?? c)
  // Con varios clientes a la vista, «en carteras» se abre por cliente (firma) en lugar de por custodio.
  const pc = esUniverso() ? porCliente(i.id) : []
  const rd = ORDEN.map((k) => ({
    k: LETRA[k],
    c: `rd-${siglaDe(k, i.preparacion)}`,
    t: `${NOMBRE_PROPÓSITO[k]}: ${textoDe(k, i.preparacion).toLowerCase()}`,
  }))
  const primero = ORDEN.find((k) => impedido(i.preparacion, k))
  return {
    id: i.id,
    name: i.nombre,
    ids: [i.isin, i.nemotecnico].filter((x): x is string => !!x).join(' · ') || i.id,
    tipo: ETIQUETA_TIPO[i.tipo],
    clsCcy: `${i.subclase} · ${i.moneda === 'CLF' ? 'UF' : i.moneda}`,
    issuer: i.emisor ?? 'Sin emisor',
    nPort: `${n} ${n === 1 ? 'cartera' : 'carteras'}`,
    custs: pc.length
      ? pc.map((c) => `${c.corto} ${c.carteras}`).join(' · ')
      : cs.length
        ? cs.join(' · ')
        : 'Sin custodio',
    src: pr?.fuente ?? 'Cartola del custodio',
    freq: pr ? `Precio al ${fecha(pr.fecha)}` : 'Sin precio al corte',
    rd,
    rdA: rd.map((d) => d.t).join('; '),
    rdNext: primero
      ? `Falta: ${NOMBRE_PROPÓSITO[primero].toLowerCase()}`
      : i.preparacion.terminos === 'Preliminar'
        ? 'Términos preliminares'
        : 'Sin impedimentos',
    rdNextCls: primero ? 'imp' : '',
    tipoKey: i.tipo,
    enCarteras: n,
    impedido: impedido(i.preparacion),
    desfasado: pr?.categoria === 'DESFASADO' || pr?.categoria === 'ARRASTRADO',
  }
}

export const activos = (): FilaActivo[] => instrumentos().map(aFila)

export const totales = () => {
  const a = activos()
  return {
    total: a.length,
    imp: a.filter((x) => x.impedido).length,
    listos: a.filter((x) => !x.impedido).length,
    desf: a.filter((x) => x.desfasado).length,
    inact: a.filter((x) => x.enCarteras === 0).length,
    porPropósito: ORDEN.map((k) => ({
      k,
      l: { i: 'Identidad', t: 'Términos', f: 'Flujos', p: 'Publicar' }[k],
      n: instrumentos().filter((i) => impedido(i.preparacion, k)).length,
    })),
  }
}

export const tiposPresentes = (): { key: Instrumento['tipo']; nombre: string; n: number }[] => {
  const a = activos()
  const claves = [...new Set(a.map((x) => x.tipoKey))]
  return claves.map((k) => ({
    key: k,
    nombre: ETIQUETA_TIPO[k],
    n: a.filter((x) => x.tipoKey === k).length,
  }))
}

export const titular = (): string => {
  const t = totales()
  return `${t.listos} de ${t.total} activos están listos para lo que aplica; ${t.imp} ${t.imp === 1 ? 'tiene' : 'tienen'} un impedimento concreto.`
}

export const meta = (): string =>
  `Preparación por propósito: identidad, términos para valorizar, flujos calculables y apto para publicar · ${instrumentos().length} activos · ${rotuloCorte()}`

/** Bajada del título según la pestaña (como en el HTML de referencia). */
export const metaDe = (tab: string): string => {
  const n = `${instrumentos().length} activos · ${rotuloCorte()}`
  if (tab === 'mkt')
    return `Datos de mercado · opcional: varenne no depende de esta vista para cuadrar · ${n}`
  if (tab === 'attr') return `Complétalos aquí o pídele a varenne un cambio en lote · ${n}`
  if (tab === 'hist')
    return `Del más nuevo al más antiguo · filtra por fecha, activo, tipo, campo, quién lo hizo o estado · ordena con un clic en cada columna · ${rotuloCorte()}`
  if (tab === 'apr')
    return 'Altas manuales y cambios de condiciones · cuatro ojos: quien propone no aprueba · se usan para valorizar solo después de aprobados'
  return meta()
}

export const asof = (): string => `al corte ${fecha(corte())}`
