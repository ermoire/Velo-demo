import { beforeEach, describe, expect, it } from 'vitest'
import {
  CUBOS_GUARDADOS,
  GESTION_MOVIMIENTOS,
  deshacerHecho,
  registroSesion,
  siguienteId,
  usarAlmacen,
  usarMostrador,
  type ConfigCubo,
  type CuboGuardado,
} from '@/comp/sesion'
import { DATOS } from '@/varenne/lectura'
import { MES_INICIAL, TODAS, TODOS, detalleMov, vistaHistorico, vistaLista, PARAMS_HIST } from '@/datos/vistas-movimientos'
import { describirConfig, errorNombre, filasVistaCubo, mismaConfig } from './Cubo.guardados'
import {
  ajustarCon,
  conteosSesion,
  errorTexto,
  justificar,
  marcarRevisado,
  preguntar,
  registrar,
} from './Movimientos.sesion'

let avisos: { texto: string; deshacer?: () => void }[]
beforeEach(() => {
  usarAlmacen()
  avisos = []
  usarMostrador((texto, o) => void avisos.push({ texto, ...o }))
})

const cfg: ConfigCubo = { cur: 'CLP', mode: 'val', rd: 'clase', cd: 'custodio', extra: ['pos', 'dur'], per: 'nov' }
const cubo = (nombre: string): CuboGuardado => ({ nombre, config: cfg, origen: '/cliente/cubo', personaId: 'P-10', en: 1 })

describe('cubos guardados', () => {
  it('compara configuraciones sin importar el orden de las métricas', () => {
    expect(mismaConfig(cfg, { ...cfg, extra: ['dur', 'pos'] })).toBe(true)
    expect(mismaConfig(cfg, { ...cfg, per: 'oct' })).toBe(false)
    expect(mismaConfig(cfg, { ...cfg, extra: ['pos'] })).toBe(false)
  })

  it('valida el nombre: vacío, largo y repetido (salvo el propio al renombrar)', () => {
    const g = { 'CB-001': cubo('Renta fija por custodio') }
    expect(errorNombre('  ', g)).toMatch(/Escribe un nombre/)
    expect(errorNombre('x'.repeat(81), g)).toMatch(/80/)
    expect(errorNombre('renta fija POR custodio ', g)).toMatch(/CB-001/)
    expect(errorNombre('Renta fija por custodio', g, 'CB-001')).toBeNull()
    expect(errorNombre('Otro', g)).toBeNull()
  })

  it('da ids correlativos y el deshacer de guardar/borrar devuelve la lista anterior', () => {
    expect(siguienteId(CUBOS_GUARDADOS, 'CB')).toBe('CB-001')
    const h = CUBOS_GUARDADOS.hacer('CB-001', cubo('A'), 'Cubo guardado: «A»')
    expect(siguienteId(CUBOS_GUARDADOS, 'CB')).toBe('CB-002')
    CUBOS_GUARDADOS.hacer('CB-001', undefined, 'Cubo borrado: «A»')
    expect(CUBOS_GUARDADOS.get('CB-001')).toBeUndefined()
    avisos.at(-1)?.deshacer?.()
    expect(CUBOS_GUARDADOS.get('CB-001')?.nombre).toBe('A')
    deshacerHecho(h.id)
    expect(CUBOS_GUARDADOS.todos()).toEqual({})
  })

  it('describe la configuración y arma la tabla visible con la fila de totales', () => {
    expect(describirConfig(cfg, () => 'Noviembre 2026')).toBe(
      'Filas: clase de activo · columnas: custodio · CLP · valores · Noviembre 2026 · + posiciones y duración',
    )
    const t = filasVistaCubo({
      rowHead: 'Renta fija › tipo',
      heads: [{ l: 'BTG' }, { l: 'Total' }],
      rows: [{ l: 'Bonos', cells: [{ txt: '1,0' }, { txt: '1,0' }], rest: [{ txt: '50 %' }] }],
      footL: 'Renta fija',
      foot: [{ txt: '2,0' }, { txt: '2,0' }],
      subline: '',
      cubeName: 'x',
    })
    expect(t.titulos).toEqual(['Renta fija › tipo', 'BTG', 'Total'])
    expect(t.filas).toEqual([
      ['Bonos', '1,0', '1,0', '50 %'],
      ['Renta fija', '2,0', '2,0'],
    ])
  })
})

describe('movimientos en la sesión', () => {
  const filtro = { mes: MES_INICIAL, familiaId: TODOS, cuentaId: TODAS }
  const base = vistaLista(filtro)
  const uncl = base.filas.find((r) => r.clave === 'uncl')
  const abierto = DATOS.movimientos.find((m) => m.estado === 'sin_clasificar')

  it('registrar mueve el contador de por clasificar y el deshacer lo devuelve', () => {
    expect(uncl).toBeDefined()
    if (!uncl) return
    const n = base.filas.filter((r) => r.clave === 'uncl').length
    registrar(uncl.id, uncl.instrumento, 'aporte')
    const v = vistaLista(filtro, ajustarCon(GESTION_MOVIMIENTOS.todos()))
    expect(v.filas.filter((r) => r.clave === 'uncl')).toHaveLength(n - 1)
    const fila = v.filas.find((r) => r.id === uncl.id)
    expect(fila?.clave).toBe('done')
    expect(fila?.tipoRotulo).toBe('Aporte')
    expect(avisos.at(-1)?.texto).toMatch(/registrado como aporte/)
    avisos.at(-1)?.deshacer?.()
    const w = vistaLista(filtro, ajustarCon(GESTION_MOVIMIENTOS.todos()))
    expect(w.filas.filter((r) => r.clave === 'uncl')).toHaveLength(n)
  })

  it('preguntar deja el movimiento «En pregunta» en la lista, el detalle y el histórico', () => {
    expect(abierto).toBeDefined()
    if (!abierto) return
    preguntar(abierto.id, 'Movimiento', 'cliente', '¿Es un aporte desde su cuenta personal?')
    const aj = ajustarCon(GESTION_MOVIMIENTOS.todos())
    expect(detalleMov(abierto.id, aj)?.clave).toBe('q')
    const h = vistaHistorico({ ...PARAMS_HIST, estado: 'pendiente_confirmar', tamano: 10_000 }, aj)
    const sinAjuste = vistaHistorico({ ...PARAMS_HIST, estado: 'pendiente_confirmar', tamano: 10_000 })
    expect(h.filas.length).toBe(sinAjuste.filas.length + 1)
  })

  it('las marcas (revisado, justificación) suman en los conteos y se combinan en la misma entidad', () => {
    const id = DATOS.movimientos[0]?.id ?? ''
    marcarRevisado(id, 'x', true)
    justificar(id, 'x', 'Aporte acordado con la familia')
    const c = conteosSesion(GESTION_MOVIMIENTOS.todos(), [id])
    expect(c).toEqual({ revisados: 1, justificados: 1, registrados: 0 })
    // Deshacer la justificación deja el revisado.
    avisos.at(-1)?.deshacer?.()
    expect(conteosSesion(GESTION_MOVIMIENTOS.todos(), [id])).toEqual({ revisados: 1, justificados: 0, registrados: 0 })
    expect(registroSesion()).toHaveLength(1)
  })

  it('valida preguntas y justificaciones', () => {
    expect(errorTexto('', 'pregunta')).toBe('Escribe la pregunta.')
    expect(errorTexto('corta', 'justificación')).toMatch(/10 caracteres/)
    expect(errorTexto('Una justificación suficiente', 'justificación')).toBeNull()
  })
})
