// Regla de firma del almacén de sesión (docs/ACCIONES.md § «Sesión por firma»): lo hecho con una firma activa no
// aparece al cambiar a otra; las claves globales del BPO (claveGlobal) y del mercado se ven con cualquier firma.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CUBOS_GUARDADOS,
  DECISIONES_AJUSTE,
  DECISIONES_QA,
  GESTION_MOVIMIENTOS,
  RESPUESTAS_PREGUNTAS,
  TICKETS,
  type Almacen,
  claveAlmacen,
  definirMapa,
  deshacerHecho,
  esGlobal,
  leerSesion,
  registroSesion,
  ultimoHecho,
  usarAlmacen,
  usarMostrador,
} from './sesion'
import { elegirFirma } from '@/datos/firma-seleccion'
import { claveGlobal } from '@/datos/firmas'

const QUILLAY = 'ORG-EJ-01'
const ARRAYAN = 'ORG-EJ-02'

let datos: Map<string, string>

function cambiarA(firma: string): void {
  elegirFirma(firma, { recargar: false })
  // Cambiar de firma recarga la página: el módulo vuelve a leer sessionStorage desde cero.
  usarAlmacen(almacen)
}

let almacen: Almacen

beforeEach(() => {
  const local = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => local.get(k) ?? null,
    setItem: (k: string, v: string) => void local.set(k, v),
    removeItem: (k: string) => void local.delete(k),
  })
  datos = new Map()
  almacen = {
    getItem: (k) => datos.get(k) ?? null,
    setItem: (k, v) => void datos.set(k, v),
    removeItem: (k) => void datos.delete(k),
  }
  usarAlmacen(almacen)
  usarMostrador(() => {})
  cambiarA(QUILLAY)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sesión por firma activa', () => {
  it('una respuesta dada en Quillay no aparece en Arrayán y sigue al volver a Quillay', () => {
    RESPUESTAS_PREGUNTAS.hacer(
      'Q-1042',
      { texto: 'Sí, confirmo', personaId: 'P-10', en: 1 },
      'Respuesta enviada',
    )
    expect(RESPUESTAS_PREGUNTAS.get('Q-1042')?.texto).toBe('Sí, confirmo')
    expect(datos.has(`varenne:preguntas.respuestas@${QUILLAY}`)).toBe(true)

    cambiarA(ARRAYAN)
    expect(RESPUESTAS_PREGUNTAS.get('Q-1042')).toBeUndefined()
    expect(ultimoHecho(RESPUESTAS_PREGUNTAS.clave, 'Q-1042')).toBeUndefined()
    expect(registroSesion()).toHaveLength(0)

    cambiarA(QUILLAY)
    expect(RESPUESTAS_PREGUNTAS.get('Q-1042')?.texto).toBe('Sí, confirmo')
    expect(ultimoHecho(RESPUESTAS_PREGUNTAS.clave, 'Q-1042')?.texto).toBe('Respuesta enviada')
  })

  it('los mismos ids en dos firmas son entradas distintas (CTA-001, MOV-…, tickets, cubos)', () => {
    GESTION_MOVIMIENTOS.poner('MOV-0001', { estado: 'done', personaId: 'P-10', en: 1 })
    TICKETS.poner('T-0419', {
      numero: 'T-0419',
      titulo: 'Quillay',
      origen: '/cliente/clisolic',
      referencias: [],
      lado: 'cliente',
      en: 1,
    })
    cambiarA(ARRAYAN)
    expect(GESTION_MOVIMIENTOS.get('MOV-0001')).toBeUndefined()
    expect(TICKETS.get('T-0419')).toBeUndefined()
    expect(CUBOS_GUARDADOS.todos()).toEqual({})
    TICKETS.poner('T-0419', {
      numero: 'T-0419',
      titulo: 'Arrayán',
      origen: '/cliente/clisolic',
      referencias: [],
      lado: 'cliente',
      en: 2,
    })
    cambiarA(QUILLAY)
    expect(TICKETS.get('T-0419')?.titulo).toBe('Quillay')
    expect(GESTION_MOVIMIENTOS.get('MOV-0001')?.estado).toBe('done')
  })

  it('los mapas de pantalla (definirMapa sin opciones) también se separan por firma', () => {
    const m = definirMapa<number>('cliente.prueba.firma')
    m.poner('F01', 1)
    cambiarA(ARRAYAN)
    expect(m.get('F01')).toBeUndefined()
  })

  it('deshacer en Arrayán no toca lo de Quillay', () => {
    RESPUESTAS_PREGUNTAS.poner('Q-1', { texto: 'Quillay', personaId: 'P-10', en: 1 })
    cambiarA(ARRAYAN)
    const h = RESPUESTAS_PREGUNTAS.hacer(
      'Q-1',
      { texto: 'Arrayán', personaId: 'P-10', en: 2 },
      'Respuesta enviada',
    )
    expect(deshacerHecho(h.id)).toBe(true)
    expect(RESPUESTAS_PREGUNTAS.get('Q-1')).toBeUndefined()
    cambiarA(QUILLAY)
    expect(RESPUESTAS_PREGUNTAS.get('Q-1')?.texto).toBe('Quillay')
  })
})

describe('claves globales del BPO y del mercado', () => {
  it('«bpo.…» y los mapas marcados son globales; el resto lleva la firma', () => {
    expect(esGlobal('bpo.cliente')).toBe(true)
    expect(esGlobal(DECISIONES_QA.clave)).toBe(true)
    expect(esGlobal(DECISIONES_AJUSTE.clave)).toBe(true)
    expect(esGlobal(RESPUESTAS_PREGUNTAS.clave)).toBe(false)
    expect(claveAlmacen('bpo.cliente')).toBe('bpo.cliente')
    expect(claveAlmacen('tickets')).toBe(`tickets@${QUILLAY}`)
  })

  it('una decisión del BPO por claveGlobal se ve con cualquier firma activa, y su historial también', () => {
    const g = claveGlobal(ARRAYAN, 'p-INS-003')
    DECISIONES_QA.hacer(
      g,
      { estado: 'jus', motivo: 'Precio validado', personaId: 'P-01', en: 1 },
      'Excepción aceptada',
    )
    cambiarA(ARRAYAN)
    expect(DECISIONES_QA.get(g)).toBeDefined()
    expect(DECISIONES_QA.get(claveGlobal(QUILLAY, 'p-INS-003'))).toBeUndefined()
    expect(ultimoHecho(DECISIONES_QA.clave, g)?.texto).toBe('Excepción aceptada')
    expect(leerSesion('bpo._registro')).toHaveLength(1)
  })
})
