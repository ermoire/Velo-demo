import { beforeEach, describe, expect, it } from 'vitest'
import {
  cambiosDe,
  claveAjuste,
  correoDe,
  errorCambioRol,
  errorInvitacion,
  errorLogo,
  errorPropuesta,
  normalizarTema,
  pdfSimple,
  TEMA_INICIAL,
  TEMAS,
  textoGuardado,
  textoTema,
} from './ajustes.logica'
import { guardarAjuste, mapasAjustes, solicitar } from './ajustes.estado'
import {
  deshacerHecho,
  registroSesion,
  TICKETS,
  usarAlmacen,
  usarMostrador,
  type Almacen,
} from './sesion'

function almacenFalso(): Almacen {
  const d = new Map<string, string>()
  return {
    getItem: (k) => d.get(k) ?? null,
    setItem: (k, v) => void d.set(k, v),
    removeItem: (k) => void d.delete(k),
  }
}

describe('ajustes: borrador de una política', () => {
  it('lista solo lo que difiere del origen, por sección', () => {
    const v = {
      [claveAjuste('opa', 'Meta')]: { valor: '98 %', inicial: '95 %', rotulo: 'Meta' },
      [claveAjuste('opa', 'Parcial')]: { valor: false, inicial: true, rotulo: 'Parcial' },
      [claveAjuste('prc', 'Antigüedad')]: {
        valor: '3 días',
        inicial: '2 días',
        rotulo: 'Antigüedad',
      },
    }
    expect(cambiosDe(v, 'opa')).toEqual([
      { clave: 'opa|Meta', rotulo: 'Meta', de: '95 %', a: '98 %' },
      { clave: 'opa|Parcial', rotulo: 'Parcial', de: 'activado', a: 'desactivado' },
    ])
    expect(cambiosDe(v, 'rec')).toEqual([])
  })

  it('una propuesta pide al menos un cambio y un motivo de 10 caracteres', () => {
    const c = [{ clave: 'opa|Meta', rotulo: 'Meta', de: '95 %', a: '98 %' }]
    expect(errorPropuesta([], 'Motivo suficiente')).toMatch(/al menos un valor/)
    expect(errorPropuesta(c, 'corto')).toMatch(/motivo/)
    expect(errorPropuesta(c, 'Subimos la meta acordada')).toBeNull()
  })

  it('el aviso dice si se guardó o quedó en la propuesta', () => {
    expect(textoGuardado('reg', 'Idioma', 'English (US)')).toBe('Idioma: English (US) · guardado')
    expect(textoGuardado('opa', 'Meta', '98 %')).toBe('Meta: 98 % · queda en la propuesta')
  })
})

describe('ajustes: personas', () => {
  const personas = [
    { id: 'A', rol: 'Administrador' as const },
    { id: 'B', rol: 'Banquero' as const },
  ]
  it('no deja a la organización sin administrador', () => {
    expect(errorCambioRol(personas, 'A', 'Banquero')).toMatch(/sin administrador/)
    expect(
      errorCambioRol([...personas, { id: 'C', rol: 'Administrador' }], 'A', 'Banquero'),
    ).toBeNull()
    expect(errorCambioRol(personas, 'B', 'Banquero')).toMatch(/distinto/)
    expect(errorCambioRol(personas, 'B', 'Revisor')).toBeNull()
  })

  it('valida la invitación: nombre, correo y que no se repita', () => {
    const ok = { nombre: 'Rocío Lagos', correo: 'rocio.lagos@firma.cl', rol: 'Banquero' as const }
    expect(errorInvitacion(ok, [])).toBeNull()
    expect(errorInvitacion({ ...ok, nombre: 'R' }, [])).toMatch(/nombre/)
    expect(errorInvitacion({ ...ok, correo: 'rocio@' }, [])).toMatch(/correo válido/)
    expect(errorInvitacion(ok, ['ROCIO.LAGOS@firma.cl'])).toMatch(/Ya hay/)
  })

  it('arma el correo sin tildes', () => {
    expect(correoDe('Carla Ibáñez', 'quillay.example')).toBe('carla.ibanez@quillay.example')
  })

  it('el logo es SVG o PNG de hasta 1 MB', () => {
    expect(errorLogo('logo.svg', 'image/svg+xml', 2000)).toBeNull()
    expect(errorLogo('logo.jpg', 'image/jpeg', 2000)).toMatch(/SVG o PNG/)
    expect(errorLogo('logo.png', 'image/png', 2 * 1024 * 1024)).toMatch(/1 MB/)
  })
})

describe('ajustes: temas', () => {
  it('son los seis de gn.js y normaliza lo guardado', () => {
    expect(Object.keys(TEMAS)).toEqual(['menta', 'lavanda', 'rosa', 'miel', 'arena', 'grafito'])
    expect(normalizarTema({ c: 'otro' })).toEqual(TEMA_INICIAL)
    expect(normalizarTema({ c: 'rosa', leftOn: true, l: 'miel' })).toEqual({
      c: 'rosa',
      leftOn: true,
      l: 'miel',
    })
  })
  it('describe el cambio', () => {
    expect(textoTema(TEMA_INICIAL, { ...TEMA_INICIAL, c: 'rosa' })).toMatch(/Color Rosa/)
    expect(textoTema(TEMA_INICIAL, { ...TEMA_INICIAL, leftOn: true })).toMatch(
      /Velo izquierdo Lavanda activado/,
    )
    expect(textoTema({ c: 'miel', leftOn: false, l: 'lavanda' }, TEMA_INICIAL)).toMatch(
      /restablecida/,
    )
  })
})

describe('ajustes: PDF', () => {
  it('es un PDF válido con xref coherente', () => {
    const b = pdfSimple('Acuerdo de operación · Versión 3', [
      'Hora de compromiso: 09:30',
      'x'.repeat(200),
    ])
    const t = new TextDecoder('latin1').decode(b)
    expect(t.startsWith('%PDF-1.4')).toBe(true)
    expect(t.trimEnd().endsWith('%%EOF')).toBe(true)
    const xref = Number(/startxref\n(\d+)/.exec(t)![1])
    expect(t.slice(xref, xref + 4)).toBe('xref')
    const off = Number(/0000000000 65535 f \n(\d{10})/.exec(t)![1])
    expect(t.slice(off, off + 7)).toBe('1 0 obj')
    expect(t).toContain('(Acuerdo de operación · Versión 3)')
  })
})

describe('ajustes en la sesión', () => {
  beforeEach(() => {
    usarAlmacen(almacenFalso())
    usarMostrador(() => undefined)
  })

  it('guardar y volver al origen borra la entrada; Deshacer restaura', () => {
    const m = mapasAjustes('prueba.ajustes')
    guardarAjuste(m, 'reg', 'Idioma', 'Español (Chile)', 'English (US)')
    expect(m.valores.get('reg|Idioma')?.valor).toBe('English (US)')
    guardarAjuste(m, 'reg', 'Idioma', 'Español (Chile)', 'Español (Chile)')
    expect(m.valores.get('reg|Idioma')).toBeUndefined()
    deshacerHecho(registroSesion()[0]!.id)
    expect(m.valores.get('reg|Idioma')?.valor).toBe('English (US)')
  })

  it('una solicitud abre un ticket y Deshacer quita ambos', () => {
    const m = mapasAjustes('prueba2.ajustes')
    solicitar(
      m,
      'cliente',
      'custodio',
      'Agregar custodio · Lago Valores',
      'Canal: SFTP.',
      'Custodio solicitado',
    )
    const [id, s] = Object.entries(m.solicitudes.todos())[0]!
    expect(TICKETS.get(s.ticket)?.titulo).toBe('Agregar custodio · Lago Valores')
    deshacerHecho(registroSesion()[0]!.id)
    expect(m.solicitudes.get(id)).toBeUndefined()
    expect(TICKETS.get(s.ticket)).toBeUndefined()
  })
})
