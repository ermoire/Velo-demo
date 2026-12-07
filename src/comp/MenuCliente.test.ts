import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { pantallasCliente } from '@/rutas'
import { ENTRADAS_MENU, PIE_MENU, entradaActiva, migasDe, teclasMenu } from './MenuCliente.datos'

const dir = fileURLToPath(new URL('../pantallas/cliente/', import.meta.url))
const pantallas = readdirSync(dir).filter(
  (f) => /^[A-Z]\w+\.tsx$/.test(f) && f !== 'BarraCliente.tsx',
)
const rutas = new Set(pantallasCliente.map((p) => p.ruta))

describe('menú único del cliente', () => {
  it('las 21 pantallas con barra usan MenuCliente, PaletaPantallas y MigasCliente; Login no', () => {
    const conMenu = pantallas.filter((f) => f !== 'Login.tsx')
    expect(conMenu).toHaveLength(21)
    for (const f of conMenu) {
      const s = readFileSync(dir + f, 'utf8')
      expect(s, f).toContain('<MenuCliente />')
      expect(s, f).toContain('<PaletaPantallas />')
      expect(s, f).toMatch(/<MigasCliente[ >/]/)
      // nada del menú copiado a mano
      expect(s, f).not.toContain('className="vk-r')
      expect(s, f).not.toContain('id="gmt"')
      expect(s, f).not.toContain('<div className="gh">Pantallas</div>')
      expect(s, f).not.toContain('className="crumbs')
      expect(s, f).not.toMatch(/'(Gerencial|Operación) › /)
    }
    expect(readFileSync(dir + 'Login.tsx', 'utf8')).not.toContain('MenuCliente')
  })

  it('cada entrada apunta a una ruta cliente existente', () => {
    for (const e of ENTRADAS_MENU) expect(rutas.has(e.href), e.href).toBe(true)
    for (const p of PIE_MENU)
      if (p.href.startsWith('/')) expect(rutas.has(p.href), p.href).toBe(true)
  })

  it('orden pedido: Insights, Ask varenne, gerencial, Cartolas, Datos, Cierre, Cubos y Soporte', () => {
    expect(ENTRADAS_MENU.map((e) => e.etiqueta)).toEqual([
      'Insights',
      'Ask varenne',
      'CRM',
      'Propuestas',
      'Mensajes',
      'Cartolas',
      'Cartola 360',
      'Posiciones',
      'Carteras',
      'Datos',
      'Precios',
      'Activos',
      'Movimientos',
      'Cierre',
      'Operación en vivo',
      'Calidad y SLA',
      'Cierre de hoy',
      'Tickets',
      'Cubo',
      'Cubo de operación',
      'Soporte',
    ])
    expect(new Set(ENTRADAS_MENU.map((e) => e.id)).size).toBe(ENTRADAS_MENU.length)
    expect(teclasMenu().size).toBe(9)
  })

  it('cada pantalla del menú queda activa en su ruta, y las migas siguen la sección', () => {
    for (const e of ENTRADAS_MENU.filter((x) => !x.seccion))
      expect(entradaActiva(e.href)?.id).toBe(e.id)
    expect(entradaActiva('/cliente/cliestado')?.id).toBe('clisolic')
    expect(entradaActiva('/cliente/ajustes')).toBeUndefined()
    expect(migasDe('/cliente/cartola')).toEqual(['Cartolas', 'Cartola 360'])
    expect(migasDe('/cliente/main')).toEqual(['Cierre', 'Cierre de hoy'])
    expect(migasDe('/cliente/insights')).toEqual(['Insights'])
    expect(migasDe('/cliente/cuboops')).toEqual(['Cubo de operación'])
    for (const r of rutas)
      if (r !== '/cliente/login') expect(migasDe(r).length, r).toBeGreaterThan(0)
  })
})
