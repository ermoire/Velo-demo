// Alta manual de activo (Activos › «Nuevo activo») y pestaña «Altas y cambios»: campos por tipo, validadores puros
// y el objeto `ma` que consume la plantilla. Las listas salen del maestro de la firma activa; las altas y cambios
// ya propuestos vienen de src/datos/extra/activos-altas.json (la cola del maestro, común a las firmas).
// Lo que se hace en la sesión —guardar borrador, enviar a aprobación, aprobar, rechazar, publicar, retirar,
// descartar— queda en los mapas ALTAS_ACTIVO y DECISIONES_ALTA de @/comp/sesion, con «Deshacer».
import { DATOS, ETIQUETA_CLASE, instrumento, nombrePersona } from '@/varenne/lectura'
import SEMILLA_JSON from '@/datos/extra/activos-altas.json'
import { fecha } from '@/varenne/formato'
import {
  ALTAS_ACTIVO,
  DECISIONES_ALTA,
  haceCuanto,
  type AltaActivoSesion,
  type DecisionAltaActivo,
} from '@/comp/sesion'
import { CLASES_RAIZ, type ClaseRaiz, type Instrumento } from '@/varenne/tipos'

export type Paso = 'id' | 'pf' | 'tr' | 'ev' | 'pv'
export type Formulario = Record<string, string>
export type Rol = 'maker' | 'checker'

export interface Cambio {
  instrumentoId: string
  rotulo: string
  ant: string
  nue: string
  vig: string
  tipo: string
  impacto: string
  ev: string
  mot: string
}

export interface Borrador {
  id: string
  f: Formulario
  maker: string
  at: string
  hist: { t: string; at: string }[]
  /** 'b' borrador · 'p' propuesto, por aprobar · 'v' aprobado · 'x' rechazado · 'u' aprobado y publicado. */
  st?: 'b' | 'p' | 'v' | 'x' | 'u'
  /** Propuesta de cambio a un activo del maestro (no es un alta). */
  chg?: Cambio
  /** Creado en esta sesión (borrador o propuesta). */
  sesion?: boolean
}

export interface EstadoAlta {
  /** null: cerrado · 'new': formulario editable · id de borrador: revisión de solo lectura. */
  open: string | null
  f: Formulario
  /** Borrador que se está retomando (se sobrescribe al guardar). */
  fId: string | null
  step: Paso
  rol: Rol
  /** Motivo del rechazo mientras se escribe (cuatro ojos: rechazar pide motivo). */
  motivo: string
  /** Error de validación a la vista (rechazar sin motivo). */
  err: string
}

export const ESTADO_INICIAL_ALTA: EstadoAlta = { open: null, f: {}, fId: null, step: 'id', rol: 'maker', motivo: '', err: '' }

/** Lo de la sesión que pinta «Altas y cambios» (mapas de @/comp/sesion, leídos en el .tsx). */
export interface SesionAltas {
  altas: Readonly<Record<string, AltaActivoSesion>>
  decisiones: Readonly<Record<string, DecisionAltaActivo>>
  ahora: number
}
export const SESION_ALTAS_VACIA: SesionAltas = { altas: {}, decisiones: {}, ahora: 0 }

const ST_DECISION: Record<DecisionAltaActivo['estado'], Borrador['st']> = {
  Aprobada: 'v',
  Rechazada: 'x',
  Publicada: 'u',
  Retirada: undefined,
}

/**
 * Altas y cambios a la vista: los de la sesión (del más nuevo al más antiguo) y los propuestos de activos-altas.json,
 * con las decisiones de la sesión encima (estado e historial). Los retirados no aparecen.
 */
export function itemsAlta(ses: SesionAltas): Borrador[] {
  const propios: Borrador[] = Object.entries(ses.altas)
    .sort((a, b) => b[1].en - a[1].en)
    .map(([id, a]) => ({ id, f: { ...a.f }, maker: a.maker, at: a.at, st: a.st, hist: [...a.hist], sesion: true, ...(a.chg ? { chg: { ...a.chg } } : {}) }))
  return [...propios, ...PROPUESTOS.filter((b) => !ses.altas[b.id])].flatMap((b) => {
    const d = ses.decisiones[b.id]
    if (!d) return [b]
    if (d.estado === 'Retirada') return []
    const W = b.chg ? 'el cambio' : 'el alta'
    const verbo = d.estado === 'Aprobada' ? 'aprobó' : d.estado === 'Rechazada' ? 'rechazó' : 'aprobó y publicó'
    const t = `${d.quien} ${verbo} ${W}${d.estado !== 'Rechazada' ? ' · cuatro ojos' : ''}${d.motivo ? ` · motivo: ${d.motivo}` : ''}`
    return [{ ...b, st: ST_DECISION[d.estado], hist: [...b.hist, { t, at: haceCuanto(d.en, ses.ahora) }] }]
  })
}

/** Cambios de condición de un activo (por aprobar o aprobados), para la pestaña Condiciones de la ficha. */
export function cambiosDe(ses: SesionAltas, instrumentoId: string): { id: string; rotulo: string; ant: string; nue: string; vig: string; ev: string; aprobado: boolean }[] {
  return itemsAlta(ses)
    .filter((b) => b.chg && b.chg.instrumentoId === instrumentoId && (b.st === 'p' || b.st === 'v' || b.st === 'u'))
    .map((b) => ({ id: b.id, rotulo: b.chg!.rotulo, ant: b.chg!.ant, nue: b.chg!.nue, vig: b.chg!.vig, ev: b.chg!.ev, aprobado: b.st !== 'p' }))
}

/** Siguiente id libre con prefijo («ALTA-28», «C-M01») entre la semilla y la sesión. */
export function siguienteId(prefijo: 'ALTA-' | 'C-M', ses: SesionAltas): string {
  const usados = [...PROPUESTOS.map((b) => b.id), ...Object.keys(ses.altas)]
    .filter((id) => id.startsWith(prefijo))
    .map((id) => Number(id.slice(prefijo.length)) || 0)
  return `${prefijo}${String(Math.max(0, ...usados) + 1).padStart(2, '0')}`
}

// ── Listas de Quillay ────────────────────────────────────────────────────────────
const unicos = (xs: (string | null | undefined)[]): string[] =>
  [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'es'))

/** Monedas de Quillay, con CLF rotulada «UF». */
export const MONEDAS = ['CLP', 'USD', 'UF'] as const
export const EMISORES = unicos(DATOS.instrumentos.map((i) => i.emisor))
export const MERCADOS = unicos(DATOS.instrumentos.map((i) => i.mercado))
export const SUBCLASES = unicos(DATOS.instrumentos.map((i) => i.subclase))
export const CUSTODIOS = DATOS.custodios.map((c) => c.nombre)
export const FUENTES = unicos(DATOS.precios.map((p) => p.fuente))
const CLASES = CLASES_RAIZ.map((c) => ETIQUETA_CLASE[c])

const ELEGIR = 'Elegir…'
const OTRO_EMISOR = 'Otro emisor (nuevo)'

export const PERFILES: { k: Instrumento['tipo']; l: string; clase: ClaseRaiz }[] = [
  { k: 'bono', l: 'Bono', clase: 'renta_fija' },
  { k: 'deposito', l: 'Depósito a plazo', clase: 'renta_fija' },
  { k: 'fondo_mutuo', l: 'Fondo mutuo', clase: 'multiactivo' },
  { k: 'fondo_inversion', l: 'Fondo de inversión o alternativo', clase: 'alternativos' },
  { k: 'accion', l: 'Acción', clase: 'renta_variable' },
  { k: 'etf', l: 'ETF', clase: 'renta_variable' },
  { k: 'derivado', l: 'Derivado', clase: 'derivados' },
  { k: 'nota', l: 'Nota estructurada', clase: 'otros' },
  { k: 'caja', l: 'Caja', clase: 'caja' },
]
const perfil = (f: Formulario) => PERFILES.find((p) => p.l === f.tipo) ?? PERFILES[0]!

export const CORTE = DATOS.firma.corte
const MAKER = DATOS.personas.find((p) => /maker/.test(p.funcion))?.nombre ?? 'Asistente de inversiones'
const CHECKER = DATOS.personas.find((p) => /checker/.test(p.funcion))?.nombre ?? 'Head del BPO'

export const DEFAULTS: Formulario = {
  name: '',
  nemo: '',
  isin: '',
  emisor: ELEGIR,
  emisorNuevo: '',
  ccy: 'CLP',
  mercado: MERCADOS[0] ?? '',
  cus: CUSTODIOS[0] ?? '',
  tipo: 'Bono',
  cls: ETIQUETA_CLASE.renta_fija,
  sub: SUBCLASES.includes('Local') ? 'Local' : (SUBCLASES[0] ?? ''),
  cup: 'Fijo',
  tasa: '',
  frec: '6',
  dc: 'ACT/365',
  emi: '',
  vto: '',
  amort: 'Bullet',
  qb: 'Sin declarar',
  ind: '',
  spr: '',
  tb: 'Anual',
  serie: '',
  mfee: '',
  rd: '',
  rdt: 'Hábiles',
  src: FUENTES.includes('Cartola del custodio') ? 'Cartola del custodio' : (FUENTES[0] ?? ''),
  freq: 'Diaria',
  vint: '',
  call: 'Sí',
  und: '',
  undT: 'Acción',
  cs: '',
  sub2: 'Opción',
  prot: '',
  ev: '',
  pag: '',
  vig: CORTE,
  mot: '',
}

/** Altas y cambios ya propuestos (por aprobar), de src/datos/extra/activos-altas.json. */
export const PROPUESTOS: Borrador[] = [
  ...SEMILLA_JSON.altas.map((a) => {
    const maker = nombrePersona(a.maker)
    return {
      id: a.id,
      f: a.f as unknown as Formulario,
      maker,
      at: a.at,
      st: 'p' as const,
      hist: [
        { t: `${maker} propuso el alta · evidencia: ${a.f.ev}${a.f.pag ? ' ' + a.f.pag : ''}`, at: a.at },
        { t: 'Queda por aprobar por otra persona (cuatro ojos)', at: a.at },
      ],
    }
  }),
  ...SEMILLA_JSON.cambios.map((c) => {
    const i = instrumento(c.instrumentoId)
    const maker = nombrePersona(c.maker)
    const ant = i ? String(i[c.campo as keyof typeof i] ?? '') : ''
    return {
      id: c.id,
      f: { name: i?.nombre ?? c.instrumentoId, isin: i?.isin ?? '', nemo: i?.nemotecnico ?? '', emisor: i?.emisor ?? '' },
      maker,
      at: c.at,
      st: 'p' as const,
      chg: { instrumentoId: c.instrumentoId, rotulo: c.rotulo, ant, nue: c.propuesto, vig: c.vig, tipo: c.tipo, impacto: c.impacto, ev: c.ev, mot: c.mot },
      hist: [
        { t: `${maker} propuso cambiar ${c.rotulo.toLowerCase()} de ${ant} a ${c.propuesto}`, at: c.at },
        { t: 'Queda por aprobar por otra persona (cuatro ojos)', at: c.at },
      ],
    }
  }),
]

// ── Definición de campos ─────────────────────────────────────────────────────────
/** Nivel de obligatoriedad: 'id' identidad, 't' términos (bloquea solo el cálculo), 'e' evidencia. */
type Nivel = 'id' | 't' | 'e' | ''
export interface Campo {
  k: string
  l: string
  ph?: string
  /** Obligatorio: fijo o según lo ya llenado. */
  req: Nivel | ((f: Formulario) => Nivel)
  opts?: readonly string[] | 'date'
  w?: boolean
  /** Rótulo en la lista de faltantes, si no es el de la etiqueta. */
  falta?: string
}

const conCorte = 'Fecha de corte: ' + fecha(CORTE)

export function camposDe(paso: Paso, f: Formulario): Campo[] {
  const p = perfil(f).k
  if (paso === 'id')
    return [
      { k: 'name', l: 'Nombre', ph: 'Ej.: Bono Banco Cordillera UF 2031', req: 'id', w: true },
      { k: 'isin', l: 'ISIN', ph: '12 caracteres, con dígito verificador', req: (x) => (x.nemo?.trim() ? '' : 'id'), falta: 'ISIN o nemotécnico' },
      { k: 'nemo', l: 'Nemotécnico', ph: 'Ej.: BCORD-31', req: (x) => (x.isin?.trim() ? '' : 'id'), falta: 'ISIN o nemotécnico' },
      { k: 'emisor', l: 'Emisor o administradora', req: p === 'caja' ? '' : 'id', opts: [ELEGIR, ...EMISORES, OTRO_EMISOR], falta: 'emisor' },
      ...(f.emisor === OTRO_EMISOR
        ? [{ k: 'emisorNuevo', l: 'Nombre del emisor nuevo', ph: 'Razón social', req: 'id' as const, falta: 'emisor' }]
        : []),
      { k: 'ccy', l: 'Moneda', req: 'id', opts: MONEDAS },
      { k: 'mercado', l: 'Mercado', req: '', opts: MERCADOS },
      { k: 'cus', l: 'Custodio que lo informa', req: '', opts: CUSTODIOS },
    ]
  if (paso === 'pf')
    return [
      { k: 'tipo', l: 'Tipo de activo', req: 'id', opts: PERFILES.map((x) => x.l), w: true },
      { k: 'cls', l: 'Clase de activo', req: 'id', opts: CLASES },
      { k: 'sub', l: 'Subclase', req: '', opts: SUBCLASES },
    ]
  if (paso === 'ev')
    return [
      { k: 'ev', l: 'Evidencia', ph: 'Prospecto, reglamento interno, certificado o línea de la cartola', req: 'e', w: true },
      { k: 'pag', l: 'Página o referencia', ph: 'Ej.: p. 4', req: '' },
      { k: 'vig', l: 'Vigente desde', req: 'e', opts: 'date' },
      { k: 'mot', l: 'Motivo', ph: 'Por qué se crea y qué casos resuelve', req: '', w: true },
    ]
  if (paso !== 'tr') return []
  const precioC: Campo[] = [
    { k: 'src', l: 'Fuente de precio', req: 't', opts: FUENTES },
    { k: 'freq', l: 'Frecuencia del precio', req: '', opts: ['Diaria', 'Semanal', 'Mensual', 'Trimestral'] },
  ]
  switch (p) {
    case 'bono':
      return [
        { k: 'cup', l: 'Tipo de cupón', req: 't', opts: ['Fijo', 'Cero', 'Flotante'] },
        ...(f.cup !== 'Cero'
          ? [
              { k: 'tasa', l: f.cup === 'Flotante' ? 'Tasa del primer período, %' : 'Tasa anual, %', ph: 'Ej.: 4,25', req: 't' as const, falta: 'tasa' },
              { k: 'frec', l: 'Frecuencia del cupón, meses', req: 't' as const, opts: ['1', '3', '6', '12'] },
            ]
          : []),
        ...(f.cup === 'Flotante'
          ? [
              { k: 'ind', l: 'Índice flotante', ph: 'Ej.: tasa de política monetaria', req: 't' as const },
              { k: 'spr', l: 'Spread, pb', ph: 'Ej.: 120', req: 't' as const },
            ]
          : []),
        { k: 'dc', l: 'Convención de días', req: 't', opts: ['ACT/365', 'ACT/360', 'ACT/ACT', '30/360'] },
        { k: 'emi', l: 'Fecha de emisión', req: 't', opts: 'date' },
        { k: 'vto', l: 'Fecha de vencimiento', req: 't', opts: 'date', ph: conCorte },
        { k: 'amort', l: 'Amortización', req: 't', opts: ['Bullet', 'Tabla del emisor'] },
        { k: 'qb', l: 'Base de cotización', req: 't', opts: ['Sin declarar', 'Por unidad', 'Por 100', 'Por 1.000'], ph: 'Obligatoria para valorizar' },
        ...precioC,
      ]
    case 'deposito':
      return [
        { k: 'emi', l: 'Fecha de inicio', req: 't', opts: 'date' },
        { k: 'vto', l: 'Fecha de vencimiento', req: 't', opts: 'date', ph: conCorte },
        { k: 'tasa', l: 'Tasa, %', ph: 'Ej.: 5,40', req: 't', falta: 'tasa' },
        { k: 'tb', l: 'Base de la tasa', req: 't', opts: ['Anual', 'Por 30 días', 'Por período'] },
        { k: 'dc', l: 'Convención de días', req: 't', opts: ['ACT/360', 'ACT/365', '30/360'] },
      ]
    case 'fondo_mutuo':
      return [
        { k: 'serie', l: 'Serie', ph: 'Ej.: B', req: 't' },
        { k: 'mfee', l: 'Comisión de administración, % anual', ph: 'Ej.: 1,19', req: 't' },
        { k: 'rd', l: 'Plazo de rescate, días', ph: 'Ej.: 3', req: 't' },
        { k: 'rdt', l: 'Tipo de días', req: 't', opts: ['Hábiles', 'Corridos'] },
        ...precioC,
      ]
    case 'fondo_inversion':
      return [
        { k: 'serie', l: 'Serie', ph: 'Ej.: A', req: 't' },
        { k: 'vint', l: 'Año de inicio (vintage)', ph: 'Ej.: 2025', req: '' },
        { k: 'call', l: 'Con llamados de capital', req: '', opts: ['Sí', 'No'] },
        { k: 'src', l: 'Fuente del valor cuota o NAV', req: 't', opts: FUENTES },
        { k: 'freq', l: 'Frecuencia del NAV', req: '', opts: ['Mensual', 'Trimestral', 'Semestral'] },
      ]
    case 'accion':
    case 'etf':
      return precioC
    case 'derivado':
      return [
        { k: 'sub2', l: 'Tipo de contrato', req: 't', opts: ['Opción', 'Futuro', 'Forward', 'Swap'] },
        { k: 'undT', l: 'Tipo de subyacente', req: 't', opts: ['Acción', 'Índice', 'Moneda', 'Tasa'] },
        { k: 'und', l: 'Subyacente', ph: 'Ej.: USD/CLP', req: 't' },
        { k: 'cs', l: 'Tamaño del contrato', ph: 'Ej.: 100', req: 't' },
        { k: 'vto', l: 'Vencimiento', req: 't', opts: 'date', ph: conCorte },
      ]
    case 'nota':
      return [
        { k: 'und', l: 'Subyacente', ph: 'Ej.: canasta de acciones locales', req: 't' },
        { k: 'prot', l: 'Capital protegido, %', ph: 'Ej.: 100', req: '' },
        { k: 'emi', l: 'Fecha de emisión', req: 't', opts: 'date' },
        { k: 'vto', l: 'Fecha de vencimiento', req: 't', opts: 'date', ph: conCorte },
      ]
    default:
      return []
  }
}

const nivel = (c: Campo, f: Formulario): Nivel => (typeof c.req === 'function' ? c.req(f) : c.req)
const vacio = (f: Formulario, k: string) => {
  const v = (f[k] ?? '').trim()
  return !v || v === ELEGIR || (k === 'qb' && v === 'Sin declarar')
}

// ── Validadores puros ────────────────────────────────────────────────────────────
/** Dígito verificador del ISIN (ISO 6166): letras a número (A=10…Z=35) y Luhn sobre los dígitos. */
export function digitoIsin(base11: string): number {
  const digitos = [...base11.toUpperCase()].map((c) => (/\d/.test(c) ? c : String(c.charCodeAt(0) - 55))).join('')
  let suma = 0
  ;[...digitos].reverse().forEach((d, i) => {
    let n = Number(d)
    if (i % 2 === 0) n *= 2
    suma += n > 9 ? n - 9 : n
  })
  return (10 - (suma % 10)) % 10
}

/** null si el ISIN es válido; si no, el motivo. */
export function validarIsin(isin: string): string | null {
  const s = isin.trim().toUpperCase()
  if (!/^[A-Z]{2}[A-Z0-9]{9}\d$/.test(s))
    return 'ISIN con formato inválido: 2 letras de país, 9 caracteres y 1 dígito verificador (12 en total).'
  const esperado = digitoIsin(s.slice(0, 11))
  return Number(s[11]) === esperado ? null : `ISIN con dígito verificador incorrecto: termina en ${s[11]}, debería ser ${esperado}.`
}

type Existente = Pick<Instrumento, 'id' | 'nombre' | 'isin' | 'nemotecnico'>

/** Busca el ISIN o el nemotécnico en Quillay y en los borradores de la sesión (menos el propio). */
export function duplicado(
  f: Formulario,
  instrumentos: readonly Existente[],
  borradores: readonly Borrador[] = [],
  propio: string | null = null,
): { k: 'isin' | 'nemo'; msg: string } | null {
  const isin = (f.isin ?? '').trim().toUpperCase()
  const nemo = (f.nemo ?? '').trim().toUpperCase()
  for (const [k, v, rot] of [
    ['isin', isin, 'ISIN'],
    ['nemo', nemo, 'nemotécnico'],
  ] as const) {
    if (!v) continue
    const i = instrumentos.find((x) => (k === 'isin' ? x.isin : x.nemotecnico)?.toUpperCase() === v)
    if (i) return { k, msg: `Ya existe en el maestro un activo con el ${rot} ${v}: ${i.nombre} (${i.id}). Búscalo antes de crear otro.` }
    const b = borradores.find((x) => x.id !== propio && (x.f[k] ?? '').trim().toUpperCase() === v)
    if (b) return { k, msg: `El ${rot} ${v} ya está en el borrador ${b.id} de esta sesión.` }
  }
  return null
}

const ISO = /^\d{4}-\d\d-\d\d$/
const NUM = /^\d+(\.\d{3})*(,\d+)?$|^\d+(,\d+)?$/

/** Errores de valor (no de ausencia), por campo. */
export function errores(
  f: Formulario,
  ctx: { instrumentos?: readonly Existente[]; borradores?: readonly Borrador[]; propio?: string | null } = {},
): Record<string, string> {
  const e: Record<string, string> = {}
  const v = (k: string) => (f[k] ?? '').trim()
  if (v('isin')) {
    const m = validarIsin(v('isin'))
    if (m) e.isin = m
  }
  if (v('nemo') && !/^[A-Za-z0-9][A-Za-z0-9.\-_/]{0,19}$/.test(v('nemo')))
    e.nemo = 'Nemotécnico inválido: hasta 20 letras, números, punto, guion o barra, sin espacios.'
  const d = duplicado(f, ctx.instrumentos ?? DATOS.instrumentos, ctx.borradores ?? [], ctx.propio ?? null)
  if (d && !e[d.k]) e[d.k] = d.msg
  if (v('ccy') && !(MONEDAS as readonly string[]).includes(v('ccy')))
    e.ccy = `Moneda no disponible en el maestro: usa ${MONEDAS.join(', ')}.`
  if (f.emisor === OTRO_EMISOR && v('emisorNuevo')) {
    const ya = EMISORES.find((x) => x.toLowerCase() === v('emisorNuevo').toLowerCase())
    if (ya) e.emisorNuevo = `${ya} ya existe en el maestro: elígelo en la lista de emisores.`
  }
  for (const k of ['tasa', 'spr', 'mfee', 'rd', 'cs', 'prot'])
    if (v(k) && !NUM.test(v(k))) e[k] = 'Escribe un número con coma decimal, p. ej. 4,25.'
  for (const k of ['emi', 'vto', 'vig']) if (v(k) && !ISO.test(v(k))) e[k] = 'Fecha inválida.'
  const p = perfil(f).k
  const usaVto = p === 'bono' || p === 'deposito' || p === 'derivado' || p === 'nota'
  const usaEmi = p === 'bono' || p === 'deposito' || p === 'nota'
  if (usaVto && !e.vto && v('vto')) {
    if (usaEmi && !e.emi && v('emi') && v('vto') <= v('emi')) e.vto = 'El vencimiento debe ser posterior a la emisión.'
    else if (v('vto') <= CORTE) e.vto = `Ya venció al corte ${fecha(CORTE)}: no se da de alta un activo vencido.`
  }
  return e
}

export interface Faltante {
  paso: Paso
  k: string
  l: string
  nivel: Exclude<Nivel, ''>
}

/** Campos obligatorios vacíos, en el orden de los pasos y sin repetir rótulo. */
export function faltantes(f: Formulario): Faltante[] {
  const out: Faltante[] = []
  for (const paso of ['id', 'pf', 'tr', 'ev'] as const)
    for (const c of camposDe(paso, f)) {
      const n = nivel(c, f)
      if (!n || !vacio(f, c.k)) continue
      const l = c.falta ?? c.l.toLowerCase()
      if (!out.some((x) => x.l === l)) out.push({ paso, k: c.k, l, nivel: n })
    }
  return out
}

// ── Objeto `ma` de la plantilla ──────────────────────────────────────────────────
const ESTADOS: Record<NonNullable<Borrador['st']>, { stLbl: string; stCls: string }> = {
  b: { stLbl: 'Borrador', stCls: 'c-pend' },
  p: { stLbl: 'Por aprobar', stCls: 'c-stale' },
  v: { stLbl: 'Aprobado', stCls: 'c-ok' },
  u: { stLbl: 'Publicado', stCls: 'c-ok' },
  x: { stLbl: 'Rechazado', stCls: 'c-err' },
}
const estadoDe = (st: Borrador['st']) => ESTADOS[st ?? 'p']

const PASOS: [Paso, string][] = [
  ['id', 'Identidad'],
  ['pf', 'Perfil'],
  ['tr', 'Términos'],
  ['ev', 'Evidencia'],
  ['pv', 'Vista previa'],
]
const RD = {
  ok: ['Disponible', 'c-ok'],
  miss: ['Falta', 'c-resp'],
  pre: ['Preliminar', 'c-wait'],
  ne: ['No evaluado', 'c-pend'],
  ns: ['No soportado', 'c-pend'],
  na: ['No aplica', ''],
} as const

const hora = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const conDef = (f: Formulario): Formulario => ({ ...DEFAULTS, ...f })
const emisorDe = (f: Formulario) => (f.emisor === OTRO_EMISOR ? f.emisorNuevo : f.emisor === ELEGIR ? '' : f.emisor) ?? ''

export interface ConexionAlta {
  tApr: boolean
  goApr: () => void
  /** Al guardar un borrador: lleva a la pestaña «Altas y cambios». */
  alGuardar: () => void
  ses: SesionAltas
}

export function armarAlta(st: EstadoAlta, set: (p: Partial<EstadoAlta>) => void, cx: ConexionAlta) {
  const isNew = st.open === 'new'
  const items = itemsAlta(cx.ses)
  const altas = items.filter((b) => !b.chg)
  const cur = !isNew && st.open ? (items.find((b) => b.id === st.open) ?? null) : null
  const chg = cur?.chg ?? null
  const f = conDef(isNew ? st.f : (cur?.f ?? {}))
  const propio = isNew ? st.fId : (cur?.id ?? null)
  const step: Paso = isNew ? st.step : 'pv'
  const yo = st.rol === 'maker' ? MAKER : CHECKER
  const p = perfil(f)

  const err = chg ? {} : errores(f, { borradores: altas, propio })
  const falt = faltantes(f)
  const mId = falt.filter((x) => x.nivel === 'id').map((x) => x.l)
  const mT = falt.filter((x) => x.nivel === 't').map((x) => x.l)
  const mE = falt.filter((x) => x.nivel === 'e').map((x) => x.l)
  const errEn = (paso: Paso) => camposDe(paso, f).filter((c) => err[c.k]).length
  const faltEn = (paso: Paso) => camposDe(paso, f).filter((c) => nivel(c, f) && vacio(f, c.k)).length
  const stepMiss = (paso: Paso) => (paso === 'pv' ? 0 : faltEn(paso) + errEn(paso))

  const setF = (k: string) => (e: { target: { value: string } }) => {
    const o = { ...conDef(st.f), [k]: e.target.value }
    if (k === 'tipo') {
      const np = PERFILES.find((x) => x.l === e.target.value)
      if (np) o.cls = ETIQUETA_CLASE[np.clase]
    }
    set({ f: o })
  }

  const fields = camposDe(step, f).map((c) => {
    const isDate = c.opts === 'date'
    const opts = Array.isArray(c.opts) ? c.opts : []
    const n = nivel(c, f)
    return {
      l: c.l,
      ph: err[c.k] ?? c.ph ?? '',
      req: !!n,
      isSel: opts.length > 0,
      isTxt: !c.opts,
      isDate,
      opts: opts.map((o) => ({ v: o, sel: f[c.k] === o })),
      v: f[c.k] ?? '',
      set: setF(c.k),
      w: c.w ? 'w' : '',
      miss: String((!!n && vacio(f, c.k)) || !!err[c.k]),
    }
  })

  // Preparación por propósito que tendría al aprobarse, deducida del formulario.
  const sinTerm = p.k === 'accion' || p.k === 'etf' || p.k === 'caja'
  const conFlujos = p.k === 'bono' || p.k === 'deposito'
  const P: Record<'i' | 't' | 'f' | 'p', [keyof typeof RD, string]> = {
    i: mId.length ? ['miss', 'falta ' + mId.join(', ')] : ['ok', (f.isin.trim() ? 'ISIN' : 'nemotécnico') + ' y emisor'],
    t:
      p.k === 'derivado'
        ? ['ns', 'tipo sin motor de cálculo habilitado']
        : sinTerm
          ? ['na', 'sin términos contractuales']
          : mT.length
            ? ['miss', 'falta ' + mT.join(', ')]
            : ['ok', 'términos completos para el tipo'],
    f:
      p.k === 'derivado' || p.k === 'nota' || (p.k === 'bono' && f.cup === 'Flotante')
        ? ['ns', 'flujos fuera del motor de cálculo']
        : !conFlujos
          ? ['na', 'sin flujos contractuales']
          : mT.length
            ? ['miss', 'bloqueado hasta completar términos']
            : ['pre', 'calendario preliminar: lo arma el motor al aprobar'],
    p: ['ne', 'se evalúa al aprobar'],
  }
  if (P.i[0] === 'miss' || P.t[0] === 'miss') P.p = ['miss', 'bloqueado: identidad o términos incompletos']
  else if (p.k === 'derivado') P.p = ['ns', 'tipo no habilitado']
  const prev = (
    [
      ['i', 'Identidad'],
      ['t', 'Términos para valorizar'],
      ['f', 'Flujos calculables'],
      ['p', 'Apto para publicar'],
    ] as const
  ).map(([k, l]) => ({ l, st: RD[P[k][0]][0], c: RD[P[k][0]][1], d: P[k][1] }))

  const termino = (k: string, l: string) => (f[k]?.trim() && !vacio(f, k) ? `${l} ${f[k]}` : '')
  const terminos = [
    p.k === 'bono' ? `cupón ${f.cup.toLowerCase()}` : '',
    termino('tasa', 'tasa'),
    p.k === 'bono' && f.cup !== 'Cero' ? `cada ${f.frec} meses` : '',
    termino('serie', 'serie'),
    termino('und', 'subyacente'),
    f.emi && ['bono', 'deposito', 'nota'].includes(p.k) ? `desde ${fecha(f.emi)}` : '',
    f.vto && ['bono', 'deposito', 'nota', 'derivado'].includes(p.k) ? `vence ${fecha(f.vto)}` : '',
    ['bono', 'fondo_mutuo', 'fondo_inversion', 'accion', 'etf'].includes(p.k) && f.src ? `precio: ${f.src}` : '',
  ].filter(Boolean)
  const pvSum = [
    ['Activo', f.name.trim() || 'Sin nombre'],
    ['Identificadores', [f.isin.trim() ? 'ISIN ' + f.isin.trim().toUpperCase() : '', f.nemo.trim() ? 'nemotécnico ' + f.nemo.trim().toUpperCase() : ''].filter(Boolean).join(' · ') || 'Sin identificador'],
    ['Emisor', emisorDe(f) || 'Sin emisor'],
    ['Tipo', `${p.l} · ${f.cls} · ${f.sub}`],
    ['Moneda y mercado', `${f.ccy} · ${f.mercado} · custodio ${f.cus}`],
    ['Términos', sinTerm ? 'No aplica a este tipo' : terminos.join(' · ') || 'Sin términos'],
    ['Evidencia', [f.ev.trim() || 'Sin evidencia', f.pag.trim(), f.vig ? 'vigente desde ' + fecha(f.vig) : ''].filter(Boolean).join(' · ')],
  ].map(([k, v]) => ({ k, v }))

  const pfNote =
    p.k === 'derivado'
      ? 'No soportado: el instrumento se puede identificar, pero ningún motor de cálculo queda habilitado.'
      : p.k === 'caja'
        ? 'Caja: sin contrato de intereses no hay términos; el saldo es de cada cuenta, no del maestro.'
        : p.k === 'fondo_inversion'
          ? 'Compromiso, llamados, distribuciones y NAV del inversionista son datos de la posición; aquí solo va el vehículo.'
          : p.k === 'bono' && f.cup === 'Flotante'
            ? 'Cupón flotante: los flujos quedan «No soportado»; no se inventa una tasa sin fijación.'
            : p.k === 'bono'
              ? 'El nominal del cliente no va en el maestro: cada cuenta usa su propia tenencia.'
              : ''

  const errList = Object.values(err)
  const bloqueaEnvio = mId.concat(mE)
  // Guarda el formulario en la sesión como borrador ('b') o propuesto, por aprobar ('p'). Deshacer lo devuelve a
  // como estaba (sin crear, o el borrador anterior).
  const almacenar = (estado: 'b' | 'p', datos: Formulario, idPrevio: string | null) => {
    const id = idPrevio ?? siguienteId('ALTA-', cx.ses)
    const at = hora()
    const prevB = cx.ses.altas[id]
    const hist = [
      ...(prevB?.hist ?? []),
      estado === 'b'
        ? { t: `${yo} ${prevB ? 'actualizó' : 'guardó'} el borrador`, at }
        : { t: `${yo} propuso el alta · evidencia: ${[datos.ev, datos.pag].filter((x) => x?.trim()).join(' ') || 'sin evidencia'}`, at },
      ...(estado === 'p' ? [{ t: 'Queda por aprobar por otra persona (cuatro ojos)', at }] : []),
    ]
    set({ open: null, f: {}, fId: null, step: 'id' })
    cx.alGuardar()
    ALTAS_ACTIVO.hacer(
      id,
      { f: { ...datos }, maker: yo, at, st: estado, hist, en: Date.now() },
      estado === 'b' ? `${id} guardado como borrador · lo retomas en Altas y cambios` : `${id} propuesto · queda por aprobar`,
      estado === 'p' ? { detalle: `Lo aprueba ${CHECKER}: cambia a «${CHECKER} · aprueba» para revisarlo.` } : {},
    )
  }
  const guardar = () => almacenar('b', f, st.fId)
  const enviar = () => {
    if (bloqueaEnvio.length || errList.length) return
    almacenar('p', isNew ? f : (cur?.f ?? f), isNew ? st.fId : (cur?.id ?? null))
  }
  const decidir = (estado: DecisionAltaActivo['estado'], texto: string, motivo?: string) => {
    if (!cur) return
    set({ open: null, motivo: '', err: '' })
    DECISIONES_ALTA.hacer(cur.id, { estado, quien: yo, en: Date.now(), ...(motivo ? { motivo } : {}) }, texto)
  }
  const W0 = chg ? 'Cambio' : 'Alta'
  const rechazar = () => {
    const m = st.motivo.trim()
    if (m.length < 5) return set({ err: 'Escribe el motivo del rechazo (al menos 5 caracteres).' })
    decidir('Rechazada', `${W0} ${cur?.id ?? ''} rechazada · vuelve a quien la propuso`, m)
  }
  const act = (lbl: string, cls: string, go: () => void, off = false, tip = '') => ({ lbl, cls, go, off, tip })
  const cerrar = () => set({ open: null, f: {}, fId: null, step: 'id', motivo: '', err: '' })

  let acts: ReturnType<typeof act>[] = []
  let foot = ''
  if (isNew) {
    const i = PASOS.findIndex((x) => x[0] === step)
    if (i > 0) acts.push(act('Anterior', 'btn-ghost', () => set({ step: PASOS[i - 1]![0] })))
    if (i < PASOS.length - 1) acts.push(act('Siguiente', 'btn-secondary', () => set({ step: PASOS[i + 1]![0] })))
    acts.push(act('Guardar borrador', 'btn-ghost', guardar, !(f.name.trim() || f.nemo.trim() || f.isin.trim()), 'Se puede guardar incompleto; queda solo en esta sesión'))
    if (step === 'pv')
      acts.push(act('Enviar a aprobación', 'btn-accent', enviar, bloqueaEnvio.length > 0 || errList.length > 0, 'Lo aprueba otra persona'))
    acts.push(act('Cancelar', 'btn-ghost', cerrar))
    const n = stepMiss(step)
    foot =
      step === 'pv'
        ? bloqueaEnvio.length
          ? `Para enviar a aprobación falta: ${bloqueaEnvio.join(', ')}.`
          : errList.length
            ? `Corrige ${errList.length === 1 ? 'el error marcado' : `los ${errList.length} errores marcados`} antes de enviar.`
            : mT.length
              ? 'Se puede enviar con términos incompletos; el cálculo afectado queda bloqueado.'
              : 'Al enviarlo queda «Por aprobar»; no se usa hasta que otra persona lo apruebe.'
        : n
          ? `${n === 1 ? 'Falta o hay que corregir 1 campo' : `Faltan o hay que corregir ${n} campos`} en este paso.`
          : 'Paso completo.'
  } else if (cur && cur.st === 'p') {
    const W = chg ? 'cambio' : 'alta'
    if (st.rol === 'checker' && cur.maker !== yo) {
      acts = [
        act(`Aprobar ${W}`, 'btn-accent', () =>
          decidir('Aprobada', `${W0} ${cur.id} aprobada · ${chg ? `nueva versión vigente desde ${fecha(chg.vig)}` : 'ya se usa para valorizar'}`),
        ),
        act('Rechazar', 'btn-secondary', rechazar, false, 'Pide el motivo'),
        ...(chg ? [] : [act('Publicar', 'btn-secondary', () => decidir('Publicada', `Alta ${cur.id} aprobada y publicada · entra al maestro`))]),
        act('Cerrar', 'btn-ghost', cerrar),
      ]
      foot = `Lo propuso ${cur.maker}: revisa ${chg ? 'el valor anterior y el propuesto' : 'los datos'} y la evidencia antes de aprobar. Para rechazar, escribe el motivo.`
    } else if (cur.maker === yo) {
      acts = [
        act('Aprobar', 'btn-accent', () => {}, true, 'Cuatro ojos: no puedes aprobar lo que propusiste'),
        act('Retirar', 'btn-ghost', () => decidir('Retirada', `${W0} ${cur.id} retirada · ya no espera aprobación`)),
        act('Cerrar', 'btn-ghost', cerrar),
      ]
      foot = 'Lo propusiste tú: lo aprueba otra persona.'
    } else {
      acts = [act('Aprobar', 'btn-accent', () => {}, true, `Lo aprueba ${CHECKER}`), act('Cerrar', 'btn-ghost', cerrar)]
      foot = `Por aprobar: lo aprueba ${CHECKER}.`
    }
  } else if (cur && cur.st === 'b') {
    if (st.rol === 'maker') {
      acts = [
        act('Retomar borrador', 'btn-accent', () => set({ open: 'new', f: { ...cur.f }, fId: cur.id, step: 'id' })),
        act('Enviar a aprobación', 'btn-secondary', enviar, bloqueaEnvio.length > 0 || errList.length > 0),
        act('Descartar', 'btn-ghost', () => {
          set({ open: null })
          ALTAS_ACTIVO.hacer(cur.id, undefined, `Borrador ${cur.id} descartado`)
        }),
      ]
      foot = 'Borrador de esta sesión: todavía no se envía a aprobación ni se usa.'
    } else {
      acts = [act('Aprobar', 'btn-accent', () => {}, true, 'Primero hay que enviarlo a aprobación'), act('Cerrar', 'btn-ghost', cerrar)]
      foot = `Borrador de ${cur.maker}: todavía no se envía a aprobación.`
    }
  } else if (cur) {
    acts = [act('Cerrar', 'btn-ghost', cerrar)]
    foot =
      cur.st === 'x'
        ? 'Rechazado: no se usa.'
        : chg
          ? 'Aprobado: la ficha ya muestra el valor nuevo.'
          : cur.st === 'u'
            ? 'Aprobado y publicado: ya se usa para valorizar y entra a los reportes.'
            : 'Aprobado: ya se usa para valorizar.'
  }

  return {
    roles: (
      [
        ['maker', `${MAKER} · crea`],
        ['checker', `${CHECKER} · aprueba`],
      ] as const
    ).map(([r, lbl]) => ({ lbl, on: String(st.rol === r), pick: () => set({ rol: r }) })),
    openNew: () => set({ open: 'new', f: {}, fId: null, step: 'id' }),
    close: cerrar,
    open: !!st.open,
    title: isNew
      ? st.fId
        ? `Borrador ${st.fId}`
        : 'Nuevo activo'
      : chg
        ? `Cambio en ${f.name}: ${chg.rotulo.toLowerCase()}`
        : f.name || f.nemo || f.isin,
    sub: isNew
      ? 'Identidad → tipo de activo → términos → evidencia → vista previa. Lo creas tú y lo aprueba otra persona.'
      : `${cur?.id ?? ''} · ${cur?.st === 'p' ? 'propuesto' : 'guardado'} por ${cur?.maker ?? ''} · ${cur?.at ?? ''}`,
    cur: isNew && !st.fId ? { stLbl: 'Sin guardar', stCls: 'c-pend' } : estadoDe(cur?.st),
    // Rechazar pide motivo (lo escribe quien aprueba, sobre la propuesta abierta).
    rejOn: !!cur && cur.st === 'p' && st.rol === 'checker' && cur.maker !== yo,
    motivo: st.motivo,
    onMotivo: (e: { target: { value: string } }) => set({ motivo: e.target.value, err: '' }),
    rejErr: st.err,
    kindLbl: chg ? 'Propuesta de cambio' : 'Creación manual',
    fromCase: false,
    caseRef: '',
    fields,
    ro: !isNew,
    isChg: !!chg,
    notChg: !chg,
    chg: chg
      ? [
          ['Activo', `${f.name} (${chg.instrumentoId})`],
          ['Campo', chg.rotulo],
          ['Valor anterior', chg.ant],
          ['Valor propuesto', chg.nue],
          ['Vigente desde', fecha(chg.vig)],
          ['Tipo de cambio', chg.tipo],
          ['Impacto', chg.impacto],
          ['Evidencia', chg.ev],
          ['Motivo', chg.mot],
        ].map(([k, v]) => ({ k, v }))
      : [],
    steps: PASOS.map(([k, l], i) => ({
      n: String(i + 1),
      l,
      on: String(step === k),
      m: stepMiss(k) ? String(stepMiss(k)) : '',
      hasM: stepMiss(k) > 0,
      pick: () => set({ step: k }),
    })),
    isNewF: isNew,
    isPv: step === 'pv',
    notPv: step !== 'pv',
    pfNote,
    hasPfNote: (step === 'pf' || step === 'tr') && !!pfNote,
    trEmpty: step === 'tr' && camposDe('tr', f).length === 0,
    trEmptyTxt: 'Este tipo no tiene términos contractuales: el saldo o la cantidad son datos de la posición.',
    hasAdv: false,
    advL: '',
    advTg: () => {},
    prev,
    pvSum,
    termsMiss: mT.length ? `Términos que faltan para calcular: ${mT.join(', ')}.` : '',
    hasTermsMiss: !chg && mT.length > 0,
    noAtFlows: false,
    flows: [],
    flowNote: '',
    hasAt: false,
    atOk: false,
    atMiss: false,
    at: { ok: false, why: '' },
    hasDup: errList.length > 0,
    dup: errList.join(' '),
    hasHist: !!cur,
    hist: cur?.hist ?? [],
    acts,
    foot,
    tApr: String(cx.tApr),
    isApr: cx.tApr,
    goApr: cx.goApr,
    nPend: String(items.filter((b) => b.st === 'p' || b.st === 'b').length),
    none: items.length === 0,
    list: items.map((b) => {
      const g = conDef(b.f)
      const open = () => set({ open: b.id })
      if (b.chg)
        return {
          name: g.name,
          ids: `${b.chg.instrumentoId} · ${b.chg.rotulo}: ${b.chg.ant} → ${b.chg.nue}`,
          tipo: 'Cambio de condición',
          cc: b.chg.tipo,
          issuer: g.emisor || 'Sin emisor',
          src: `vigente desde ${fecha(b.chg.vig)}`,
          freq: b.chg.ev,
          maker: b.maker,
          at: `${b.id} · ${b.at}`,
          ...estadoDe(b.st),
          open,
        }
      return {
        name: g.name || g.nemo || g.isin,
        ids: [g.nemo.toUpperCase(), g.isin.toUpperCase()].filter(Boolean).join(' · ') || b.id,
        tipo: perfil(g).l,
        cc: `${g.cls} · ${g.ccy}`,
        issuer: emisorDe(g) || 'Sin emisor',
        src: g.src && !['deposito', 'derivado', 'nota', 'caja'].includes(perfil(g).k) ? g.src : 'Sin fuente de precio',
        freq: g.vig ? `vigente desde ${fecha(g.vig)}` : '',
        maker: b.maker,
        at: `${b.id} · ${b.at}`,
        ...estadoDe(b.st),
        open,
      }
    }),
  }
}
