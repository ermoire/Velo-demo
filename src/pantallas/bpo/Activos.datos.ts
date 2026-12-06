// Datos de Activos (BPO), leídos de Quillay Patrimonial. Solo busca, filtra, cuenta y da formato.
import { DATOS, ETIQUETA_CLASE, custodio, precioDe } from '@/varenne/lectura'
import { fecha, monto, numero, precio } from '@/varenne/formato'
import type { Instrumento, Preparacion } from '@/varenne/tipos'
import { SIN_DATO, rotuloCorte } from '@/datos/vistas'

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

const carterasPorInstrumento = new Map<string, Set<string>>()
const custodiosPorInstrumento = new Map<string, Set<string>>()
for (const p of DATOS.posiciones) {
  const a = carterasPorInstrumento.get(p.instrumentoId) ?? new Set<string>()
  a.add(p.carteraId)
  carterasPorInstrumento.set(p.instrumentoId, a)
  const b = custodiosPorInstrumento.get(p.instrumentoId) ?? new Set<string>()
  b.add(p.custodioId)
  custodiosPorInstrumento.set(p.instrumentoId, b)
}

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
  const n = carterasPorInstrumento.get(i.id)?.size ?? 0
  const cs = [...(custodiosPorInstrumento.get(i.id) ?? [])].map((c) => custodio(c)?.nombre ?? c)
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
    issuer: i.emisor ?? SIN_DATO,
    nPort: `${n} ${n === 1 ? 'cartera' : 'carteras'}`,
    custs: cs.length ? cs.join(' · ') : 'Sin custodio',
    src: pr?.fuente ?? SIN_DATO,
    freq: pr ? `Precio al ${fecha(pr.fecha)}` : SIN_DATO,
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

export const activos = (): FilaActivo[] => DATOS.instrumentos.map(aFila)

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
      n: DATOS.instrumentos.filter((i) => impedido(i.preparacion, k)).length,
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
  `Preparación por propósito: identidad, términos para valorizar, flujos calculables y apto para publicar · ${DATOS.instrumentos.length} activos · ${rotuloCorte()}`

/** Bajada del título según la pestaña (como en el HTML de referencia). */
export const metaDe = (tab: string): string => {
  const n = `${DATOS.instrumentos.length} activos · ${rotuloCorte()}`
  if (tab === 'mkt')
    return `Datos de mercado · opcional: varenne no depende de esta vista para cuadrar · ${n}`
  if (tab === 'attr') return `Complétalos aquí o pídele a varenne un cambio en lote · ${n}`
  if (tab === 'hist')
    return `Del más nuevo al más antiguo · filtra por fecha, activo, tipo, campo, quién lo hizo o estado · ordena con un clic en cada columna · ${rotuloCorte()}`
  if (tab === 'apr')
    return 'Altas manuales y cambios de condiciones · cuatro ojos: quien propone no aprueba · se usan para valorizar solo después de aprobados'
  return meta()
}

export const asof = (): string => `al corte ${fecha(DATOS.firma.corte)}`

export interface FichaActivo {
  ids: string
  name: string
  cls: string
  ccy: string
  issuer: string
  nPort: string
  est: string
  pchip: string
  pstate: string
  impCls: string
  imp: string
  consult: string
  secciones: { titulo: string; filas: { k: string; v: string }[] }[]
}

export const ficha = (id: string): FichaActivo | null => {
  const i = DATOS.instrumentos.find((x) => x.id === id)
  if (!i) return null
  const f = aFila(i)
  const pr = precioDe(id)
  const fo = i.fondo
  const secciones: FichaActivo['secciones'] = [
    {
      titulo: 'Definición',
      filas: [
        { k: 'Tipo', v: ETIQUETA_TIPO[i.tipo] },
        { k: 'Clase · subclase', v: `${ETIQUETA_CLASE[i.clase]} · ${i.subclase}` },
        { k: 'Mercado', v: i.mercado },
        { k: 'Código', v: f.ids },
        { k: 'Decimales de la cantidad', v: numero(String(i.decimalesCantidad)) },
      ],
    },
    {
      titulo: 'Preparación por propósito',
      filas: ORDEN.map((k) => ({ k: NOMBRE_PROPÓSITO[k], v: textoDe(k, i.preparacion) })),
    },
    {
      titulo: 'Precio al corte',
      filas: pr
        ? [
            { k: 'Precio', v: precio(pr.precio, pr.moneda) },
            { k: 'Fecha del precio', v: fecha(pr.fecha) },
            { k: 'Fuente', v: pr.fuente },
            { k: 'Política', v: pr.politica.version },
          ]
        : [{ k: 'Precio', v: SIN_DATO }],
    },
  ]
  if (fo) {
    secciones.push({
      titulo: 'Ficha del fondo',
      filas: [
        { k: 'Administradora', v: fo.administradora },
        { k: 'Serie', v: fo.serie },
        { k: 'Patrimonio del fondo', v: fo.patrimonio ? monto(fo.patrimonio, i.moneda) : SIN_DATO },
        { k: 'Partícipes', v: fo.participes === null ? SIN_DATO : numero(String(fo.participes)) },
      ],
    })
  }
  const e = precioDe(id)?.categoria
  return {
    ids: f.ids,
    name: f.name,
    cls: ETIQUETA_CLASE[i.clase],
    ccy: i.moneda === 'CLF' ? 'UF' : i.moneda,
    issuer: f.issuer,
    nPort: f.nPort,
    est: 'Activo',
    pchip: e === 'OK' ? 'c-ok' : e === 'DESFASADO' || e === 'ARRASTRADO' ? 'c-stale' : 'c-pend',
    pstate:
      e === 'OK'
        ? 'Precio al día'
        : e === 'DESFASADO'
          ? 'Precio desfasado'
          : e === 'ARRASTRADO'
            ? 'Precio arrastrado'
            : 'Precio con reparo',
    impCls: f.impedido ? 'imp' : '',
    imp: f.impedido ? f.rdNext : 'Sin impedimentos',
    consult: 'Estado de preparación al corte.',
    secciones,
  }
}
