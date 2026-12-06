import { describe, expect, it } from 'vitest'
import {
  AHORA,
  ARCHIVOS,
  CATALOGO,
  FIN,
  INICIO,
  SESION_VACIA,
  agrupar,
  archivosDe,
  claveReintento,
  duracion,
  filtrar,
  hhmmss,
  logJornada,
  ordenar,
  resumen,
  titular,
  valorFila,
  vistaArchivo,
  vistas,
  type SesionFlujo,
} from './Flujo.datos'

const TODAS = ['ORG-EJ-01', 'ORG-EJ-02', 'ORG-EJ-03', 'ORG-EJ-04']
const porId = (id: string) => ARCHIVOS.find((a) => a.id === id)!

describe('jornada de ingesta: datos', () => {
  it('un archivo por entrega de cada firma más 5 fuentes de precio comunes', () => {
    expect(ARCHIVOS.filter((a) => a.firmaId === null)).toHaveLength(5)
    expect(archivosDe(TODAS)).toHaveLength(ARCHIVOS.length)
    expect(
      archivosDe(['ORG-EJ-03'])
        .filter((a) => a.firmaId !== null)
        .every((a) => a.firmaId === 'ORG-EJ-03'),
    ).toBe(true)
    expect(new Set(ARCHIVOS.map((a) => a.id)).size).toBe(ARCHIVOS.length)
  })
  it('todo control del archivo está en el catálogo y la cola de control respeta la llegada', () => {
    for (const a of ARCHIVOS) {
      for (const c of a.controles) expect(CATALOGO[c[0]], c[0]).toBeDefined()
      if (a.llega !== null) expect(a.inicio!).toBeGreaterThanOrEqual(a.llega)
    }
  })
  it('las fallas con filas traen linaje completo', () => {
    for (const a of ARCHIVOS)
      for (const f of Object.values(a.fallas))
        for (const r of f.filas) {
          expect(r.artefacto).toBe(a.archivo)
          expect(r.corrida).toMatch(/^RUN-/)
          expect(r.crudo.length).toBeGreaterThan(0)
        }
  })
})

describe('estado de un archivo en el instante t', () => {
  const a = ARCHIVOS.find(
    (x) => x.llega !== null && !x.bloqueado && x.controles.every((c) => c[1] !== 'falla'),
  )!
  const fin = a.inicio! + a.controles.reduce((s, c) => s + c[2], 0)

  it('antes de llegar está en cola con su ventana; entre llegada e inicio, en fila', () => {
    const v = vistaArchivo(a, a.llega! - 1)
    expect(v.estado).toBe('esperado')
    expect(v.texto).toMatch(/^En cola · ventana hasta \d{2}:\d{2}$/)
    if (a.inicio! > a.llega!) expect(vistaArchivo(a, a.llega!).estado).toBe('fila')
  })
  it('mientras corre cuenta controles hechos «En control · n/N»', () => {
    const t = a.inicio! + a.controles[0][2]
    const v = vistaArchivo(a, t)
    expect(v.estado).toBe('control')
    expect(v.texto).toBe(`En control · 1/${v.total}`)
    expect(v.controles[1].estado).toBe('corriendo')
  })
  it('al terminar sin fallas queda aprobado con su duración', () => {
    const v = vistaArchivo(a, fin)
    expect(v.estado).toBe('aprobado')
    expect(v.texto).toBe(`✓ ${duracion(fin - a.inicio!)}`)
  })
  it('una falla que no bloquea deja «Alerta»; QC-08 o formato bloquean y no ejecutan lo que sigue', () => {
    const al = ARCHIVOS.find(
      (x) => !x.bloqueado && x.controles.some((c) => c[0] === 'QC-03' && c[1] === 'falla'),
    )!
    expect(vistaArchivo(al, FIN).texto).toBe('Alerta: caja no cuadra con el libro')
    const bl = ARCHIVOS.find((x) => x.bloqueado && x.controles.some((c) => c[0] === 'QC-08'))!
    const v = vistaArchivo(bl, FIN)
    expect(v.estado).toBe('bloqueado')
    expect(v.texto).toBe('Bloqueado: totales no cuadran')
    expect(v.controles.filter((c) => c.estado === 'omitido').length).toBe(
      v.total - bl.controles.length,
    )
  })
  it('sin archivo pasada la hora límite está atrasado; pasado el corte, sin archivo al corte', () => {
    const at = ARCHIVOS.find((x) => x.llega === null && x.firmaId !== null)!
    const v = vistaArchivo(at, 9 * 3600 + 25 * 60)
    expect(v.estado).toBe('atrasado')
    expect(v.texto).toBe('Atrasado 25 min')
    expect(vistaArchivo(at, FIN).texto).toBe('Sin archivo al corte de las 10:00')
  })
})

describe('sesión', () => {
  const al = ARCHIVOS.find((x) => !x.bloqueado && x.controles.some((c) => c[1] === 'falla'))!
  it('aprobar con justificación lleva la alerta a aprobado; reintentar vuelve a correr el control', () => {
    const s: SesionFlujo = {
      ...SESION_VACIA,
      aprobados: {
        [al.id]: { texto: 'Diferencia explicada por el custodio', personaId: 'P-01', en: 1 },
      },
    }
    expect(vistaArchivo(al, FIN, s).estado).toBe('aprobado')
    expect(vistaArchivo(al, FIN, s).texto).toBe('✓ Aprobado con justificación')
    const cod = al.controles.find((c) => c[1] === 'falla')!
    const fin = al.inicio! + al.controles.reduce((x, c) => x + c[2], 0)
    const r: SesionFlujo = {
      ...SESION_VACIA,
      reintentos: { [claveReintento(al.id, cod[0])]: { t: fin + 10, personaId: 'P-01', en: 1 } },
    }
    const v = vistaArchivo(al, fin + 11, r)
    expect(v.controles.find((c) => c.codigo === cod[0])!.estado).toBe('corriendo')
    expect(v.estado).toBe('control')
    expect(vistaArchivo(al, fin + 10 + cod[2], r).estado).toBe('alerta')
  })
})

describe('bosque, grupos y log', () => {
  const vs = vistas(archivosDe(TODAS), AHORA)
  const r = resumen(vs)
  it('los estados suman el total y el titular los nombra', () => {
    expect(Object.values(r.porEstado).reduce((s, n) => s + n, 0)).toBe(r.total)
    expect(r.procesados).toBe(r.aprobados + r.alertas + r.bloqueados)
    expect(titular(r)).toMatch(new RegExp(`^${r.procesados} de ${r.total} archivos procesados`))
    expect(r.atrasados).toBeGreaterThan(0)
  })
  it('al inicio todo está en cola; al cierre nada está en control', () => {
    expect(resumen(vistas(ARCHIVOS, INICIO)).porEstado.esperado).toBe(ARCHIVOS.length)
    const c = resumen(vistas(ARCHIVOS, FIN))
    expect(c.enControl + c.enFila + c.porEstado.esperado).toBe(0)
  })
  it('agrupa por cliente (fuentes de precio al final), custodio o tipo, sin perder archivos', () => {
    for (const por of ['cliente', 'origen', 'tipo'] as const) {
      const g = agrupar(vs, por)
      expect(g.reduce((s, x) => s + x.vistas.length, 0)).toBe(vs.length)
    }
    const cl = agrupar(vs, 'cliente')
    expect(cl.map((g) => g.id)).toEqual([...TODAS, 'precios'])
    expect(cl[0].nombre).toBe('Quillay Patrimonial')
  })
  it('la prioridad pone bloqueados y atrasados arriba y los aprobados al final', () => {
    const o = ordenar(vs)
    expect(o[0].estado).toBe('bloqueado')
    expect(o[o.length - 1].estado).toBe('aprobado')
    expect(
      filtrar(vs, 'revisar').every((v) => ['bloqueado', 'atrasado', 'alerta'].includes(v.estado)),
    ).toBe(true)
  })
  it('el log solo trae lo ocurrido hasta t, en orden', () => {
    const log = logJornada(vs, AHORA)
    expect(log.length).toBeGreaterThan(0)
    expect(log.every((e) => e.t <= AHORA)).toBe(true)
    expect(log.every((e, i) => i === 0 || log[i - 1].t <= e.t)).toBe(true)
  })
  it('formatos', () => {
    expect(hhmmss(9 * 3600 + 5 * 60 + 7)).toBe('09:05:07')
    expect(duracion(134)).toBe('2 min 14 s')
    expect(duracion(48)).toBe('48 s')
    expect(valorFila('-1840.55', 'USD')).toMatch(/1\.840,55 USD$/)
    expect(valorFila('Equivalencia vigente', null)).toBe('Equivalencia vigente')
  })
})
