// Exportar de verdad: arma el archivo con las filas que la pantalla muestra (con sus filtros y orden) y lo
// descarga. CSV para Excel en es-CL (BOM UTF-8, separador «;», CRLF) y .xlsx mínimo sin librerías
// (OOXML guardado en un ZIP sin compresión). Las celdas van como se ven en pantalla: texto ya formateado
// es-CL; solo los `number` se escriben como número. Guía: docs/ACCIONES.md.
import { accionHecha } from './sesion'

/** Valor de una celda. `null`/`undefined` salen vacías. */
export type Celda = string | number | null | undefined

/** Columna de una tabla: título y cómo sacar el valor visible de cada fila. */
export interface Columna<T> {
  titulo: string
  valor: (fila: T) => Celda
}

/** Tabla lista para escribir: encabezados y filas de celdas. */
export interface Tabla {
  encabezados: readonly string[]
  filas: readonly (readonly Celda[])[]
}

/** Pasa columnas + objetos a una tabla de celdas. */
export function aTabla<T>(columnas: readonly Columna<T>[], filas: readonly T[]): Tabla {
  return {
    encabezados: columnas.map((c) => c.titulo),
    filas: filas.map((f) => columnas.map((c) => c.valor(f))),
  }
}

// ───────────────────────── CSV ─────────────────────────

const BOM = '﻿'

function celdaCSV(v: Celda, sep: string): string {
  if (v === null || v === undefined) return ''
  const s = String(v)
  return s.includes(sep) || /["\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** Texto CSV (con BOM). Separador «;» porque Excel en es-CL usa la coma como decimal. */
export function aCSV(t: Tabla, sep = ';'): string {
  const lineas = [t.encabezados, ...t.filas].map((f) => f.map((c) => celdaCSV(c, sep)).join(sep))
  return BOM + lineas.join('\r\n') + '\r\n'
}

// ───────────────────────── XLSX ─────────────────────────

function xml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    // Caracteres de control no válidos en XML 1.0.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
}

function columnaLetra(i: number): string {
  let s = ''
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s
  return s
}

function hojaXML(t: Tabla): string {
  const fila = (celdas: readonly Celda[], r: number, estilo: string) =>
    `<row r="${r}">` +
    celdas
      .map((v, i) => {
        const ref = `${columnaLetra(i)}${r}`
        if (v === null || v === undefined || v === '') return ''
        if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"${estilo}><v>${v}</v></c>`
        return `<c r="${ref}" t="inlineStr"${estilo}><is><t xml:space="preserve">${xml(String(v))}</t></is></c>`
      })
      .join('') +
    '</row>'
  const anchos = t.encabezados
    .map((h, i) => {
      const largo = Math.max(h.length, ...t.filas.map((f) => String(f[i] ?? '').length))
      return `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, Math.max(8, largo + 2))}" customWidth="1"/>`
    })
    .join('')
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    (anchos ? `<cols>${anchos}</cols>` : '') +
    '<sheetData>' +
    fila(t.encabezados, 1, ' s="1"') +
    t.filas.map((f, i) => fila(f, i + 2, '')).join('') +
    '</sheetData></worksheet>'
  )
}

function nombreHoja(s: string, usados: Set<string>): string {
  const base = s.replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Hoja'
  let n = base
  for (let i = 2; usados.has(n.toLowerCase()); i++) n = `${base.slice(0, 28)} ${i}`
  usados.add(n.toLowerCase())
  return n
}

/** Libro .xlsx con una hoja por tabla (encabezado en negrita y fijo). */
export function aXLSX(hojas: readonly { nombre: string; tabla: Tabla }[]): Uint8Array {
  const usados = new Set<string>()
  const nombres = hojas.map((h) => nombreHoja(h.nombre, usados))
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
  const nsR = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
  const archivos: [string, string][] = [
    [
      '[Content_Types].xml',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        hojas
          .map(
            (_, i) =>
              `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
          )
          .join('') +
        '</Types>',
    ],
    [
      '_rels/.rels',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    ],
    [
      'xl/workbook.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${ns} ${nsR}><sheets>` +
        nombres.map((n, i) => `<sheet name="${xml(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') +
        '</sheets></workbook>',
    ],
    [
      'xl/_rels/workbook.xml.rels',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        hojas
          .map(
            (_, i) =>
              `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
          )
          .join('') +
        `<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ],
    [
      'xl/styles.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet ${ns}>` +
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
        '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>' +
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    ],
    ...hojas.map((h, i): [string, string] => [`xl/worksheets/sheet${i + 1}.xml`, hojaXML(h.tabla)]),
  ]
  return zipSinCompresion(archivos.map(([n, s]) => [n, new TextEncoder().encode(s)]))
}

// ZIP «stored» (método 0): basta para OOXML y evita una librería de compresión.
const TABLA_CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < b.length; i++) c = TABLA_CRC[(c ^ b[i]!) & 0xff]! ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function zipSinCompresion(archivos: readonly [string, Uint8Array][]): Uint8Array {
  const enc = new TextEncoder()
  const partes: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  // Fecha DOS fija (1-1-2026 00:00): el archivo sale igual cada vez para los mismos datos.
  const fechaDos = ((2026 - 1980) << 9) | (1 << 5) | 1
  for (const [nombre, datos] of archivos) {
    const n = enc.encode(nombre)
    const crc = crc32(datos)
    const local = new Uint8Array(30 + n.length)
    const v = new DataView(local.buffer)
    v.setUint32(0, 0x04034b50, true)
    v.setUint16(4, 20, true)
    v.setUint16(6, 0x0800, true) // nombres en UTF-8
    v.setUint16(8, 0, true)
    v.setUint16(10, 0, true)
    v.setUint16(12, fechaDos, true)
    v.setUint32(14, crc, true)
    v.setUint32(18, datos.length, true)
    v.setUint32(22, datos.length, true)
    v.setUint16(26, n.length, true)
    v.setUint16(28, 0, true)
    local.set(n, 30)
    const c = new Uint8Array(46 + n.length)
    const w = new DataView(c.buffer)
    w.setUint32(0, 0x02014b50, true)
    w.setUint16(4, 20, true)
    w.setUint16(6, 20, true)
    w.setUint16(8, 0x0800, true)
    w.setUint16(10, 0, true)
    w.setUint16(12, 0, true)
    w.setUint16(14, fechaDos, true)
    w.setUint32(16, crc, true)
    w.setUint32(20, datos.length, true)
    w.setUint32(24, datos.length, true)
    w.setUint16(28, n.length, true)
    w.setUint32(42, offset, true)
    c.set(n, 46)
    partes.push(local, datos)
    central.push(c)
    offset += local.length + datos.length
  }
  const tamCentral = central.reduce((s, c) => s + c.length, 0)
  const fin = new Uint8Array(22)
  const f = new DataView(fin.buffer)
  f.setUint32(0, 0x06054b50, true)
  f.setUint16(8, archivos.length, true)
  f.setUint16(10, archivos.length, true)
  f.setUint32(12, tamCentral, true)
  f.setUint32(16, offset, true)
  const todo = new Uint8Array(offset + tamCentral + fin.length)
  let p = 0
  for (const x of [...partes, ...central, fin]) {
    todo.set(x, p)
    p += x.length
  }
  return todo
}

// ───────────────────────── descargar ─────────────────────────

/** «Precios al corte» → «varenne-precios-al-corte». */
export function nombreArchivo(nombre: string): string {
  const slug = nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug.startsWith('varenne') ? slug : `varenne-${slug || 'datos'}`
}

/** Descarga un Blob con ese nombre de archivo (en el navegador). */
export function descargarBlob(archivo: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = archivo
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    a.remove()
    URL.revokeObjectURL(url)
  }, 4000)
}

/** Descarga texto plano (o el tipo que se indique). `archivo` lleva su extensión. */
export function descargarTexto(archivo: string, texto: string, tipo = 'text/plain;charset=utf-8'): void {
  descargarBlob(archivo, new Blob([texto], { type: tipo }))
}

function sinExtension(nombre: string): string {
  return nombreArchivo(nombre.replace(/\.(csv|xlsx)$/i, ''))
}

/**
 * Descarga un CSV para Excel. `nombre` sin extensión («Movimientos de noviembre»); el archivo queda
 * «varenne-movimientos-de-noviembre.csv». Devuelve el nombre del archivo.
 */
export function exportarCSV<T>(
  nombre: string,
  columnas: readonly Columna<T>[],
  filas: readonly T[],
  opciones: OpcionesExportar = {},
): string {
  const archivo = `${sinExtension(nombre)}.csv`
  descargarTexto(archivo, aCSV(aTabla(columnas, filas)), 'text/csv;charset=utf-8')
  if (opciones.aviso !== false) avisoDescarga('CSV', archivo, filas.length)
  return archivo
}

/** `aviso: false` descarga sin mostrar «CSV descargado · N filas». */
export interface OpcionesExportar {
  aviso?: boolean
}

function avisoDescarga(tipo: string, archivo: string, n: number): void {
  accionHecha(`${tipo} descargado`, { detalle: `${n} ${n === 1 ? 'fila' : 'filas'} · ${archivo}` })
}

/** Descarga un .xlsx de una hoja (más `extra`, p. ej. una hoja «Contexto»). Devuelve el nombre del archivo. */
export function exportarXLSX<T>(
  nombre: string,
  columnas: readonly Columna<T>[],
  filas: readonly T[],
  extra: readonly { nombre: string; tabla: Tabla }[] = [],
  opciones: OpcionesExportar = {},
): string {
  const archivo = `${sinExtension(nombre)}.xlsx`
  const bytes = aXLSX([{ nombre, tabla: aTabla(columnas, filas) }, ...extra])
  descargarBlob(
    archivo,
    new Blob([bytes as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
  if (opciones.aviso !== false) avisoDescarga('Excel', archivo, filas.length)
  return archivo
}

/**
 * Descarga un .xlsx con varias hojas ya armadas (p. ej. la evidencia de una auditoría: posiciones, linaje,
 * decisiones, contexto). El aviso cuenta las hojas. Devuelve el nombre del archivo.
 */
export function exportarLibro(
  nombre: string,
  hojas: readonly { nombre: string; tabla: Tabla }[],
  opciones: OpcionesExportar = {},
): string {
  const archivo = `${sinExtension(nombre)}.xlsx`
  descargarBlob(
    archivo,
    new Blob([aXLSX(hojas) as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
  if (opciones.aviso !== false)
    accionHecha('Excel descargado', {
      detalle: `${hojas.length} ${hojas.length === 1 ? 'hoja' : 'hojas'} · ${archivo}`,
    })
  return archivo
}

/**
 * «Exportar PDF»: abre el diálogo de impresión del navegador con la hoja de impresión de la pantalla (sin barra,
 * botones ni paneles) y sugiere `varenne-<nombre>` como nombre del archivo. El usuario elige «Guardar como PDF».
 */
export function exportarPDF(nombre: string, detalle?: string): void {
  const antes = document.title
  document.title = sinExtension(nombre)
  const volver = () => {
    document.title = antes
    window.removeEventListener('afterprint', volver)
  }
  window.addEventListener('afterprint', volver)
  accionHecha('PDF listo para guardar', { detalle: detalle ?? `Elige «Guardar como PDF» · ${document.title}.pdf` })
  // El aviso se pinta antes de que el diálogo de impresión bloquee la página; la hoja de impresión lo oculta.
  window.setTimeout(() => {
    try {
      window.print()
    } finally {
      window.setTimeout(volver, 1000)
    }
  }, 60)
}

/** Hoja «Contexto» estándar: qué pantalla, qué alcance y corte. Pásala en `extra` de exportarXLSX. */
export function hojaContexto(datos: readonly [string, string][]): { nombre: string; tabla: Tabla } {
  return { nombre: 'Contexto', tabla: { encabezados: ['Dato', 'Valor'], filas: datos } }
}
