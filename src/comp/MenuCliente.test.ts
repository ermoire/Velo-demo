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
    // «Estructura» abre el cajón de Posiciones (?panel=estructura): la ruta es la de Posiciones.
    for (const e of ENTRADAS_MENU) expect(rutas.has(e.href.split('?')[0] ?? ''), e.href).toBe(true)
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
      'Estructura',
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
    for (const e of ENTRADAS_MENU.filter((x) => !x.seccion && !x.href.includes('?')))
      expect(entradaActiva(e.href)?.id).toBe(e.id)
    expect(entradaActiva('/cliente/cliestado')?.id).toBe('clisolic')
    expect(entradaActiva('/cliente/ajustes')).toBeUndefined()
    for (const r of rutas)
      if (r !== '/cliente/login') expect(migasDe(r).length, r).toBeGreaterThan(0)
  })
})

// Migas tal como las traen los HTML originales (pantallas/cliente/*.dc.html), una por pantalla con barra.
const MIGAS_HTML: Record<string, string> = {
  '/cliente/insights': 'Gerencial › Insights',
  '/cliente/home': 'Gerencial › Ask varenne',
  '/cliente/crm': 'Gerencial › CRM',
  '/cliente/propuestas': 'Gerencial › Propuestas',
  '/cliente/preguntas': 'Gerencial › Mensajes',
  '/cliente/cartola': 'Operación › Cartolas › Cartola 360',
  '/cliente/posiciones': 'Operación › Cartolas › Posiciones',
  '/cliente/carteras': 'Operación › Cartolas › Carteras',
  '/cliente/precios': 'Operación › Datos › Precios',
  '/cliente/activos': 'Operación › Datos › Activos',
  '/cliente/movimientos': 'Operación › Datos › Movimientos',
  '/cliente/operacion': 'Operación › Cierre › Operación en vivo',
  '/cliente/cierresla': 'Operación › Cierre › Calidad y SLA',
  '/cliente/main': 'Operación › Cierre › Cierre de hoy',
  '/cliente/clivalidar': 'Operación › Cierre › Tickets',
  '/cliente/cubo': 'Gerencial › Cubo',
  '/cliente/cuboops': 'Operación › Cubo',
  '/cliente/clisolic': 'Operación › Soporte › Mis solicitudes',
  '/cliente/cliestado': 'Operación › Soporte › Estado del servicio',
  '/cliente/ajustes': 'Ajustes',
  '/cliente/head': 'Head › Inicio',
}

describe('migas del cliente', () => {
  it('las 21 pantallas muestran grupo y sección del menú antes de la pantalla, como los HTML', () => {
    expect(Object.keys(MIGAS_HTML)).toHaveLength(21)
    for (const [ruta, migas] of Object.entries(MIGAS_HTML))
      expect(migasDe(ruta).join(' › '), ruta).toBe(migas)
    for (const r of rutas) if (r !== '/cliente/login') expect(MIGAS_HTML, r).toHaveProperty([r])
  })

  it('toda fila de primer nivel del menú tiene grupo; las hijas lo heredan de su sección', () => {
    for (const e of ENTRADAS_MENU) expect(!!e.grupo, e.id).toBe(!e.hija)
  })
})
