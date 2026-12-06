// Ficha de un activo en BPO › Activos: cabecera y pestañas Resumen, Condiciones, Cuponera / Composición /
// Capital y NAV, Valor, Atributos y Documentos e historial. Lee Quillay (instrumento, precio, serie y posiciones)
// y src/datos/extra/activos-ficha.json (lo que Quillay no trae). Solo busca, filtra, ordena, cuenta y da formato:
// las cifras vienen calculadas en los JSON.
import EXTRA from '@/datos/extra/activos-ficha.json'
import { ETIQUETA_CLASE, compararDecimal } from '@/varenne/lectura'
import {
  type PosicionFirma,
  cartera,
  contribucion,
  cortoFirma,
  custodio,
  esUniverso,
  familia,
  instrumento,
  posicionesDe as posicionesFuente,
  precioDe,
  seriePrecio,
  tiposDeCambio,
} from './Activos.fuente'
import {
  anchoBarra,
  cantidad,
  etiquetaMoneda,
  fecha,
  mesCorto,
  millones,
  montoConMoneda,
  numero,
  porcentaje,
  precio,
} from '@/varenne/formato'
import type { CategoriaPrecio, Instrumento, Preparacion } from '@/varenne/tipos'
import { CORTE } from '@/datos/vistas'
import { ALTAS_ACTIVO, DOCUMENTOS_ACTIVO, accionHecha, type DocumentoActivoSesion } from '@/comp/sesion'
import { descargarTexto } from '@/comp/exportar'
import { SESION_ALTAS_VACIA, cambiosDe, siguienteId, type SesionAltas } from './Activos.alta'

// ───────────────────────── tipos del JSON propio ─────────────────────────

interface FilaTermino {
  l: string
  v: string
  u: string
  st: string
  fuente: string
}
interface Flujo {
  n: number | null
  tipo: string
  inicio: string | null
  fin: string | null
  fechaContractual: string
  fechaPago: string
  ajuste: string
  saldo: string
  monto: string
  formula: string
  estado: string
}
interface Terminos {
  grupo: string
  filas: FilaTermino[]
  vigencia: string
  cuponera?: {
    base: string
    unidad: string
    pago: string
    version: string
    motor: string
    verificacion: string
    flujos: Flujo[]
  }
}
interface Composicion {
  fecha: string
  documento: string
  calidad: string
  cobertura: string
  divulgado: string
  noDivulgado: string
  filas: { n: string; id: string; t: string; w: string; ccy: string; cls: string; pais: string }[]
}
interface Capital {
  tipo: string
  remuneracion?: string
  dividendo?: { porCuota: string; fecha: string }
  dividendosAnio?: string
  fechaValor?: string
  recepcion?: string
  plazo?: string
  pendiente?: string
  avisos?: string
  ultimoAviso?: string
  proximoAviso?: string
  fechaNav?: string
  vintage?: string
}
interface Atributos {
  sector: string
  region: string
  liquidez: string
  esg: string
  definidoPor: string
  fecha: string
}
interface Documento {
  nombre: string
  fecha: string
  hash: string
}
interface Version {
  v: string
  estado: string
  vigencia: string
  cambio: string
  quien: string
  evidencia: string
}
interface Extra {
  terminos: Record<string, Terminos>
  composicion: Record<string, Composicion>
  capital: Record<string, Capital>
  contribucion: Record<string, string>
  atributos: Record<string, Atributos>
  documentos: Record<string, Documento[]>
  versiones: Record<string, Version[]>
}
const X = EXTRA as unknown as Extra

// ───────────────────────── etiquetas ─────────────────────────

export type Pestaña = 'res' | 'cond' | 'cup' | 'comp' | 'cap' | 'val' | 'at' | 'doc'
export type Familia = 'bono' | 'deposito' | 'fondo' | 'alternativo' | 'otro'
export type Horizonte = '30' | '90' | '365' | 'vto' | 'all'
export type TipoFlujo = 'all' | 'int' | 'pri'
export type VistaCond = 'int' | 'cli'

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

const ESTADO_PRECIO: Record<CategoriaPrecio, [string, string, string]> = {
  OK: ['c-ok', 'Precio al día', 'Al día'],
  DESFASADO: ['c-stale', 'Precio desfasado', 'Desfasado'],
  ARRASTRADO: ['c-stale', 'Precio arrastrado', 'Arrastrado'],
  INCOHERENTE: ['c-err', 'Precio incoherente', 'Incoherente'],
  SIN_TESTIGO: ['c-pend', 'Precio sin testigo', 'Sin testigo'],
  SIN_PRECIO: ['c-pend', 'Sin precio', 'Sin precio'],
}

/** Estado de un propósito de preparación → [chip, clase]. */
const ESTADO_PROP: Record<string, [string, string]> = {
  Disponible: ['Disponible', 'c-ok'],
  Falta: ['Falta', 'c-resp'],
  'En conflicto': ['En conflicto', 'c-err'],
  Preliminar: ['Preliminar', 'c-wait'],
  'No evaluado': ['No evaluado', 'c-pend'],
  'No soportado': ['No soportado', 'c-pend'],
  'No aplica': ['No aplica', ''],
}

/** Estado de un atributo de condiciones → [texto, clase del chip]. */
const ESTADO_ATR: Record<string, [string, string]> = {
  ap: ['Aprobado', 'c-ok'],
  vf: ['Verificado', 'c-ok'],
  pv: ['Provisional', 'c-wait'],
  na: ['No aplica', ''],
  pe: ['Pendiente de verificar', 'c-stale'],
  cf: ['En conflicto', 'c-err'],
  ns: ['No soportado', 'c-pend'],
  ne: ['No evaluado', 'c-pend'],
}

const PROPÓSITOS: { k: keyof Preparacion; l: string; mín: string }[] = [
  { k: 'identidad', l: 'Identidad disponible', mín: 'identidad' },
  { k: 'terminos', l: 'Términos para valorizar', mín: 'términos para valorizar' },
  { k: 'flujos', l: 'Flujos calculables', mín: 'flujos calculables' },
  { k: 'publicar', l: 'Apto para publicar', mín: 'apto para publicar' },
]

export function familiaDe(i: Instrumento): Familia {
  if (i.tipo === 'bono') return 'bono'
  if (i.tipo === 'deposito') return 'deposito'
  if (i.tipo === 'fondo_mutuo') return 'fondo'
  if (i.tipo === 'fondo_inversion') return 'alternativo'
  return 'otro'
}

export function pestañasDe(id: string): { k: Pestaña; l: string }[] {
  const i = instrumento(id)
  const f = i ? familiaDe(i) : 'otro'
  const extra: { k: Pestaña; l: string }[] =
    f === 'bono' || f === 'deposito'
      ? [{ k: 'cup', l: 'Cuponera' }]
      : f === 'fondo'
        ? [{ k: 'comp', l: 'Composición' }]
        : f === 'alternativo'
          ? [{ k: 'cap', l: 'Capital y NAV' }]
          : []
  return [
    { k: 'res', l: 'Resumen' },
    { k: 'cond', l: 'Condiciones' },
    ...extra,
    { k: 'val', l: 'Valor' },
    { k: 'at', l: 'Atributos' },
    { k: 'doc', l: 'Documentos e historial' },
  ]
}

const moneda = (m: string) => etiquetaMoneda(m)
const pl = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
/** Cifra por unidad de nominal con los decimales que trae (mín. 2, máx. 4). */
const cifra = (v: string) => {
  const fr = (v.split('.')[1] ?? '').replace(/0+$/, '')
  return numero(v, Math.min(4, Math.max(2, fr.length)))
}

const posicionesDe = (id: string): PosicionFirma[] =>
  [...posicionesFuente(id)].sort((a, b) => compararDecimal(b.peso, a.peso))

/** «Familia · cartera»; con varios clientes a la vista, con el cliente (firma) al final. */
const nombreCarteraLargo = (p: PosicionFirma): string => {
  const c = cartera(p.firmaId, p.carteraId)
  const suf = esUniverso() ? ` · ${cortoFirma(p.firmaId)}` : ''
  if (!c) return p.carteraId + suf
  const fam = familia(p.firmaId, c.familiaId)?.nombre ?? ''
  const resto = c.nombre.split(' · ').slice(1).join(' · ') || c.nombre
  return (fam ? `${fam} · ${resto}` : c.nombre) + suf
}

const custodiosDe = (id: string): string[] => [
  ...new Set(posicionesDe(id).map((p) => custodio(p.custodioId)?.nombre ?? p.custodioId)),
]

/** Emisor; la caja no tiene emisor: se muestran sus custodios. */
const emisorDe = (i: Instrumento): string => i.emisor ?? custodiosDe(i.id).join(' · ')

// ───────────────────────── cabecera ─────────────────────────

export function cabecera(id: string) {
  const i = instrumento(id)
  if (!i) return null
  const pr = precioDe(id)
  const ep = ESTADO_PRECIO[pr?.categoria ?? 'SIN_PRECIO']
  const n = new Set(posicionesDe(id).map((p) => `${p.firmaId}/${p.carteraId}`)).size
  const bloqueado = PROPÓSITOS.find((p) => ['Falta', 'En conflicto'].includes(i.preparacion[p.k]))
  const imp = bloqueado
    ? `Impide «${bloqueado.mín}»: ${i.preparacion.terminos === 'Preliminar' ? 'los términos siguen preliminares' : `${bloqueado.mín} en estado «${i.preparacion[bloqueado.k].toLowerCase()}»`}. Siguiente acción: confirmar los términos con el documento firmado.`
    : i.preparacion.terminos === 'Preliminar'
      ? 'Sin impedimentos. Los términos son preliminares: falta el documento firmado.'
      : 'Sin impedimentos para los propósitos que aplican.'
  return {
    ids: [i.isin, i.nemotecnico].filter((x): x is string => !!x).join(' · ') || i.id,
    name: i.nombre,
    est: 'Activo',
    estCls: '',
    pchip: ep[0],
    pstate: ep[1],
    cls: ETIQUETA_CLASE[i.clase],
    ccy: moneda(i.moneda),
    issuer: emisorDe(i),
    nPort: `en ${pl(n, 'cartera', 'carteras')} · posiciones`,
    imp,
    impCls: bloqueado ? 'imp' : 'ok',
    consult: `Consultado al ${fecha(CORTE)} · los términos, observaciones y versiones son los vigentes a esa fecha`,
  }
}

// ───────────────────────── resumen ─────────────────────────

const DETALLE_PROP = (i: Instrumento, k: keyof Preparacion): string => {
  const v = i.preparacion[k]
  const f = familiaDe(i)
  if (k === 'identidad')
    return i.isin
      ? i.nemotecnico
        ? `ISIN ${i.isin} y nemotécnico ${i.nemotecnico} vigentes`
        : `ISIN ${i.isin} vigente`
      : 'código interno y cuenta en custodio'
  if (k === 'terminos') {
    if (v === 'No aplica') return 'no tiene términos que valorizar'
    if (v === 'Preliminar') return 'term sheet preliminar, sin firma'
    return f === 'bono'
      ? 'cupón, calendario, base de días y base de cotización'
      : f === 'deposito'
        ? 'tasa, plazo y base de días'
        : f === 'fondo' || f === 'alternativo'
          ? 'serie, valor cuota y reglamento'
          : 'base de cotización declarada'
  }
  if (k === 'flujos') {
    if (v === 'No aplica') return 'no genera flujos contractuales'
    if (v === 'No evaluado') return 'el motor aún no proyecta este tipo'
    if (v === 'No soportado') return 'el motor no soporta este perfil de pago'
    return 'cuponera del motor, verificada'
  }
  if (v === 'Falta') return 'bloqueado hasta confirmar los términos'
  return 'apto para cartolas y reportes'
}

export function resumen(id: string) {
  const i = instrumento(id)
  if (!i) return null
  const pr = precioDe(id)
  const at = X.atributos[id]
  const nAt = at ? [at.sector, at.region, at.liquidez, at.esg].filter(Boolean).length : 0
  const ps = posicionesDe(id)
  const mayor = ps[0]
  const máx = mayor ? Number(anchoBarra(mayor.peso)) : 0
  const ports = ps.map((p) => {
    const c = cartera(p.firmaId, p.carteraId)
    const cu = contribucion(p)
    return {
      name: nombreCarteraLargo(p),
      acc: `${c?.codigo ?? p.carteraId} · ${custodio(p.custodioId)?.nombre ?? p.custodioId}`,
      qty: cantidad(p.cantidad, i.decimalesCantidad),
      val: millones(p.valor, p.monedaBase),
      w: porcentaje(p.peso, 1),
      bw: máx > 0 ? String(Math.round((Number(anchoBarra(p.peso)) / máx) * 100)) : '0',
      contrib: `${numero(cu, 2, true)} pts`,
    }
  })
  const nCart = new Set(ps.map((p) => `${p.firmaId}/${p.carteraId}`)).size
  const cup = X.terminos[id]?.cuponera
  const próx = cup?.flujos.find((f) => f.fechaPago > CORTE)
  const serie = seriePrecio(id).slice(-13)
  const g = geometría(serie.map((p) => p.valor))
  const varMes = pr?.variacionMesPct
  const títuloPrecio = [
    pr ? `Precio al corte ${precio(pr.precio, pr.moneda)}` : 'Precio al corte',
    varMes !== null && varMes !== undefined
      ? `variación del mes ${porcentaje(varMes, 2, true)}`
      : '',
    próx
      ? `el próximo ${próx.tipo === 'Cupón' ? 'cupón' : 'pago'} vence el ${fecha(próx.fechaContractual)} y se paga el ${fecha(próx.fechaPago)}`
      : '',
  ].filter(Boolean)
  return {
    rd: PROPÓSITOS.map((p) => {
      const [st, c] = ESTADO_PROP[i.preparacion[p.k]] ?? ['No evaluado', 'c-pend']
      return { l: p.l, st, c, d: DETALLE_PROP(i, p.k) }
    }),
    tipo: ETIQUETA_TIPO[i.tipo],
    clsCcy: `${ETIQUETA_CLASE[i.clase]} · ${i.subclase} · ${moneda(i.moneda)}`,
    src: pr ? pr.fuente : 'Cartola del custodio',
    freq:
      familiaDe(i) === 'alternativo' && i.fondo?.tipo === 'privado' ? 'NAV trimestral' : 'Diaria',
    pxLine: pr ? `último precio ${precio(pr.precio, pr.moneda)} el ${fecha(pr.fecha)}` : '',
    pct: `${nAt} de 4 atributos`,
    pctSub: nAt === 4 ? 'definición completa' : `faltan ${4 - nAt} de 4`,
    by: at?.definidoPor ?? '',
    bySub: at ? fecha(at.fecha) : '',
    accTitle: mayor
      ? `Dónde está: ${pl(nCart, 'cartera', 'carteras')}; pesa ${porcentaje(mayor.peso, 1)} en ${nombreCarteraLargo(mayor)}.`
      : 'Dónde está: en ninguna cartera al corte.',
    posLine: `posiciones al corte ${fecha(CORTE)} · valor en millones de la moneda base de cada cartera`,
    ports,
    chartTitle: `${títuloPrecio.join('; ')}.`,
    chartRange: serie.length
      ? `${fecha(serie[0]!.fecha)} a ${fecha(serie[serie.length - 1]!.fecha)} · precio al cierre de cada mes`
      : '',
    chartDesde: serie.length ? mesCorto(serie[0]!.fecha) : '',
    chartHasta: serie.length ? mesCorto(serie[serie.length - 1]!.fecha) : '',
    path: g.path,
    area: g.area,
    noPx: serie.length < 2,
  }
}

/** Geometría del gráfico de precio (posición de los puntos en el SVG 760×180); no es un cálculo financiero. */
export function geometría(valores: readonly string[]): { path: string; area: string } {
  if (valores.length < 2) return { path: '', area: '' }
  const xs = valores.map(Number)
  const min = Math.min(...xs)
  const max = Math.max(...xs)
  const y = (v: number) => (max === min ? 80 : 130 - ((v - min) / (max - min)) * 100)
  const x = (k: number) => 40 + k * (708 / (xs.length - 1))
  const path = xs
    .map((v, k) => `${k === 0 ? 'M' : 'L'}${Math.round(x(k))} ${Math.round(y(v))}`)
    .join(' ')
  return { path, area: `${path} L748 150 L40 150 Z` }
}

// ───────────────────────── condiciones ─────────────────────────

interface FilaCond {
  l: string
  code: string
  v: string
  u: string
  stK: string
  vig: string
  src: string
  canChg: boolean
}

export function condiciones(id: string, vista: VistaCond) {
  const i = instrumento(id)
  if (!i) return null
  const pr = precioDe(id)
  const t = X.terminos[id]
  const alta = X.atributos[id]?.fecha ?? t?.vigencia ?? CORTE
  const desde = `desde ${fecha(alta)}`
  const stIdn =
    i.preparacion.identidad === 'Disponible'
      ? 'ap'
      : i.preparacion.identidad === 'Falta'
        ? 'pe'
        : 'cf'
  const uf = i.moneda === 'CLF'
  const fuente = pr?.fuente ?? 'Cartola del custodio'
  const F = (
    l: string,
    code: string,
    v: string,
    u: string,
    stK: string,
    src: string,
    canChg = true,
  ): FilaCond => ({
    l,
    code,
    v,
    u,
    stK,
    vig: stK === 'na' ? 'No aplica' : desde,
    src,
    canChg,
  })
  const idn: FilaCond[] = [
    F(
      'Código del activo',
      'market.instrument.code',
      i.id,
      'identificador interno inmutable',
      'ap',
      'Maestro varenne',
      false,
    ),
    F('Nombre y tipo', 'name · kind', i.nombre, ETIQUETA_TIPO[i.tipo], 'ap', 'Maestro varenne'),
    F(
      i.emisor ? 'Emisor' : 'Custodio',
      'issuer_id',
      emisorDe(i),
      i.fondo ? 'administradora' : i.emisor ? 'emisor' : 'banco depositario',
      stIdn,
      fuente,
    ),
    F(
      'Identificadores',
      'market.identifier',
      [i.isin ? `ISIN ${i.isin}` : '', i.nemotecnico ? `NEMO ${i.nemotecnico}` : '']
        .filter(Boolean)
        .join(' · ') || `Código ${i.id}`,
      i.isin ? '' : 'sin ISIN: no se exige a este tipo de activo',
      stIdn,
      i.isin ? fuente : 'Maestro varenne',
    ),
    F('Mercado', 'market.listing', i.mercado, i.subclase, 'vf', fuente),
    F('Moneda de denominación', 'denomination_currency', moneda(i.moneda), '', 'ap', fuente),
    F(
      'Moneda de liquidación',
      'settlement_currency',
      uf ? 'CLP' : moneda(i.moneda),
      uf ? 'distinta de la denominación' : '',
      'ap',
      fuente,
    ),
    F(
      'Reajustabilidad',
      'reajustability',
      uf ? 'UF' : 'No reajustable',
      uf ? 'unidad contractual; no es tipo de cambio' : '',
      uf ? 'ap' : 'na',
      uf ? fuente : 'Maestro varenne',
      uf,
    ),
    F(
      'Decimales de la cantidad',
      'quantity_scale',
      numero(String(i.decimalesCantidad)),
      '',
      'ap',
      'Maestro varenne',
    ),
  ]
  if (i.fondo)
    idn.push(
      F(
        'Administradora y serie',
        'share_class_of',
        `${i.fondo.administradora} · ${i.fondo.serie}`,
        'serie valorizable separada del fondo',
        'ap',
        fuente,
      ),
    )
  const tvig = t ? `desde ${fecha(t.vigencia)}` : desde
  const ter: FilaCond[] = (t?.filas ?? []).map((r) => ({
    l: r.l,
    code: '',
    v: r.u === 'fecha' ? fecha(r.v) : r.v,
    u: r.u === 'fecha' ? '' : r.u,
    stK: r.st,
    vig: r.st === 'na' ? 'No aplica' : tvig,
    src: r.fuente,
    canChg: !['na', 'ns', 'ne'].includes(r.st),
  }))
  if (i.fondo && i.fondo.tipo !== 'privado') {
    if (i.fondo.patrimonio)
      ter.push({
        l: 'Patrimonio del fondo',
        code: '',
        v: millones(i.fondo.patrimonio, i.moneda),
        u: `al ${fecha(CORTE)}`,
        stK: 'vf',
        vig: tvig,
        src: i.fondo.administradora,
        canChg: false,
      })
    if (i.fondo.participes !== null)
      ter.push({
        l: 'Partícipes',
        code: '',
        v: numero(String(i.fondo.participes)),
        u: `al ${fecha(CORTE)}`,
        stK: 'vf',
        vig: tvig,
        src: i.fondo.administradora,
        canChg: false,
      })
  }
  let ocultos = 0
  const filtrar = (xs: FilaCond[]) =>
    xs
      .filter((x) => {
        if (vista === 'cli' && (x.stK === 'pv' || x.stK === 'pe')) {
          ocultos++
          return false
        }
        return true
      })
      .map((x) => {
        const [st, c] = ESTADO_ATR[x.stK] ?? ['No evaluado', 'c-pend']
        return {
          l: x.l,
          code: x.code,
          v: x.v,
          u: x.u,
          st,
          c,
          vig: x.vig,
          src: x.src,
          canChg: vista === 'int' && x.canChg,
        }
      })
  const groups = [
    {
      t: 'Identidad',
      s: 'Cómo se reconoce el activo en cartolas y equivalencias',
      rows: filtrar(idn),
    },
    {
      t: t?.grupo ?? 'Términos',
      s: 'Lo que se usa para valorizar y proyectar flujos',
      rows: filtrar(ter),
    },
  ].filter((g) => g.rows.length > 0)
  return {
    groups,
    ocultos,
    hidden: `${pl(ocultos, 'atributo provisional o pendiente queda oculto', 'atributos provisionales o pendientes quedan ocultos')} en la vista cliente; no se filtran a la proyección publicada.`,
  }
}

// ───────────────────────── cuponera ─────────────────────────

const sumarDías = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function flujosEn(flujos: readonly Flujo[], hz: Horizonte, ty: TipoFlujo): Flujo[] {
  const lim = hz === '30' || hz === '90' || hz === '365' ? sumarDías(CORTE, Number(hz)) : null
  return flujos.filter((x) => {
    const capital = x.tipo === 'Amortización' || x.tipo === 'Principal'
    if (ty === 'int' && capital) return false
    if (ty === 'pri' && !capital) return false
    if (hz === 'all') return true
    if (x.fechaPago <= CORTE) return false
    return lim === null || x.fechaPago <= lim
  })
}

const ESTADO_FLUJO: Record<string, [string, string]> = {
  Cobrado: ['c-ok', 'evento de pago confirmado'],
  Capitalizado: ['c-ok', 'sumado al capital en la renovación'],
  Proyectado: ['c-wait', 'no es caja disponible'],
}

export function cuponera(id: string, hz: Horizonte, ty: TipoFlujo) {
  const i = instrumento(id)
  const c = X.terminos[id]?.cuponera
  if (!i || !c) return null
  const u = moneda(c.unidad)
  const p = moneda(c.pago)
  const rows = flujosEn(c.flujos, hz, ty)
  const futuros = c.flujos.filter((x) => x.fechaPago > CORTE)
  const próx = futuros[0]
  const último = c.flujos[c.flujos.length - 1]
  const dep = i.tipo === 'deposito'
  const base = dep
    ? `por ${numero(c.base)} ${u} de capital inicial`
    : `por cada ${numero(c.base)} ${u} de nominal`
  return {
    kv: [
      { k: 'Instrumento', v: `${i.nombre} · ${emisorDe(i)}` },
      { k: 'Fecha de consulta', v: fecha(CORTE) },
      { k: 'Versión de términos', v: c.version },
      { k: 'Base de los montos', v: base },
      { k: 'Motor', v: c.motor },
      { k: 'Verificación', v: c.verificacion },
    ],
    rows: rows.map((x) => {
      const capital = x.tipo === 'Amortización' || x.tipo === 'Principal'
      const [estC, estS] = ESTADO_FLUJO[x.estado] ?? ['c-pend', '']
      const indexado = c.unidad !== c.pago
      return {
        per: capital ? 'Capital' : String(x.n),
        tipo: x.tipo,
        tCls: capital ? 'pri' : '',
        dev: x.inicio ? `${fecha(x.inicio)} →` : 'No aplica',
        dev2: x.fin ? fecha(x.fin) : '',
        fc: fecha(x.fechaContractual),
        fp: fecha(x.fechaPago),
        adj: x.ajuste,
        saldo: `${cifra(x.saldo)} ${u}`,
        monto: `${cifra(x.monto)} ${u}`,
        form: x.formula,
        mp: !indexado
          ? `${cifra(x.monto)} ${p}`
          : x.fechaPago <= CORTE
            ? `Pagado en ${p}`
            : 'Pendiente de índice',
        mpCls: indexado && x.fechaPago > CORTE ? 'pend' : '',
        conv: !indexado ? 'misma moneda' : `${u} de la fecha de pago`,
        idx: '',
        est: x.estado,
        estC,
        estS,
      }
    }),
    empty: rows.length === 0,
    tot: [
      {
        l: 'Flujos en este horizonte',
        v: numero(String(rows.length)),
        s: `${pl(rows.filter((x) => !['Amortización', 'Principal'].includes(x.tipo)).length, dep ? 'pago de interés' : 'cupón', dep ? 'pagos de interés' : 'cupones')} · ${pl(rows.filter((x) => ['Amortización', 'Principal'].includes(x.tipo)).length, 'pago de capital', 'pagos de capital')}`,
      },
      próx
        ? {
            l: 'Próximo pago',
            v: fecha(próx.fechaPago),
            s: `${próx.tipo.toLowerCase()} de ${cifra(próx.monto)} ${u} ${base}`,
          }
        : { l: 'Próximo pago', v: 'No quedan pagos', s: 'todos los flujos están cobrados' },
      {
        l: dep ? 'Vencimiento del período' : 'Vencimiento',
        v: fecha(último?.fechaPago ?? CORTE),
        s: `${pl(futuros.length, 'flujo proyectado', 'flujos proyectados')} desde el corte`,
      },
    ],
    posNote: dep
      ? `Montos ${base}. El interés se capitaliza en cada renovación; el período vigente vence el ${fecha(último?.fechaPago ?? CORTE)}.`
      : `Montos ${base}. La cantidad de cada cartera está en la pestaña Valor.`,
    intLabel: dep ? 'Interés' : 'Cupones',
  }
}

// ───────────────────────── composición (fondos) ─────────────────────────

export function composicion(id: string) {
  const c = X.composicion[id]
  if (!c) return null
  return {
    has: true,
    none: false,
    kv: [
      { k: 'Fecha de corte', v: fecha(c.fecha) },
      { k: 'Documento', v: c.documento },
      { k: 'Calidad', v: c.calidad },
      { k: 'Cobertura', v: c.cobertura },
    ],
    cov: anchoBarra(c.divulgado),
    covT: `${porcentaje(c.divulgado, 1)} divulgado · ${porcentaje(c.noDivulgado, 1)} no divulgado`,
    rows: c.filas.map((x) => {
      const enMaestro = !!instrumento(x.id)
      return {
        n: x.n,
        id: x.id,
        t: x.t,
        w: porcentaje(x.w, 1),
        ccy: x.ccy,
        cls: x.cls,
        pais: x.pais,
        lk: enMaestro ? 'Vinculado al maestro' : 'Sin vincular',
        lkC: enMaestro ? 'c-ok' : 'c-pend',
      }
    }),
    note: `Composición publicada por la administradora al ${fecha(c.fecha)}. Guardarla no habilita el look-through: la exposición calculada queda fuera de este corte.`,
  }
}

// ───────────────────────── capital y NAV (alternativos) ─────────────────────────

export function capital(id: string) {
  const i = instrumento(id)
  const c = X.capital[id]
  if (!i || !i.fondo || !c) return null
  const f = i.fondo
  const m = (v: string) => montoConMoneda(v, i.moneda)
  const pr = precioDe(id)
  const R = (l: string, v: string, o: string, src: string, st: string, cc: string) => ({
    l,
    v,
    o,
    src,
    st,
    c: cc,
  })
  if (c.tipo === 'privado') {
    return {
      ctx: `${f.administradora} · ${f.serie} · cifras del interés de la firma al corte ${fecha(CORTE)}`,
      rows: [
        R(
          'Compromiso',
          f.compromiso ? m(f.compromiso) : 'No aplica',
          'Hecho contractual',
          'contrato de suscripción p. 2',
          'Verificado',
          'c-ok',
        ),
        R(
          'Llamados acumulados',
          f.llamado ? m(f.llamado) : 'No aplica',
          'Avisos de capital',
          `${c.avisos} avisos · último ${fecha(c.ultimoAviso ?? CORTE)}`,
          'Verificado',
          'c-ok',
        ),
        R(
          'Pendiente por aportar',
          m(c.pendiente ?? '0'),
          'Calculado',
          'compromiso menos llamados',
          'Calculado',
          'c-proc',
        ),
        R(
          'Distribuciones',
          f.distribuido ? m(f.distribuido) : 'No aplica',
          'Liquidaciones',
          'caja vinculada',
          'Conciliado',
          'c-ok',
        ),
        R(
          'NAV reportado',
          f.nav ? m(f.nav) : 'No aplica',
          'Fuente',
          `al ${fecha(c.fechaNav ?? CORTE)} · recibido ${fecha(c.recepcion ?? CORTE)}`,
          'Con rezago',
          'c-stale',
        ),
        R(
          'Próximo aviso de capital',
          fecha(c.proximoAviso ?? CORTE),
          'Aviso de capital',
          'el aviso no mueve caja ni prueba el pago',
          'Por pagar',
          'c-wait',
        ),
      ],
    }
  }
  const desf = pr?.categoria !== 'OK'
  return {
    ctx: `${f.administradora} · ${f.serie} · fondo de inversión público al corte ${fecha(CORTE)}`,
    rows: [
      R(
        'Patrimonio del fondo',
        f.patrimonio ? millones(f.patrimonio, i.moneda) : 'No aplica',
        'Fuente',
        f.administradora,
        'Verificado',
        'c-ok',
      ),
      R(
        'Partícipes',
        f.participes !== null ? numero(String(f.participes)) : 'No aplica',
        'Fuente',
        f.administradora,
        'Verificado',
        'c-ok',
      ),
      R(
        'Valor cuota',
        pr ? precio(pr.precio, pr.moneda) : 'No aplica',
        'Fuente',
        `al ${fecha(c.fechaValor ?? CORTE)} · recibido ${fecha(c.recepcion ?? CORTE)}`,
        desf ? 'Con rezago' : 'Al día',
        desf ? 'c-stale' : 'c-ok',
      ),
      R(
        'Último dividendo por cuota',
        c.dividendo ? precio(c.dividendo.porCuota, i.moneda) : 'No aplica',
        'Liquidaciones',
        c.dividendo ? `pagado el ${fecha(c.dividendo.fecha)}` : '',
        'Conciliado',
        'c-ok',
      ),
      R(
        'Dividendos en 2026',
        `${c.dividendosAnio ?? '0'} repartos`,
        'Liquidaciones',
        'caja vinculada en cada reparto',
        'Conciliado',
        'c-ok',
      ),
      R(
        'Remuneración fija',
        c.remuneracion ?? 'No aplica',
        'Hecho contractual',
        'reglamento interno p. 8',
        'Verificado',
        'c-ok',
      ),
    ],
  }
}

// ───────────────────────── valor ─────────────────────────

export function valor(id: string) {
  const i = instrumento(id)
  const pr = precioDe(id)
  if (!i || !pr) return null
  const ep = ESTADO_PRECIO[pr.categoria]
  const V = (l: string, v: string, o: string, src: string, note = '', cls = '') => ({
    l,
    v,
    o,
    src,
    note,
    cls,
  })
  const rows = [
    V(
      'Precio al corte',
      precio(pr.precio, pr.moneda),
      'Observado',
      `${pr.fuente} · precio del ${fecha(pr.fecha)}`,
    ),
    V(
      'Categoría del precio',
      ep[2],
      'Política',
      `${pl(pr.edad, 'día hábil', 'días hábiles')} de antigüedad · máximo ${pr.politica.maxEdad} · arrastre ${pr.politica.arrastre} · ${pr.politica.version}`,
      pr.categoria === 'OK' ? 'avanza al cierre' : 'queda retenido hasta resolverlo en Precios',
      pr.categoria === 'INCOHERENTE' ? 'blk' : pr.categoria === 'OK' ? '' : 'ne',
    ),
    V(
      'Fuentes que corroboran',
      numero(String(pr.fuentesCorroboran)),
      'Control',
      `tolerancia ${pr.politica.tolerancia}`,
    ),
  ]
  if (pr.variacionMesPct !== null)
    rows.push(
      V(
        'Variación del mes',
        porcentaje(pr.variacionMesPct, 2, true),
        'Calculado',
        'motor de precios',
      ),
    )
  if (pr.ajuste)
    rows.push(
      V(
        `Ajuste propuesto · ${pr.ajuste.tipo}`,
        precio(pr.ajuste.precioPropuesto, pr.moneda),
        pr.ajuste.estado,
        pr.ajuste.evidencia,
        pr.ajuste.motivo,
      ),
    )
  const ps = posicionesDe(id)
  const fxs = [...new Set(ps.map((p) => p.fxRateId).filter((x): x is string => !!x))]
  for (const fx of fxs) {
    const t = tiposDeCambio().find((x) => x.id === fx)
    if (t)
      rows.push(
        V(
          `Tipo de cambio ${t.par}`,
          numero(t.valor, 2),
          'Fuente',
          `${t.fuente} · ${fecha(t.fecha)} · ${t.id}`,
          'índice o tipo de cambio citado por cada conversión',
        ),
      )
  }
  const pos = ps.map((p) =>
    V(
      nombreCarteraLargo(p),
      montoConMoneda(p.valor, p.monedaBase),
      cartera(p.firmaId, p.carteraId)?.codigo ?? p.carteraId,
      `${cantidad(p.cantidad, i.decimalesCantidad)} × ${precio(p.precio, p.monedaInstrumento)}${p.fxRateId ? ` · ${p.fxRateId}` : ''}`,
      `peso ${porcentaje(p.peso, 1)} en la cartera`,
    ),
  )
  const serie = [...seriePrecio(id)]
    .slice(-13)
    .reverse()
    .map((x) => V(fecha(x.fecha), precio(x.valor, i.moneda), 'Cierre', pr.fuente))
  return {
    ctx: `Precio y valor de mercado al corte ${fecha(CORTE)}`,
    seq: 'precio al corte × cantidad → moneda base de la cartera con el tipo de cambio citado',
    tablas: [
      {
        t: 'Precio al corte',
        h: ['Componente', 'Valor', 'Origen', 'Fecha, fuente o método'],
        rows,
      },
      {
        t: `Valor de mercado por posición · ${pl(ps.length, 'posición', 'posiciones')}`,
        h: ['Cartera', 'Valor en moneda base', 'Origen', 'Cantidad × precio'],
        rows: pos,
      },
      {
        t: 'Serie de precio · últimos 13 cierres',
        h: ['Cierre', 'Precio', 'Origen', 'Fuente'],
        rows: serie,
      },
    ],
  }
}

// ───────────────────────── atributos, documentos y versiones ─────────────────────────

export function atributos(id: string) {
  const a = X.atributos[id]
  if (!a) return { attrs: [], nota: '' }
  return {
    attrs: [
      { k: 'Sector de reporte', v: a.sector, cls: '' },
      { k: 'Región', v: a.region, cls: '' },
      { k: 'Liquidez', v: a.liquidez, cls: '' },
      { k: 'ESG', v: a.esg, cls: '' },
    ],
    nota: `Definidos por ${a.definidoPor} el ${fecha(a.fecha)} · vigentes al corte ${fecha(CORTE)}`,
  }
}

const ESTADO_VERSION: Record<string, string> = {
  Aprobada: 'c-ok',
  Reemplazada: 'c-pend',
  Provisional: 'c-wait',
}

export function documentos(id: string) {
  return {
    docs: (X.documentos[id] ?? []).map((d) => ({ n: d.nombre, f: fecha(d.fecha), h: d.hash })),
    vers: (X.versiones[id] ?? []).map((v) => ({
      v: v.v,
      st: v.estado,
      c: ESTADO_VERSION[v.estado] ?? 'c-pend',
      vig: `desde ${fecha(v.vigencia)}`,
      d: v.cambio,
      who: v.quien,
      ev: v.evidencia,
    })),
  }
}

// ───────────────────────── armado para la plantilla ─────────────────────────

/** Propuesta de cambio de una condición mientras se escribe (formulario «Proponer cambio»). */
export interface PropuestaCambio {
  l: string
  ant: string
  nue: string
  vig: string
  ev: string
  mot: string
}
export interface EstadoFicha {
  dtab: Pestaña
  cvw: VistaCond
  chz: Horizonte
  cty: TipoFlujo
  chg?: PropuestaCambio | null
}
export interface AccionesFicha {
  set: (p: Partial<EstadoFicha>) => void
  /** Altas y cambios de la sesión (para marcar «Cambio por aprobar» / el valor aprobado en Condiciones). */
  ses?: SesionAltas
  /** Documentos subidos en la sesión, por id de instrumento. */
  docs?: Readonly<Record<string, readonly DocumentoActivoSesion[]>>
  /** Nombre de quien propone o sube (como se muestra). */
  yo?: string
}

/** Identidad o término: lo que cambia al aprobarse (texto del HTML). */
const IMPACTO = (identidad: boolean, nCarteras: number): [string, string] =>
  identidad
    ? ['Cambia la identidad', 'Cambia cómo se reconoce el activo en cartolas y equivalencias. Requiere revisión de otra persona.']
    : [
        'Cambia el comportamiento financiero',
        `Al aprobarse, el servidor recalcula la cuponera y el valor de ${pl(nCarteras, 'cartera', 'carteras')}. La versión anterior queda en el historial.`,
      ]

const horaAhora = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
const kb = (b: number) => (b < 1024 ? `${numero(String(b))} B` : `${numero(String(Math.round(b / 1024)))} KB`)

/** Descarga la ficha de un documento del activo (texto plano: lo que varenne sabe del documento). */
function bajarDoc(id: string, nombre: string, fechaOQuien: string, bytes: number | null, hash?: string) {
  const i = instrumento(id)
  const lineas = [
    `Documento: ${nombre}`,
    `Activo: ${i?.nombre ?? id} (${id})`,
    bytes === null ? `Fecha: ${fechaOQuien}` : `Subido por: ${fechaOQuien} · ${kb(bytes)}`,
    hash ? `Huella: ${hash}` : '',
    `Corte: ${fecha(CORTE)}`,
  ].filter(Boolean)
  const base = nombre.replace(/\.[a-z0-9]+$/i, '').replace(/[^\w.-]+/g, '-')
  descargarTexto(`varenne-${id.toLowerCase()}-${base}.txt`, lineas.join('\r\n') + '\r\n')
  accionHecha(`Documento descargado · ${nombre}`)
}

const opciones = <K extends string>(xs: [K, string][], cur: K, pick: (k: K) => void) =>
  xs.map(([k, l]) => ({ l, on: String(cur === k), pick: () => pick(k) }))

/** Arma `cf` (pestañas y contenidos), `sel` (cabecera, resumen, atributos, documentos) y `dt` de la ficha. */
export function armarFicha(id: string, s: EstadoFicha, a: AccionesFicha) {
  const cab = cabecera(id)
  const res = resumen(id)
  if (!cab || !res) return null
  const tabs = pestañasDe(id)
  const dtab = tabs.some((t) => t.k === s.dtab) ? s.dtab : 'res'
  const cond = condiciones(id, s.cvw)
  const cup = cuponera(id, s.chz, s.cty)
  const at = atributos(id)
  const doc = documentos(id)
  const ses = a.ses ?? SESION_ALTAS_VACIA
  const cambios = cambiosDe(ses, id)
  const yo = a.yo ?? ''
  const ch = s.chg ?? null
  const grupoIdn = new Set((cond?.groups ?? []).find((g) => g.t === 'Identidad')?.rows.map((r) => r.l) ?? [])
  const nCart = new Set(posicionesDe(id).map((p) => `${p.firmaId}/${p.carteraId}`)).size
  const okCh = !!ch && !!ch.nue.trim() && !!ch.ev.trim() && !!ch.vig
  const [kindCh, impCh] = IMPACTO(!!ch && grupoIdn.has(ch.l), nCart)
  const setC = (k: keyof PropuestaCambio) => (e: { target: { value: string } }) => a.set({ chg: { ...(ch as PropuestaCambio), [k]: e.target.value } })
  const subidos = a.docs?.[id] ?? []
  const cf = {
    impCls: cab.impCls,
    imp: cab.imp,
    consult: cab.consult,
    tabs: tabs.map((t) => ({ l: t.l, on: String(dtab === t.k), pick: () => a.set({ dtab: t.k }) })),
    isCond: dtab === 'cond',
    isCup: dtab === 'cup',
    isComp: dtab === 'comp',
    isCap: dtab === 'cap',
    isVal: dtab === 'val',
    rd: res.rd,
    condSub:
      'Cada atributo con su valor, estado, vigencia y fuente. «No aplica», «Provisional», «Pendiente de verificar» y «No soportado» significan cosas distintas.',
    vw: opciones<VistaCond>(
      [
        ['int', 'Vista interna'],
        ['cli', 'Vista cliente'],
      ],
      s.cvw,
      (k) => a.set({ cvw: k }),
    ),
    groups: (cond?.groups ?? []).map((g) => ({
      ...g,
      rows: g.rows.map((r) => {
        // Cambios de esta condición: el aprobado muestra el valor nuevo; el pendiente, «Cambio por aprobar».
        const ok = cambios.find((c) => c.rotulo === r.l && c.aprobado)
        const pp = cambios.find((c) => c.rotulo === r.l && !c.aprobado)
        let x = { ...r }
        if (ok) x = { ...x, v: ok.nue, u: `antes: ${ok.ant}`, st: 'Aprobado', c: 'c-ok', vig: `desde ${fecha(ok.vig)}`, src: `${ok.ev} · ${ok.id}` }
        if (pp && s.cvw === 'int') x = { ...x, st: 'Cambio por aprobar', c: 'c-stale', u: `propuesto: ${pp.nue} · ${pp.id}` }
        return {
          ...x,
          canChg: x.canChg && !pp,
          sel: String(!!ch && ch.l === r.l),
          chg: () => a.set({ chg: { l: r.l, ant: x.v, nue: '', vig: CORTE, ev: '', mot: '' } }),
        }
      }),
    })),
    hasHidden: s.cvw === 'cli' && (cond?.ocultos ?? 0) > 0,
    hidden: cond?.hidden ?? '',
    chgOpen: !!ch,
    ch: ch
      ? {
          l: ch.l,
          ant: ch.ant,
          kind: kindCh,
          imp: impCh,
          nue: ch.nue,
          vig: ch.vig,
          ev: ch.ev,
          mot: ch.mot,
          onNue: setC('nue'),
          onVig: setC('vig'),
          onEv: setC('ev'),
          onMot: setC('mot'),
          off: !okCh,
          foot: okCh
            ? 'Queda «Por aprobar»: lo aprueba otra persona y recién entonces cambia la ficha.'
            : `Falta: ${[!ch.nue.trim() ? 'valor propuesto' : '', !ch.ev.trim() ? 'evidencia' : '', !ch.vig ? 'vigencia' : ''].filter(Boolean).join(', ')}.`,
          cancel: () => a.set({ chg: null }),
          send: () => {
            if (!okCh) return
            const i = instrumento(id)
            const cid = siguienteId('C-M', ses)
            const hh = horaAhora()
            a.set({ chg: null })
            ALTAS_ACTIVO.hacer(
              cid,
              {
                f: { name: i?.nombre ?? id, isin: i?.isin ?? '', nemo: i?.nemotecnico ?? '', emisor: i?.emisor ?? '' },
                maker: yo,
                at: hh,
                st: 'p',
                chg: { instrumentoId: id, rotulo: ch.l, ant: ch.ant, nue: ch.nue.trim(), vig: ch.vig, tipo: kindCh, impacto: impCh, ev: ch.ev.trim(), mot: ch.mot.trim() },
                hist: [
                  { t: `${yo} propuso cambiar «${ch.l}»: ${ch.ant} → ${ch.nue.trim()} · evidencia: ${ch.ev.trim()}`, at: hh },
                  { t: 'Queda por aprobar por otra persona (cuatro ojos)', at: hh },
                ],
                en: Date.now(),
              },
              `${cid} propuesto · «${ch.l}» queda por aprobar en Altas y cambios`,
            )
          },
        }
      : {},
    cup: cup
      ? {
          ...cup,
          hz: opciones<Horizonte>(
            [
              ['30', '30 d'],
              ['90', '90 d'],
              ['365', '365 d'],
              ['vto', 'Hasta vencimiento'],
              ['all', 'Con historial'],
            ],
            s.chz,
            (k) => a.set({ chz: k }),
          ),
          ty: opciones<TipoFlujo>(
            [
              ['all', 'Todos'],
              ['int', cup.intLabel],
              ['pri', 'Principal'],
            ],
            s.cty,
            (k) => a.set({ cty: k }),
          ),
        }
      : { rows: [], tot: [] },
    val: valor(id) ?? { ctx: '', seq: '', tablas: [] },
    comp: composicion(id) ?? { rows: [], kv: [] },
    cap: capital(id) ?? { rows: [] },
    vers: doc.vers,
  }
  const sel = {
    ...cab,
    ...res,
    attrs: at.attrs,
    attrNote: at.nota,
    // Documentos: los subidos en la sesión arriba; «Descargar» baja la ficha del documento (nombre, fecha, huella).
    docs: [
      ...subidos.map((d) => ({ n: d.nombre, f: `subido por ${d.quien} · ${kb(d.bytes)}`, h: 'esta sesión', bajar: () => bajarDoc(id, d.nombre, d.quien, d.bytes) })),
      ...doc.docs.map((d) => ({ ...d, bajar: () => bajarDoc(id, d.n, d.f, null, d.h) })),
    ],
    subir: (archivo?: { name: string; size: number }) => {
      if (!archivo) return
      const antes = a.docs?.[id] ?? []
      DOCUMENTOS_ACTIVO.hacer(
        id,
        [{ nombre: archivo.name, bytes: archivo.size, quien: yo, en: Date.now() }, ...antes],
        `Documento «${archivo.name}» adjuntado a ${cab.name}`,
        { detalle: 'Queda en Documentos e historial de la ficha.' },
      )
    },
  }
  const dt = { isRes: dtab === 'res', isAt: dtab === 'at', isDoc: dtab === 'doc' }
  return { cf, sel, dt }
}
