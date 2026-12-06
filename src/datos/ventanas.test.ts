import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DATOS } from '@/varenne/lectura'
import { FECHA_ENTREGA, ventanaDe } from './ventanas'

const PANTALLAS = [
  'src/pantallas/bpo/Ajustes.tsx',
  'src/pantallas/cliente/Ajustes.tsx',
  'src/pantallas/bpo/Riesgos.datos.ts',
  'src/pantallas/bpo/Riesgos.logica.ts',
  'src/pantallas/bpo/Gerencial.logica.ts',
  'src/pantallas/bpo/Flujo.logica.ts',
]
const leer = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')

describe('ventanas de entrega: una sola fuente', () => {
  it('cada custodio de Quillay tiene su ventana', () => {
    for (const c of DATOS.custodios) expect(ventanaDe(c.id), c.id).toBeDefined()
  })

  it('Ajustes (equipo y cliente), Riesgos, Gerencial y Flujo leen @/datos/ventanas y no escriben horas de ventana a mano', () => {
    for (const p of PANTALLAS) {
      const s = leer(p)
      // Las pantallas BPO multi-cliente leen las ventanas de cada firma desde @/datos/bpo-contexto (ventanas.json de la firma).
      expect(s.includes("from '@/datos/ventanas'") || s.includes("from '@/datos/bpo-contexto'"), p).toBe(true)
      // Las versiones anteriores: «07:00 a 07:30 · corte 08:30», «límite 07:45», «corte 09:30»…
      expect(s, p).not.toMatch(/\d{2}:\d{2} a \d{2}:\d{2} · corte|límite \d{2}:\d{2}|corte \d{2}:\d{2}|"lim":|"cor":/)
    }
    expect(leer('src/datos/extra/riesgos.json')).not.toMatch(/"lim"|"cor"|07:45/)
  })

  it('la ventana es coherente con lo que Quillay marca como a tiempo o con retraso', () => {
    for (const e of DATOS.entregas) {
      const v = ventanaDe(e.custodioId)!
      if (e.recepcion === 'a_tiempo') {
        expect(e.recibidoEn?.slice(0, 10), e.id).toBe(FECHA_ENTREGA)
        expect(e.recibidoEn!.slice(11, 16) <= v.hasta, e.id).toBe(true)
        expect(e.recibidoEn!.slice(11, 16) >= v.desde, e.id).toBe(true)
      }
      if (e.recepcion === 'tarde') expect(e.recibidoEn! > `${FECHA_ENTREGA}T${v.hasta}`, e.id).toBe(true)
    }
  })
})
