// Ask varenne: preguntas sugeridas por lado y respuestas armadas SOLO con los selectores que ya usan las pantallas
// (vistas*.ts y los .datos.ts de cada pantalla). No calcula importes: lee, cuenta y da formato. Cada respuesta dice dónde
// verla (ruta interna) y su corte. Sin backend: el texto libre lo resuelve el intérprete de asistente-interprete.ts.
import { fecha, fechaHora, plural } from '@/varenne/formato'
import { cuenta as cuentaDe, nombreFamilia } from '@/varenne/lectura'
import { CORTE, FIRMA } from './vistas'
import { titular, graficoPatrimonio, MONEDAS } from './vistas-head'
import { vistaCartola, SEL_INICIAL } from './vistas-cartola-cliente'
import { vistaCarteras, SEL_CARTERAS } from './vistas-carteras-cliente'
import { filas as filasClientes, preguntas, preguntasPorResponder } from './vistas-main'
import { DATOS, ETIQUETA_TIPO_ARCHIVO, cuadra, cuentasSinCuadrar, etiquetaCuenta } from './vistas-bpo'
import { ACCIONES, LIBERADAS, TOTAL_CUENTAS } from '@/pantallas/bpo/Main.datos'
import { controles } from '@/pantallas/bpo/Conciliacion.datos'
import { CONTROLES, EXCEPCIONES, NOMBRE_PESTANA, type Pestana } from '@/pantallas/bpo/QA.datos'
import { ROTULO_CORTE, normalizar, r, type Lado, type Respuesta } from './asistente-base'
import { interpretar, type Intencion } from './asistente-interprete'

export { ROTULO_CORTE, normalizar, type Lado, type Respuesta }

export interface Pregunta {
  id: string
  texto: string
  /** Palabras clave ya normalizadas (minúsculas, sin acentos). */
  claves: string[]
  responder: () => Respuesta
}

export const ladoDeRuta = (ruta: string): Lado => (ruta.startsWith('/bpo') ? 'bpo' : 'cliente')

// ───────────────────────── cliente ─────────────────────────

const carteraInicial = vistaCartola(SEL_INICIAL)
const nombreCarteraInicial = carteraInicial.titulo.split(' rindió ')[0] ?? carteraInicial.titulo

const PREGUNTAS_CLIENTE: Pregunta[] = [
  {
    id: 'patrimonio',
    texto: '¿Cuánto es el patrimonio y cómo cambió en noviembre?',
    claves: ['patrimonio', 'aum', 'cambio', 'cambiaron', 'noviembre', 'aportes', 'cuanto tengo', 'variacion', 'evolucion'],
    responder: () => {
      const t = titular()
      const graficos = MONEDAS.map((m) => graficoPatrimonio(m)).filter((g) => g !== null)
      return r(
        [t.titulo, ...graficos.map((g) => `${g.titulo} En ${g.resumenMes}.`)],
        '/cliente/head',
        'Head › Inicio (elige CLP o USD)',
      )
    },
  },
  {
    id: 'rentabilidad',
    texto: `¿Cuánto rindió ${nombreCarteraInicial} en noviembre?`,
    claves: ['rentabilidad', 'rindio', 'rinde', 'rendimiento', 'twr', 'retorno', 'cartera'],
    responder: () => {
      const v = vistaCartola(SEL_INICIAL)
      const kpi = (i: number) => {
        const k = v.kpis[i]
        return k ? `${k.l}: ${k.v}${k.u ? ` ${k.u}` : ''} (${k.s}).` : ''
      }
      return r([v.titulo, kpi(1), kpi(0), kpi(4)].filter(Boolean), '/cliente/cartola', 'Operación › Cartolas › Cartola 360')
    },
  },
  {
    id: 'politica',
    texto: '¿Qué carteras están fuera de la política?',
    claves: ['politica', 'fuera', 'limite', 'mandato', 'desvio', 'cumplimiento', 'objetivo'],
    responder: () => {
      const v = vistaCarteras(SEL_CARTERAS)
      return r(
        [
          'No puedo decir qué carteras están fuera de la política: la información trae el peso objetivo de cada perfil, pero no el rango permitido, así que el cumplimiento queda en «Sin dato».',
          `Lo que sí puedes revisar: el peso por clase de las ${plural(v.expo.total, 'cartera', 'carteras')} junto al objetivo de su perfil, en la pestaña Exposición.`,
        ],
        '/cliente/carteras',
        'Operación › Cartolas › Carteras',
      )
    },
  },
  {
    id: 'preguntas',
    texto: '¿Qué preguntas me tiene pendientes varenne?',
    claves: ['pregunta', 'preguntas', 'pendiente', 'pendientes', 'responder', 'respuesta', 'esperan', 'piden'],
    responder: () => {
      const xs = preguntas()
      const por = xs.filter((p) => p.estado === 'Por responder')
      return r(
        [
          `${plural(preguntasPorResponder(), 'pregunta espera', 'preguntas esperan')} tu respuesta (de ${plural(xs.length, 'pregunta', 'preguntas')} abiertas o resueltas en el corte):`,
          ...por.map((p) => `${p.quien}: ${p.texto}`),
        ],
        '/cliente/main',
        'Operación › Cierre de hoy · Preguntas de varenne',
      )
    },
  },
  {
    id: 'diferencias',
    texto: '¿Qué diferencias de conciliación hay?',
    claves: ['diferencia', 'diferencias', 'conciliacion', 'concilia', 'descuadre', 'descuadra', 'no cuadra'],
    responder: () => {
      const con = filasClientes().filter((f) => f.estado === 'err')
      return r(
        con.length === 0
          ? ['Ningún cliente tiene diferencias de conciliación en el corte.']
          : [
              `${plural(con.length, 'cliente tiene', 'clientes tienen')} diferencias de conciliación:`,
              ...con.map((f) => `${f.nombre}: ${plural(f.montos.length, 'diferencia', 'diferencias')} (${f.montos.join(' y ')}) · cuentas cerradas ${f.cuentas}.`),
            ],
        '/cliente/main',
        'Operación › Cierre de hoy · tabla de clientes',
      )
    },
  },
]

// ───────────────────────── equipo BPO ─────────────────────────

const ABIERTAS = ['open', 'esc']
const nombreControl = (id: string): string => Object.values(CONTROLES).flat().find((c) => c.id === id)?.name ?? id

function porQueNoCuadra(cuentaDiaId: string): Respuesta | null {
  const c = controles().find((x) => x.cuentaDiaId === cuentaDiaId)
  if (!c) return null
  return r([`${c.name} · ${c.cli}: ${c.lbl.toLowerCase()}.`, c.why], '/bpo/conciliacion', 'Equipo › Cierre › Conciliación · Control del proceso')
}

const primeraSinCuadrar = controles().find((c) => c.cuentaDiaId !== null)

const PREGUNTAS_BPO: Pregunta[] = [
  {
    id: 'pendientes',
    texto: '¿Qué tengo pendiente hoy?',
    claves: ['pendiente', 'pendientes', 'hoy', 'cola', 'tareas', 'mi dia', 'que hago', 'tengo'],
    responder: () => {
      const xs = ACCIONES.slice(0, 5)
      return r(
        [
          `Tu lista trae ${plural(xs.length, 'pendiente', 'pendientes')} de la cola:`,
          ...xs.map((a) => `${a.t} · ${a.cli}.`),
          `Liberadas ${LIBERADAS} de ${TOTAL_CUENTAS} cuentas-día.`,
        ],
        '/bpo/main',
        'Equipo › Mi día · Tus pendientes',
      )
    },
  },
  {
    id: 'archivos',
    texto: '¿Qué archivos no llegaron o llegaron tarde?',
    claves: ['archivo', 'archivos', 'entrega', 'entregas', 'llego', 'llegaron', 'tarde', 'falta', 'faltan', 'recibido', 'recibidos', 'atraso', 'retraso'],
    responder: () => {
      type Entrega = (typeof DATOS.entregas)[number]
      const recibida = (e: Entrega) => e.recepcion === 'a_tiempo' || e.recepcion === 'tarde'
      const linea = (e: Entrega) =>
        `${etiquetaCuenta(e.cuentaId)} · ${nombreFamilia(cuentaDe(e.cuentaId)?.familiaId ?? null)}${e.recibidoEn ? ` · recibido el ${fechaHora(e.recibidoEn)}` : ''}`
      const porTipo = (Object.keys(ETIQUETA_TIPO_ARCHIVO) as (keyof typeof ETIQUETA_TIPO_ARCHIVO)[]).flatMap((tipo) => {
        const xs = DATOS.entregas.filter((e) => e.tipoArchivo === tipo)
        if (xs.length === 0) return []
        const faltan = xs.filter((e) => !recibida(e))
        const tarde = xs.filter((e) => e.recepcion === 'tarde')
        return [
          `${ETIQUETA_TIPO_ARCHIVO[tipo]}: llegaron ${xs.filter(recibida).length} de ${xs.length}.`,
          ...faltan.map((e) => `No llegó: ${linea(e)}.`),
          ...tarde.map((e) => `Llegó tarde: ${linea(e)}.`),
        ]
      })
      return r(
        porTipo,
        '/bpo/flujo',
        'Equipo › Cierre › Flujo de ingesta (pestañas Movimientos y Saldos y posiciones)',
      )
    },
  },
  {
    id: 'cuenta',
    texto: primeraSinCuadrar ? `¿Por qué no cuadra la cuenta ${primeraSinCuadrar.name}?` : '¿Por qué no cuadra una cuenta?',
    claves: ['por que', 'no cuadra', 'descuadra', 'motivo', 'causa', 'cuenta'],
    responder: () =>
      (primeraSinCuadrar && porQueNoCuadra(primeraSinCuadrar.cuentaDiaId as string)) ??
      r(['Todas las cuentas del corte cuadran.'], '/bpo/conciliacion', 'Equipo › Cierre › Conciliación'),
  },
  {
    id: 'qa',
    texto: '¿Qué está reteniendo QA y precios?',
    claves: ['qa', 'precio', 'precios', 'retiene', 'reteniendo', 'retenido', 'retenidas', 'excepcion', 'excepciones', 'control', 'controles', 'desfasado'],
    responder: () => {
      const tabs: Pestana[] = ['pre', 'ren', 'pos']
      const abiertas = (t: Pestana) => EXCEPCIONES[t].filter((x) => ABIERTAS.includes(x.base))
      const total = tabs.reduce((n, t) => n + abiertas(t).length, 0)
      return r(
        [
          total === 0
            ? 'Ninguna excepción de QA retiene cartolas del corte.'
            : `${plural(total, 'excepción de QA retiene', 'excepciones de QA retienen')} cartolas del corte: ${tabs.map((t) => `${NOMBRE_PESTANA[t]} ${abiertas(t).length}`).join(' · ')}.`,
          ...(abiertas('pre').length ? ['Las de precios:'] : []),
          ...abiertas('pre').map((x) => `${x.a} · ${x.ctl} ${nombreControl(x.ctl).toLowerCase()} (${x.e}).`),
          'Nada se libera con una excepción abierta: se corrige o se acepta con justificación.',
        ],
        '/bpo/qa',
        'Equipo › Cierre › QA',
      )
    },
  },
  {
    id: 'cuadran',
    texto: '¿Cuántas cuentas cuadran al corte?',
    claves: ['cuantas', 'cuadran', 'cuadradas', 'conciliadas', 'al corte', 'monitor'],
    responder: () => {
      const total = DATOS.cuentasDia.length
      const ok = DATOS.cuentasDia.filter((c) => cuadra(c.veredicto)).length
      const sin = cuentasSinCuadrar()
      const no = sin.filter((c) => c.veredicto === 'DESCUADRA').length
      return r(
        [`${ok} de ${total} cuentas cuadran al corte.`, `Sin cuadrar: ${sin.length} de ${total} (${no} no cuadran · ${sin.length - no} sin evaluar).`],
        '/bpo/gerencial',
        'Equipo › Monitor de la operación',
      )
    },
  },
]

export const PREGUNTAS: Record<Lado, Pregunta[]> = { cliente: PREGUNTAS_CLIENTE, bpo: PREGUNTAS_BPO }

/** Pregunta sugerida que mejor calza con el texto libre (más palabras clave en común), o null. */
export function buscar(lado: Lado, texto: string): Pregunta | null {
  const t = ` ${normalizar(texto)} `
  let mejor: Pregunta | null = null
  let puntos = 0
  for (const p of PREGUNTAS[lado]) {
    if (normalizar(p.texto) === t.trim()) return p
    const n = p.claves.filter((k) => t.includes(` ${k}`)).length
    if (n > puntos) {
      mejor = p
      puntos = n
    }
  }
  return mejor
}

/** Pregunta sugerida que cubre una intención a nivel firma (misma respuesta por los dos caminos). */
const SUGERIDA_POR_INTENCION: Record<Lado, Partial<Record<Intencion, string>>> = {
  cliente: { patrimonio: 'patrimonio', pendientes: 'preguntas', conciliacion: 'diferencias' },
  bpo: { pendientes: 'pendientes', entregas: 'archivos', conciliacion: 'cuadran' },
}

export function noSe(texto: string): Respuesta {
  return {
    lineas: [
      `No encontré «${texto.trim()}» en la información de ${FIRMA} al ${fecha(CORTE)}. Puedo responder sobre familias, carteras, cuentas, custodios, instrumentos, posiciones, rentabilidad, movimientos, precios, conciliación y entregas.`,
      'Prueba con una de estas:',
    ],
    enlace: null,
    corte: ROTULO_CORTE,
  }
}

/** Responde texto libre: la sugerida si el texto es el suyo; si no, el intérprete; si no, la sugerida por palabras clave. */
export function responder(lado: Lado, texto: string): Respuesta {
  const exacta = PREGUNTAS[lado].find((p) => normalizar(p.texto) === normalizar(texto))
  if (exacta) return exacta.responder()
  const firma = (i: Intencion) => PREGUNTAS[lado].find((p) => p.id === SUGERIDA_POR_INTENCION[lado][i])?.responder() ?? null
  return interpretar(lado, texto, firma) ?? buscar(lado, texto)?.responder() ?? noSe(texto)
}
