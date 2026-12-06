import { describe, expect, it } from 'vitest'
import { aCSV, aTabla, aXLSX, crc32, hojaContexto, nombreArchivo, type Columna } from './exportar'

interface Mov {
  fecha: string
  glosa: string
  monto: string
}
const cols: Columna<Mov>[] = [
  { titulo: 'Fecha', valor: (m) => m.fecha },
  { titulo: 'Glosa', valor: (m) => m.glosa },
  { titulo: 'Monto', valor: (m) => m.monto },
]
const filas: Mov[] = [
  { fecha: '30-11-2026', glosa: 'Dividendo; abono', monto: '1.234.567' },
  { fecha: '29-11-2026', glosa: 'Dice "hola"\ny sigue', monto: '−12,50' },
]

describe('CSV', () => {
  it('BOM, separador «;», CRLF y comillas donde hace falta', () => {
    const csv = aCSV(aTabla(cols, filas))
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    const lineas = csv.slice(1).split('\r\n')
    expect(lineas[0]).toBe('Fecha;Glosa;Monto')
    expect(lineas[1]).toBe('30-11-2026;"Dividendo; abono";1.234.567')
    expect(csv).toContain('"Dice ""hola""\ny sigue";−12,50')
    expect(csv.endsWith('\r\n')).toBe(true)
  })

  it('celdas vacías y números', () => {
    expect(aCSV({ encabezados: ['a', 'b'], filas: [[null, 3]] })).toBe('﻿a;b\r\n;3\r\n')
  })
})

describe('XLSX', () => {
  const bytes = aXLSX([{ nombre: 'Movimientos', tabla: aTabla(cols, filas) }, hojaContexto([['Corte', '30-11-2026']])])
  const texto = new TextDecoder().decode(bytes)

  it('es un ZIP con las partes OOXML', () => {
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04])
    for (const parte of ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/styles.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml'])
      expect(texto).toContain(parte)
    // Fin del directorio central con 7 entradas.
    const fin = bytes.length - 22
    const v = new DataView(bytes.buffer, bytes.byteOffset)
    expect(v.getUint32(fin, true)).toBe(0x06054b50)
    expect(v.getUint16(fin + 10, true)).toBe(7)
  })

  it('escapa XML y nombra las hojas', () => {
    expect(texto).toContain('<sheet name="Movimientos"')
    expect(texto).toContain('<sheet name="Contexto"')
    expect(texto).toContain('Dice &quot;hola&quot;\ny sigue')
    expect(texto).toContain('<t xml:space="preserve">1.234.567</t>')
  })

  it('números como número', () => {
    const t = new TextDecoder().decode(aXLSX([{ nombre: 'n', tabla: { encabezados: ['x'], filas: [[42]] } }]))
    expect(t).toContain('<c r="A2"><v>42</v></c>')
  })

  it('es determinista', () => {
    const otra = aXLSX([{ nombre: 'Movimientos', tabla: aTabla(cols, filas) }, hojaContexto([['Corte', '30-11-2026']])])
    expect(otra).toEqual(bytes)
  })
})

describe('apoyo', () => {
  it('crc32 conocido', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })
  it('nombre de archivo', () => {
    expect(nombreArchivo('Histórico de movimientos')).toBe('varenne-historico-de-movimientos')
    expect(nombreArchivo('varenne · precios')).toBe('varenne-precios')
  })
})
