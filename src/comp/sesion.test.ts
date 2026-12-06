import { beforeEach, describe, expect, it } from 'vitest'
import {
  RESPUESTAS_PREGUNTAS,
  TICKETS,
  type Almacen,
  cambiarSesion,
  definirMapa,
  deshacerHecho,
  escribirSesion,
  haceCuanto,
  hacer,
  leerSesion,
  registroSesion,
  siguienteTicket,
  suscribirSesion,
  ultimoHecho,
  usarAlmacen,
  usarMostrador,
} from './sesion'

function almacenFalso(): Almacen & { datos: Map<string, string> } {
  const datos = new Map<string, string>()
  return {
    datos,
    getItem: (k) => datos.get(k) ?? null,
    setItem: (k, v) => void datos.set(k, v),
    removeItem: (k) => void datos.delete(k),
  }
}

let avisos: { texto: string; detalle?: string; deshacer?: () => void }[]
let almacen: ReturnType<typeof almacenFalso>

beforeEach(() => {
  almacen = almacenFalso()
  usarAlmacen(almacen)
  avisos = []
  usarMostrador((texto, o) => void avisos.push({ texto, ...o }))
})

describe('almacén de sesión', () => {
  it('guarda en el almacén con prefijo y firma activa, y devuelve la misma identidad entre lecturas', () => {
    escribirSesion('x', { a: 1 })
    expect(almacen.datos.get('varenne:x@ORG-EJ-01')).toBe('{"a":1}')
    expect(leerSesion('x')).toBe(leerSesion('x'))
    escribirSesion('x', undefined)
    expect(leerSesion('x')).toBeUndefined()
    expect(almacen.datos.has('varenne:x@ORG-EJ-01')).toBe(false)
  })

  it('sobrevive a «navegar»: otra instancia del módulo lee lo guardado', () => {
    escribirSesion('preguntas.respuestas', { 'Q-1': { texto: 'Sí', personaId: 'P-10', en: 1 } })
    usarAlmacen(almacen) // limpia la caché: como una pantalla nueva leyendo sessionStorage
    expect(RESPUESTAS_PREGUNTAS.get('Q-1')?.texto).toBe('Sí')
  })

  it('avisa a quien escucha la clave', () => {
    let n = 0
    const fuera = suscribirSesion('k', () => n++)
    escribirSesion('k', 1)
    fuera()
    escribirSesion('k', 2)
    expect(n).toBe(1)
  })

  it('un JSON roto cuenta como sin cambios', () => {
    almacen.datos.set('varenne:roto@ORG-EJ-01', '{no')
    expect(leerSesion('roto')).toBeUndefined()
  })
})

describe('hacer y deshacer', () => {
  it('aplica, anota en el registro y muestra el aviso con Deshacer', () => {
    let v = 0
    const h = hacer({ texto: 'Precio aprobado', aplicar: () => (v = 1), deshacer: () => (v = 0), clave: 'c', entidad: 'e' })
    expect(v).toBe(1)
    expect(avisos[0]?.texto).toBe('Precio aprobado')
    expect(avisos[0]?.deshacer).toBeTypeOf('function')
    expect(ultimoHecho('c', 'e')?.id).toBe(h.id)
    avisos[0]?.deshacer?.()
    expect(v).toBe(0)
    expect(ultimoHecho('c', 'e')).toBeUndefined()
    expect(avisos[1]?.texto).toBe('Deshecho: precio aprobado')
    expect(deshacerHecho(h.id)).toBe(false) // una sola vez
  })

  it('sin deshacer no ofrece el botón', () => {
    hacer({ texto: 'Enlace copiado', aplicar: () => {} })
    expect(avisos[0]?.deshacer).toBeUndefined()
    expect(registroSesion()).toHaveLength(1)
  })

  it('cambiarSesion deshace al valor anterior (o a borrar la clave)', () => {
    cambiarSesion('guardado', false, true, 'Cubo guardado')
    expect(leerSesion('guardado')).toBe(true)
    avisos[0]?.deshacer?.()
    expect(leerSesion('guardado')).toBeUndefined()
    cambiarSesion('n', 0, (x) => x + 2, 'Suma')
    cambiarSesion('n', 0, (x) => x + 3, 'Suma')
    expect(leerSesion('n')).toBe(5)
  })
})

describe('mapas compartidos', () => {
  it('deshacer una entrada no toca las demás', () => {
    const m = definirMapa<string>('m')
    m.hacer('a', 'uno', 'A hecho')
    m.hacer('b', 'dos', 'B hecho')
    avisos[0]?.deshacer?.() // deshace «a» después de hacer «b»
    expect(m.todos()).toEqual({ b: 'dos' })
    avisos[1]?.deshacer?.()
    expect(leerSesion('m')).toBeUndefined()
  })

  it('deshacer restaura el valor previo de la entrada', () => {
    const m = definirMapa<number>('m2')
    m.poner('a', 1)
    m.hacer('a', 2, 'Cambiado')
    avisos[0]?.deshacer?.()
    expect(m.get('a')).toBe(1)
  })

  it('numera los tickets de la sesión en orden', () => {
    expect(siguienteTicket()).toBe('T-0419')
    TICKETS.poner('T-0419', { numero: 'T-0419', titulo: 't', origen: '/bpo/precios', referencias: [], lado: 'bpo', en: 1 })
    expect(siguienteTicket()).toBe('T-0420')
  })
})

describe('haceCuanto', () => {
  const t = Date.UTC(2026, 11, 6, 15, 0, 0)
  it('ahora, minutos, horas y fecha', () => {
    expect(haceCuanto(t, t + 10_000)).toBe('ahora')
    expect(haceCuanto(t, t + 2 * 60_000)).toBe('hace 2 min')
    expect(haceCuanto(t, t + 3 * 3_600_000)).toBe('hace 3 h')
    expect(haceCuanto(t, t + 2 * 86_400_000)).toMatch(/^06-12-2026 \d\d:00$/)
  })
})
