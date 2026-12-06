// Lógica pura de /cliente/ajustes y /bpo/ajustes (un solo cuerpo, src/comp/AjustesCuerpo.tsx).
// Sin React ni DOM: lo prueba src/comp/ajustes.logica.test.ts.

export type Lado = 'cliente' | 'bpo'

export type SeccionAjustes =
  | 'apa'
  | 'cta'
  | 'reg'
  | 'not'
  | 'seg'
  | 'acc'
  | 'per'
  | 'opa'
  | 'cus'
  | 'prc'
  | 'rec'
  | 'dec'
  | 'pol'
  | 'fee'
  | 'rpt'
  | 'brd'
  | 'ask'
  | 'dat'
  | 'int'

/** Secciones que son políticas con vigencia: lo que se cambia queda como borrador hasta proponerlo. */
export const POLITICAS: Readonly<Record<string, { nombre: string; siguiente: string }>> = {
  opa: { nombre: 'Acuerdo de operación', siguiente: 'Versión 4' },
  cus: { nombre: 'Custodios y entregas', siguiente: 'Nueva versión' },
  prc: { nombre: 'Precios y valorización', siguiente: 'Política 5' },
  rec: { nombre: 'Conciliación', siguiente: 'Política 3' },
  dec: { nombre: 'Precisión y redondeo', siguiente: 'Política 2' },
  fee: { nombre: 'Comisiones', siguiente: 'Nueva versión' },
  dat: { nombre: 'Datos y retención', siguiente: 'Nueva versión' },
}

export const esPolitica = (sec: string): boolean => sec in POLITICAS

export type ValorCampo = string | boolean

/** Un ajuste cambiado en la sesión: el valor nuevo y el de origen, para mostrar «de → a» y deshacer. */
export interface ValorAjuste {
  valor: ValorCampo
  inicial: ValorCampo
  rotulo: string
}

export const claveAjuste = (sec: string, rotulo: string): string => `${sec}|${rotulo}`
export const seccionDe = (clave: string): string => clave.split('|')[0] ?? ''

export function textoValor(v: ValorCampo): string {
  if (v === true) return 'activado'
  if (v === false) return 'desactivado'
  return v === '' ? 'vacío' : v
}

export interface Cambio {
  clave: string
  rotulo: string
  de: string
  a: string
}

/** Cambios vigentes de una sección (los que difieren del origen), en el orden en que se hicieron. */
export function cambiosDe(valores: Readonly<Record<string, ValorAjuste>>, sec: string): Cambio[] {
  return Object.entries(valores)
    .filter(([k, v]) => seccionDe(k) === sec && v.valor !== v.inicial)
    .map(([k, v]) => ({
      clave: k,
      rotulo: v.rotulo,
      de: textoValor(v.inicial),
      a: textoValor(v.valor),
    }))
}

/** Texto del aviso al guardar un ajuste: lo personal se guarda; lo de una política queda en la propuesta. */
export function textoGuardado(sec: string, rotulo: string, v: ValorCampo): string {
  return esPolitica(sec)
    ? `${rotulo}: ${textoValor(v)} · queda en la propuesta`
    : `${rotulo}: ${textoValor(v)} · guardado`
}

export const MOTIVO_MINIMO = 10

/** Una propuesta de nueva versión necesita al menos un cambio y un motivo que lea quien aprueba. */
export function errorPropuesta(cambios: readonly Cambio[], motivo: string): string | null {
  if (!cambios.length) return 'Cambia al menos un valor de esta sección antes de proponer.'
  if (motivo.trim().length < MOTIVO_MINIMO)
    return `Escribe el motivo (al menos ${MOTIVO_MINIMO} caracteres): lo lee quien aprueba.`
  return null
}

// ───────────────────────── personas y roles ─────────────────────────

export const ROLES = [
  'Administrador',
  'Operaciones',
  'Revisor',
  'Banquero',
  'Familia',
  'Solo lectura',
] as const
export type Rol = (typeof ROLES)[number]

export interface PersonaAjustes {
  id: string
  nombre: string
  rol: Rol
  /** Lo que se ve bajo el nombre: «Banquero · 4 familias». */
  alcance: string
}

/** Cambiar un rol no puede dejar a la organización sin administrador. */
export function errorCambioRol(
  personas: readonly { id: string; rol: Rol }[],
  id: string,
  nuevo: Rol,
): string | null {
  const p = personas.find((x) => x.id === id)
  if (!p) return 'Esa persona ya no está en la organización.'
  if (p.rol === nuevo) return 'Elige un rol distinto del actual.'
  const admins = personas.filter((x) => x.rol === 'Administrador' && x.id !== id).length
  if (p.rol === 'Administrador' && admins === 0)
    return 'Una organización nunca queda sin administrador: nombra a otra persona antes.'
  return null
}

export interface DatosInvitacion {
  nombre: string
  correo: string
  rol: Rol
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function errorInvitacion(
  d: DatosInvitacion,
  correosUsados: readonly string[],
): string | null {
  if (d.nombre.trim().length < 3) return 'Escribe el nombre y apellido de la persona.'
  if (!CORREO.test(d.correo.trim())) return 'Escribe un correo válido (nombre@dominio.cl).'
  const c = d.correo.trim().toLowerCase()
  if (correosUsados.some((x) => x.toLowerCase() === c))
    return 'Ya hay una persona o invitación con ese correo.'
  return null
}

/** Correo de una persona a partir de su nombre y dominio («Carla Ibáñez» → carla.ibanez@dominio). */
export function correoDe(nombre: string, dominio: string): string {
  return (
    nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().split(/\s+/).join('.') +
    '@' +
    dominio
  )
}

export function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

// ───────────────────────── logo ─────────────────────────

export const LOGO_MAX_BYTES = 1024 * 1024

export function errorLogo(nombre: string, tipo: string, bytes: number): string | null {
  const ok = /\.(svg|png)$/i.test(nombre) || tipo === 'image/svg+xml' || tipo === 'image/png'
  if (!ok) return 'El logo debe ser SVG o PNG.'
  if (bytes > LOGO_MAX_BYTES) return 'El logo pesa más de 1 MB: usa uno más liviano.'
  if (bytes === 0) return 'El archivo está vacío.'
  return null
}

export function tamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString('es-CL')} KB`
}

// ───────────────────────── temas (los mismos de public/gn.js) ─────────────────────────

export interface Tema {
  nombre: string
  acento: string
  presionado: string
  debil: string
  velo: string
  velo2: string
}

/** Copia de THEMES en public/gn.js (que es quien los aplica a toda la app). */
export const TEMAS: Readonly<Record<string, Tema>> = {
  menta: {
    nombre: 'Menta',
    acento: '#2E9C78',
    presionado: '#22755A',
    debil: '#E6F4EE',
    velo: '#BEE9D7',
    velo2: '#E3F2C8',
  },
  lavanda: {
    nombre: 'Lavanda',
    acento: '#7B61FF',
    presionado: '#6142FF',
    debil: '#EEEBFF',
    velo: '#D6CCFF',
    velo2: '#F3D4F0',
  },
  rosa: {
    nombre: 'Rosa',
    acento: '#E0476F',
    presionado: '#C8224D',
    debil: '#FCE9EE',
    velo: '#F8C6D3',
    velo2: '#FBE0C9',
  },
  miel: {
    nombre: 'Miel',
    acento: '#D9921F',
    presionado: '#926215',
    debil: '#FBF1DE',
    velo: '#F6DCA4',
    velo2: '#F7D0B5',
  },
  arena: {
    nombre: 'Arena',
    acento: '#8C7B66',
    presionado: '#716250',
    debil: '#F2EFEA',
    velo: '#E6DCCF',
    velo2: '#EFE7DA',
  },
  grafito: {
    nombre: 'Grafito',
    acento: '#697077',
    presionado: '#4A4A4A',
    debil: '#F0F0F0',
    velo: '#DADADA',
    velo2: '#ECECEC',
  },
}

/** Lo que guarda gn.js en localStorage['vk-theme']. */
export interface EleccionTema {
  c: string
  leftOn: boolean
  l: string
}

export const TEMA_INICIAL: EleccionTema = { c: 'menta', leftOn: false, l: 'lavanda' }

export function normalizarTema(o: Partial<EleccionTema> | null | undefined): EleccionTema {
  const c = o?.c && TEMAS[o.c] ? o.c : TEMA_INICIAL.c
  const l = o?.l && TEMAS[o.l] ? o.l : TEMA_INICIAL.l
  return { c, l, leftOn: !!o?.leftOn }
}

export const mismoTema = (a: EleccionTema, b: EleccionTema): boolean =>
  a.c === b.c && a.l === b.l && a.leftOn === b.leftOn

/** Texto del aviso al cambiar de `antes` a `despues`. */
export function textoTema(antes: EleccionTema, despues: EleccionTema): string {
  if (mismoTema(despues, TEMA_INICIAL) && !mismoTema(antes, TEMA_INICIAL))
    return 'Apariencia restablecida · Menta'
  if (antes.c !== despues.c)
    return `Color ${TEMAS[despues.c]!.nombre} aplicado en todas tus pantallas`
  if (antes.leftOn !== despues.leftOn)
    return despues.leftOn
      ? `Velo izquierdo ${TEMAS[despues.l]!.nombre} activado`
      : 'Velo izquierdo desactivado'
  return `Velo izquierdo ${TEMAS[despues.l]!.nombre} aplicado`
}

// ───────────────────────── escala de rating ─────────────────────────

/** Equivalencias estándar de la escala de largo plazo entre clasificadoras (públicas, no son datos de la firma). */
export const EQUIVALENCIAS_RATING: readonly {
  sp: string
  moodys: string
  fitch: string
  local: string
}[] = [
  ['AAA', 'Aaa'],
  ['AA+', 'Aa1'],
  ['AA', 'Aa2'],
  ['AA-', 'Aa3'],
  ['A+', 'A1'],
  ['A', 'A2'],
  ['A-', 'A3'],
  ['BBB+', 'Baa1'],
  ['BBB', 'Baa2'],
  ['BBB-', 'Baa3'],
  ['BB+', 'Ba1'],
  ['BB', 'Ba2'],
  ['BB-', 'Ba3'],
  ['B+', 'B1'],
  ['B', 'B2'],
  ['B-', 'B3'],
  ['CCC', 'Caa'],
].map(([sp, moodys]) => ({ sp: sp!, moodys: moodys!, fitch: sp!, local: `${sp!} (cl)` }))

// ───────────────────────── PDF mínimo ─────────────────────────

/** Texto a bytes Latin-1 (WinAnsi cubre las letras del español, «·», ««» y «»»). Lo demás pasa a «?». */
function latin1(s: string): number[] {
  const out: number[] = []
  for (const ch of s) {
    const c = ch.codePointAt(0)!
    if (c === 0x2019 || c === 0x2018) out.push(0x27)
    else if (c === 0x2013 || c === 0x2014 || c === 0x2212) out.push(0x2d)
    else if (c === 0x2192) out.push(0x3e)
    else out.push(c < 256 ? c : 0x3f)
  }
  return out
}

const escaparPdf = (s: string): string => s.replace(/[\\()]/g, (m) => '\\' + m)

/**
 * PDF de una página A4 con un título y líneas de texto (Helvetica). Sin librerías: objetos, xref y trailer.
 * Las líneas largas se cortan a 95 caracteres.
 */
export function pdfSimple(titulo: string, lineas: readonly string[]): Uint8Array<ArrayBuffer> {
  const cortadas: string[] = []
  for (const l of lineas) {
    let resto = l
    while (resto.length > 95) {
      const i = resto.lastIndexOf(' ', 95)
      const corte = i > 20 ? i : 95
      cortadas.push(resto.slice(0, corte))
      resto = resto.slice(corte).trimStart()
    }
    cortadas.push(resto)
  }
  const ops = [`BT /F1 16 Tf 56 780 Td (${escaparPdf(titulo)}) Tj ET`]
  cortadas
    .slice(0, 48)
    .forEach((l, i) => ops.push(`BT /F1 10.5 Tf 56 ${748 - i * 15} Td (${escaparPdf(l)}) Tj ET`))
  const contenido = ops.join('\n')
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    `<< /Length ${latin1(contenido).length} >>\nstream\n${contenido}\nendstream`,
  ]
  const bytes: number[] = latin1('%PDF-1.4\n')
  const offsets: number[] = []
  objetos.forEach((o, i) => {
    offsets.push(bytes.length)
    bytes.push(...latin1(`${i + 1} 0 obj\n${o}\nendobj\n`))
  })
  const xref = bytes.length
  const filas = offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  bytes.push(
    ...latin1(
      `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${filas}trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
    ),
  )
  return new Uint8Array(bytes)
}
