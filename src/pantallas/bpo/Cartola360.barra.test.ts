import { describe, expect, it } from 'vitest'
import { FIRMAS, datosDe } from '@/datos/firmas'
import { TODAS } from '@/datos/cliente-bpo'
import { barraCartola360 } from './Cartola360.barra.datos'

describe('barra de /bpo/cartola360 según el cliente elegido', () => {
  it('con un cliente muestra solo sus familias, su nombre y sus casos por aprobar', () => {
    for (const f of FIRMAS) {
      const b = barraCartola360(f.id)
      const d = datosDe(f.id)
      expect(b.cliente).toBe(f.nombre)
      expect(b.clientes.map((x) => x.titulo)).toEqual(d.familias.map((x) => x.nombre))
      for (const g of [b.cartolas, b.clientes, b.archivos, b.porAprobar])
        expect(g.every((x) => x.firmaId === f.id)).toBe(true)
      const esperan = d.cola.filter(
        (i) => i.estado !== 'resuelto' && i.estado !== 'borrador' && i.espera === 'aprobacion',
      )
      expect(b.porAprobar.length).toBe(esperan.length)
      // un solo cliente: los subtítulos no repiten la firma
      expect(b.clientes.every((x) => !x.sub.startsWith(f.nombre))).toBe(true)
    }
  })

  it('con «Todos los clientes» mezcla las 4 firmas con clave global única y rótulo de firma', () => {
    const b = barraCartola360(TODAS)
    expect(b.cliente).toBe('Todos los clientes')
    expect(b.clientes.length).toBe(FIRMAS.reduce((a, f) => a + datosDe(f.id).familias.length, 0))
    for (const g of [b.cartolas, b.clientes, b.archivos, b.porAprobar])
      expect(new Set(g.map((x) => x.clave)).size).toBe(g.length)
    expect(new Set(b.clientes.map((x) => x.firmaId)).size).toBe(FIRMAS.length)
    for (const x of b.clientes)
      expect(x.sub.startsWith(FIRMAS.find((f) => f.id === x.firmaId)?.nombre ?? '?')).toBe(true)
  })

  it('los resultados de familia abren la cartola 360 de esa familia', () => {
    const b = barraCartola360(FIRMAS[1]?.id ?? '')
    expect(b.clientes[0]?.ruta).toBe('/bpo/cartola360?alcance=familia%3AF01')
  })
})
