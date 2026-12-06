import { describe, expect, it } from 'vitest'
import datos from '@/datos/extra/propuestas.json'
import quillay from '@/datos/quillay.json'
import { accionesDe, estadoDe, montoPorClase, propuestasConSesion, resumenPropuestas } from './Propuestas.sesion'
import { clasesDe, tituloLista } from './Propuestas.datos'

const base = datos.propuestas

describe('Propuestas · lista con la sesión', () => {
  it('sin cambios reproduce el resumen del JSON y su título', () => {
    const ps = propuestasConSesion(base, {}, {}, {})
    const r = resumenPropuestas(ps)
    expect(r.enCurso).toBe(Number(datos.resumen.enCurso))
    expect(r.monto).toBe(datos.resumen.monto)
    expect(r.enviadas).toHaveLength(Number(datos.resumen.esperandoRespuesta))
    expect(tituloLista(r)).toBe(`Cuatro propuestas en curso por 5.300,0 MM CLP; una espera respuesta hace ${datos.resumen.esperaDias} días.`)
  })

  it('crear, editar, enviar y rechazar cambian estado, pastilla y resumen', () => {
    const nuevas = { 'pr-n-1': { nombre: 'Familia Orrego', nota: 'prospecto', perfilId: 'PER-CON', monto: '300000000', banqueroId: 'P-10', personaId: 'P-10', en: 1 } }
    const ediciones = { larrain: { perfilId: 'PER-AGR', monto: '600000000', nota: 'rebalanceo', personaId: 'P-10', en: 2 } }
    const estados = {
      ovalle: { estado: 'Enviada' as const, personaId: 'P-10', en: 3 },
      zuniga: { estado: 'Rechazada' as const, motivo: 'Prefieren esperar a marzo', personaId: 'P-10', en: 4 },
    }
    const ps = propuestasConSesion(base, nuevas, ediciones, estados)
    expect(ps).toHaveLength(5)
    expect(ps.find((p) => p.id === 'pr-n-1')).toMatchObject({ estado: 'Borrador', nueva: true })
    expect(ps.find((p) => p.id === 'larrain')).toMatchObject({ perfilId: 'PER-AGR', monto: '600000000', editada: true })
    expect(ps.find((p) => p.id === 'ovalle')).toMatchObject({ estado: 'Enviada', rotulo: 'Enviada', en: 3 })
    expect(ps.find((p) => p.id === 'zuniga')).toMatchObject({ estado: 'Rechazada', motivo: 'Prefieren esperar a marzo' })
    const r = resumenPropuestas(ps)
    expect(r.enCurso).toBe(4)
    // 1.900 + 600 + 2.100 + 300 (Zúñiga rechazada sale)
    expect(r.monto).toBe('4900000000')
    expect(tituloLista(r)).toBe('Cuatro propuestas en curso por 4.900,0 MM CLP; una espera respuesta desde hoy.')
  })

  it('estados y acciones', () => {
    expect(estadoDe('Enviada hace 6 días')).toBe('Enviada')
    expect(estadoDe('Borrador')).toBe('Borrador')
    expect(accionesDe('Borrador')).toEqual(['editar', 'enviar'])
    expect(accionesDe('Enviada')).toEqual(['aceptada', 'rechazada', 'borrador'])
  })
})

describe('Propuestas · detalle por clase', () => {
  it('perfil × monto reproduce los montos del JSON para la propuesta de los datos', () => {
    const perfil = quillay.perfiles.find((p) => p.id === datos.detalle.perfilId)!
    for (const c of datos.detalle.clases) {
      expect(montoPorClase(datos.detalle.monto, perfil.objetivo[c.clase as keyof typeof perfil.objetivo])).toBe(c.monto)
    }
  })
  it('una propuesta editada usa el perfil nuevo y no muestra «hoy» si no lo trae', () => {
    const [p] = propuestasConSesion(base, {}, { ovalle: { perfilId: 'PER-CON', monto: '1000000000', nota: '', personaId: 'P-10', en: 1 } }, {})
    const cs = clasesDe(p!)
    expect(cs.find((c) => c.clase === 'Renta fija')).toMatchObject({ propuesta: '60 %', monto: '600,0' })
    const z = propuestasConSesion(base, {}, {}, {}).find((x) => x.id === 'zuniga')!
    expect(clasesDe(z).every((c) => c.hoy === null)).toBe(true)
  })
})
