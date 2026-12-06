// Lógica de la slide de cartola (BPO). Los datos salen de src/datos/vistas-cartola-bpo.ts (cuenta-día de la firma
// activa) y de src/datos/operacion (saldos de caja, hora de liberación, ajuste aplicado); aquí queda el estado de la
// interfaz (pestañas, caso en que se trabaja, revisión, formularios) y las reglas de Cartola.dc.html: quién puede
// revisar qué según el rol, qué hace el botón principal, qué falta para liberar.
// Lo que el equipo hace (aprobar, devolver, liberar precios, agregar, escalar, reasignar, liberar la cartola) se guarda
// en la sesión (CARTOLAS_BPO, por cuenta-día y firma) con «Deshacer»; el mapa llega por props (props.casos).
import { DCLogic } from '@/comp/dc'
import { CARTOLAS_BPO, haceCuanto, type EstadoCartola } from '@/comp/sesion'
import { exportarCSV } from '@/comp/exportar'
import { casoDe, casosCartola, modeloCaso, type FilaArchivo } from '@/datos/vistas-cartola-bpo'
import { cajaDe, horaCuentaDia, itemOperacion, responsableCuentaDia } from '@/datos/operacion'
import { ANALISTA_ID, HEAD_ID } from '@/datos/vistas-bpo'
import { nombrePersona } from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, numero } from '@/varenne/formato'
import { claveCartola, conCambio, esCero, horaDe, quedaConSesion } from './Cartola.sesion'

interface Estado {
  tab: 'res' | 'file' | 'hist'
  mode: 'main' | 'add' | 'rev' | 'esc'
  work: string
  rev: string
  type: string
  prio: string
  desc: string
  ev: string
  com: string
  err: '' | 'add' | 'dev' | 'esc'
}

const TIPOS = ['Falta movimiento', 'Precio desfasado', 'Diferencia de redondeo', 'Comisión no informada', 'Ajuste del custodio', 'Otro']
const PRIORIDADES: [string, string][] = [
  ['d0', 'Bloquea D+0'],
  ['hoy', 'Hoy'],
  ['sem', 'Esta semana'],
]
/** Equipo BPO al que el Head puede reasignar un caso (mismas personas en las 4 firmas). */
const EQUIPO = ['P-01', 'P-03']

/** Siguiente caso de la lista de trabajo (para la ruta suelta, sin la bandeja que la abre). */
export function siguienteCaso(cid: string | undefined): { id: string; lbl: string; tip: string } | null {
  const casos = casosCartola()
  const actual = casoDe(cid)
  const k = casos.findIndex((c) => c.id === actual?.id)
  const nx = casos[(k + 1) % casos.length]
  if (!nx || nx.id === actual?.id) return null
  return {
    id: nx.id,
    lbl: 'Siguiente caso',
    tip: `Prioridad ${casos.indexOf(nx) + 1} · ${nx.cuentaId}`,
  }
}

const valorCampo = (id: string): string => {
  const el = typeof document !== 'undefined' ? (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null) : null
  return el?.value.trim() ?? ''
}

class Component extends DCLogic {
  constructor(props?: unknown) {
    super(props)
    const inicial: Estado = {
      tab: 'res',
      mode: 'main',
      work: '',
      rev: '',
      type: TIPOS[0] ?? '',
      prio: 'd0',
      desc: '',
      ev: '',
      com: '',
      err: '',
    }
    this.state = inicial
  }

  renderVals() {
    const st = this.state as Estado
    const role: string = this.props.role || 'analista'
    const head = role === 'head'
    const yo = head ? HEAD_ID : ANALISTA_ID
    const ahora: number = this.props.ahora ?? Date.now()
    const cd = casoDe(this.props.cid ?? new URLSearchParams(window.location.search).get('cid') ?? undefined)
    if (!cd)
      return {
        c: null,
        title: 'No hay cartolas por trabajar en este corte',
        tabs: [],
        inMain: true,
        tRes: true,
      }
    const clave = claveCartola(cd.id)
    const casos = (this.props.casos ?? {}) as Readonly<Record<string, EstadoCartola>>
    const s: EstadoCartola | undefined = casos[clave]
    const guardar = (cambio: Partial<EstadoCartola>, texto: string, detalle?: string) =>
      CARTOLAS_BPO.hacer(clave, conCambio(s, cambio), texto, detalle ? { detalle } : {})
    const quienTxt = (id: string) => (id === yo ? 'Tú' : nombrePersona(id))
    const m = modeloCaso(cd)
    const caja = cajaDe(cd.id)
    const set = (p: Partial<Estado>) => this.setState(p)
    const dec = decimalesDe(cd.moneda)
    const unidad = etiquetaMoneda(cd.moneda)
    const monto = (raw: string) => `${numero(raw, dec, true)} ${unidad}`

    // Responsable: el reasignado en la sesión, quien tiene un ítem asignado o el responsable de la cuenta-día.
    const whoBase = m.who === 'Sin asignar' ? responsableCuentaDia(cd) : m.who
    const who = s?.resp ? nombrePersona(s.resp.personaId) : whoBase
    const isRel = !!caja?.liberadaA || !!s?.rel
    const queda = quedaConSesion(caja?.sinExplicar, s, (codigo) => itemOperacion(codigo)?.quedaSiSeAprueba?.monto ?? null)
    const cuadra = esCero(queda)
    const appN = queda ?? '0'
    const appF = queda !== undefined ? monto(queda) : m.sec.appF
    const escalado = !!s?.esc

    // Justificaciones: estado base (antes de « · persona») decide quién puede revisarla, como en el HTML.
    const estadoDe = (stL: string) => stL.split(' · ')[0] ?? stL
    const canAct = (x: string) => !isRel && (x === 'Propuesta' || (head && x === 'En curso'))
    const actL = (x: string) => (x === 'En curso' ? 'Revisar y decidir' : 'Revisar y aprobar')
    const base = m.sec.js.map((j) => {
      const ap = s?.ap?.[j.id]
      const dv = s?.dev?.[j.id]
      if (ap) return { ...j, stL: `Aplicada · ${quienTxt(ap.personaId)}`, sc: 'ok' as const, can: false, actL: '', runF: j.queda === 'No aplica' ? '—' : j.queda }
      if (dv) return { ...j, stL: `Devuelta · ${quienTxt(dv.personaId)}`, sc: 'err' as const, det: `${j.det} · «${dv.motivo}»`, can: false, actL: '', runF: '—' }
      const x = estadoDe(j.stL)
      return { ...j, stL: escalado && x !== 'Resuelto' ? `Escalada · ${nombrePersona(HEAD_ID)}` : j.stL, can: canAct(x), actL: actL(x), runF: j.queda === 'No aplica' ? '—' : j.queda }
    })
    // Cuentas que cuadraron con ajuste: el ajuste aplicado es la justificación que explica la diferencia.
    if (base.length === 0 && caja?.ajuste && !esCero(caja.diferencia)) {
      base.push({
        id: `aj-${cd.id}`,
        t: caja.ajuste.causa,
        det: `Ajuste aplicado en el cuadre · ${horaCuentaDia(cd)}`,
        tipo: 'Ajuste de cuadre',
        amtF: monto(caja.diferencia),
        queda: monto(caja.sinExplicar),
        stL: 'Aplicada',
        sc: 'ok',
        who,
        can: false,
        actL: '',
        runF: monto(caja.sinExplicar),
      })
    }
    // Justificaciones agregadas en la sesión: explican lo que quedaba.
    for (const a of s?.add ?? []) {
      base.push({
        id: a.id,
        t: `${a.tipo} · agregada por ${quienTxt(a.personaId).toLowerCase() === 'tú' ? 'ti' : quienTxt(a.personaId)}`,
        det: `${a.descripcion} · evidencia: ${a.evidencia || 'adjunta'} · ${haceCuanto(a.en, ahora)}`,
        tipo: a.tipo,
        amtF: monto(a.monto),
        queda: monto('0'),
        stL: `Aplicada · ${quienTxt(a.personaId)}`,
        sc: 'ok',
        who: quienTxt(a.personaId),
        can: false,
        actL: '',
        runF: monto('0'),
      })
    }
    const rq = base.filter((j) => j.can)

    const liberarPrecio = (ids: string[], texto: string, detalle: string) => {
      const ap = { ...(s?.ap ?? {}) }
      for (const id of ids) ap[id] = { personaId: yo, en: Date.now() }
      guardar({ ap }, texto, detalle)
    }
    const vals = m.vals.map((v) => {
      const ap = s?.ap?.[v.id]
      const sc = ap ? ('ok' as const) : v.sc
      const can = !isRel && sc !== 'ok'
      const lbl = v.tipo === 'Precio desfasado' || v.tipo === 'Precio arrastrado' ? 'Usar último precio' : 'Liberar precio'
      return {
        ...v,
        stL: ap ? 'Liberado' : v.stL,
        sc,
        who: ap ? quienTxt(ap.personaId) : v.who,
        can,
        actL: lbl,
        act: () => liberarPrecio([v.id], lbl === 'Usar último precio' ? `Último precio en uso · ${v.t}` : `Precio liberado · ${v.t}`, `Cartola ${m.acc} · ${m.cli}`),
      }
    })
    const valOk = vals.every((v) => v.sc === 'ok')
    const nP = rq.filter((j) => j.actL === 'Revisar y aprobar').length + vals.filter((v) => v.can).length
    const nD = rq.filter((j) => j.actL === 'Revisar y decidir').length

    // Qué falta para liberar: justificaciones, precios y, si nada explica la diferencia, la diferencia misma.
    const todoBase: { key: string; kind: 'rev' | 'sel' | 'add'; t: string; tipo: string; st: string; who: string; sc: string }[] = [
      ...base.map((j) => ({
        key: j.id,
        kind: (j.can ? 'rev' : 'sel') as 'rev' | 'sel',
        t: j.t,
        tipo: j.tipo,
        st: estadoDe(j.stL),
        who: j.who,
        sc: j.sc as string,
      })),
      ...vals.map((v) => ({ key: v.id, kind: 'sel' as const, t: v.t, tipo: v.tipo, st: v.stL, who: v.who, sc: v.sc as string })),
    ]
    // Sin justificaciones por resolver y aún sin cuadrar: la diferencia misma es el caso (se agrega una justificación).
    if (!cuadra && !isRel && base.every((j) => j.sc === 'ok')) {
      todoBase.push({
        key: 'dif-0',
        kind: 'add',
        t: `Diferencia de ${m.sec.k.toLowerCase()} sin justificar`,
        tipo: 'Saldo no cuadra',
        st: escalado ? 'Escalada' : 'Pendiente',
        who,
        sc: 'err',
      })
    }
    const pendN = todoBase.filter((t) => t.sc !== 'ok').length
    const liberable = !isRel && pendN === 0 && cuadra && valOk

    let wk = st.mode === 'rev' ? st.rev : st.work || (st.mode === 'add' ? 'dif-0' : '')
    if (st.mode === 'add' && !todoBase.some((t) => t.key === wk)) wk = todoBase.find((t) => t.sc !== 'ok')?.key ?? ''
    const todo = todoBase.map((t) => {
      const on = wk !== '' && t.key === wk
      return {
        ...t,
        on,
        cls: on ? 'sel' : '',
        cur: on ? 'true' : 'false',
        tip: t.kind === 'rev' ? 'Revisar antes de aprobar' : t.kind === 'add' ? 'Agregar una justificación' : 'Marcar como el caso en que trabajas',
        pick: () => (t.kind === 'rev' ? set({ mode: 'rev', rev: t.key, work: t.key, err: '' }) : t.kind === 'add' ? set({ mode: 'add', work: t.key, err: '' }) : set({ work: t.key })),
      }
    })
    const js = base.map((j) => ({
      ...j,
      selCls: wk === j.id ? 'sel' : '',
      act: () => set({ mode: 'rev', rev: j.id, work: j.id, err: '' }),
    }))
    const note = cuadra ? 'Las justificaciones aplicadas explican toda la diferencia.' : m.sec.note
    const secs = [
      {
        ...m.sec,
        si: 0,
        js,
        empty: js.length === 0,
        resLbl: 'Queda sin explicar con lo aplicado',
        resCls: cuadra ? 'res-ok' : 'res-bad',
        resSc: cuadra ? 'ok' : m.sec.resSc,
        appN,
        appF,
        note,
      },
    ]
    const sA = secs[0]

    const liberar = () => guardar({ rel: { personaId: yo, en: Date.now() } }, `Cartola ${m.acc} liberada`, `${m.cli} · alimenta caja, posiciones y valorización del D+0`)
    const inMain = st.mode === 'main'
    // Botón principal: liberada → nada que hacer; lista → liberar; con propuestas → revisarlas; con precios → liberarlos.
    let primaryL = 'Liberar cartola'
    let primaryOff = false
    let primary: () => void = liberar
    if (isRel) {
      primaryL = 'Cartola liberada'
      primaryOff = true
    } else if (liberable) {
      primaryL = 'Liberar cartola'
    } else if (rq[0]) {
      const r0 = rq[0]
      primaryL = `${head && nD ? 'Revisar y decidir' : 'Revisar propuestas'} · ${rq.length}`
      primary = () => set({ mode: 'rev', rev: r0.id, work: r0.id, err: '' })
    } else if (nP > 0) {
      const ids = vals.filter((v) => v.can).map((v) => v.id)
      primaryL = `Liberar precios · ${nP}`
      primary = () => liberarPrecio(ids, ids.length === 1 ? 'Precio liberado' : `${ids.length} precios liberados`, `Cartola ${m.acc} · ${m.cli}`)
    } else {
      primaryOff = true
    }
    const primaryTip = primaryOff && !isRel ? `No se puede liberar: ${pendN === 1 ? 'queda 1 caso abierto' : `quedan ${pendN} casos abiertos`}` : undefined
    const stLbl = isRel ? 'Liberada' : liberable ? 'Lista para liberar' : escalado ? 'Escalada a supervisor' : pendN ? `${pendN} por resolver` : 'Al día'
    const title = isRel
      ? `La cartola ${m.acc} está liberada.`
      : liberable
        ? `La cartola ${m.acc} cuadra y está lista para liberar.`
        : `La cartola ${m.acc} no se puede liberar: ${pendN === 1 ? 'queda 1 caso abierto' : `quedan ${pendN} casos abiertos`}.`

    const relAt = s?.rel ? horaDe(s.rel.en) : (caja?.liberadaA ?? '')
    // Tramo «Liberada»: hora de liberación, «lista para liberar» o la hora meta de la cuenta.
    const stages = m.stages.map((x) =>
      x.k === 'Liberada'
        ? isRel
          ? { ...x, s: relAt || x.s, cls: 'done' as const }
          : liberable
            ? { ...x, s: 'lista para liberar', cls: 'run' as const }
            : { ...x, s: `meta ${caja?.vence ?? '—'}` }
        : isRel
          ? { ...x, cls: x.cls === 'err' ? x.cls : ('done' as const) }
          : cuadra && x.k === 'Cuadrada' && s?.add?.length
            ? { ...x, s: 'cuadra con justificación agregada', cls: 'done' as const }
            : x.k === 'Valorizada' && vals.length > 0 && valOk
              ? { ...x, s: 'precios liberados', cls: 'done' as const }
              : x,
    )

    // Revisión de una justificación (cuatro ojos): aprobar queda con tu nombre; devolver exige comentario.
    const jj = base.find((j) => j.id === st.rev)
    const rvLines = jj ? (m.evidencia[jj.id] ?? []) : []
    const nx = rq.find((j) => j.id !== jj?.id)
    const k = jj ? rq.findIndex((j) => j.id === jj.id) : -1
    const quedaCero = jj ? esCero(itemOperacion(jj.id)?.quedaSiSeAprueba?.monto) : false
    const aprobar = (siguiente: boolean) => {
      if (!jj) return
      const ap = { ...(s?.ap ?? {}), [jj.id]: { personaId: yo, en: Date.now() } }
      const dev = { ...(s?.dev ?? {}) }
      delete dev[jj.id]
      guardar({ ap, dev }, `Justificación aprobada · ${jj.id}`, `${jj.t} · queda ${jj.runF}`)
      if (siguiente && nx) set({ rev: nx.id, work: nx.id, com: '', err: '' })
      else set({ mode: 'main', tab: 'res', com: '', err: '' })
    }
    const devolver = () => {
      if (!jj) return
      const motivo = st.com.trim()
      if (motivo.length < 5) {
        set({ err: 'dev' })
        return
      }
      const dev = { ...(s?.dev ?? {}), [jj.id]: { personaId: yo, motivo, en: Date.now() } }
      guardar({ dev }, `Justificación devuelta a ${jj.who === 'Sin asignar' ? 'varenne' : jj.who} · ${jj.id}`, motivo)
      set({ mode: 'main', tab: 'res', com: '', err: '' })
    }
    const rv = {
      pos: jj ? (k >= 0 ? `${k + 1} de ${rq.length}` : 'ya resuelta') : '',
      by: jj ? (jj.who === 'Sin asignar' ? 'varenne (propuesta automática)' : jj.who) : '',
      t: jj?.t ?? '',
      det: jj?.det ?? '',
      stL: jj?.stL ?? '',
      sc: jj?.sc ?? 'mut',
      kv: jj
        ? [
            { k: 'Tipo', v: jj.tipo },
            { k: 'Monto', v: jj.amtF },
            { k: 'Sección', v: m.sec.k },
            { k: 'Responsable', v: jj.who },
          ]
        : [],
      sec: m.sec.k,
      eff: jj
        ? [
            { k: 'Diferencia a explicar', v: `${m.sec.diffF} ${m.sec.unit}`.trim(), cls: '' },
            { k: 'Queda hoy con lo aplicado', v: appF, cls: '' },
            { k: 'Esta justificación', v: jj.amtF, cls: '' },
            jj.can ? { k: 'Queda si la apruebas', v: jj.runF, cls: quedaCero ? 'res-ok' : 'res-bad' } : { k: 'Queda', v: appF, cls: cuadra ? 'res-ok' : 'res-bad' },
          ]
        : [],
      lines: rvLines,
      noLines: rvLines.length === 0,
      hist: jj ? (m.histItem[jj.id] ?? []) : [],
      can: !!jj?.can,
      okL: jj?.actL === 'Revisar y decidir' ? 'Decidir y aprobar' : 'Aprobar',
      hasNext: !!jj?.can && !!nx,
      ok: () => aprobar(false),
      okNext: () => aprobar(true),
      back: devolver,
      com: st.com,
      setCom: (e: { target: { value: string } }) => set({ com: e.target.value, err: st.err === 'dev' ? '' : st.err }),
      errDev: st.err === 'dev',
    }

    const pend = todo
      .filter((t) => t.sc !== 'ok')
      .map((t) => t.t.toLowerCase())
      .join('; ')
    const esc = {
      ...m.esc,
      que: `${m.cust} · ${m.acc} (${m.cli}). ${title} Pendiente: ${pend || 'nada'}.`,
    }
    const meta = `${m.meta.replace(`responsable ${m.who}`, `responsable ${who}`)} · ${horaCuentaDia(cd)}`

    const agregar = (siguiente: boolean) => {
      const descripcion = st.desc.trim()
      if (descripcion.length < 5) {
        set({ err: 'add' })
        return
      }
      const add = [...(s?.add ?? []), { id: `${cd.id}-n${(s?.add?.length ?? 0) + 1}`, tipo: st.type, descripcion, evidencia: st.ev.trim(), monto: appN, personaId: yo, en: Date.now() }]
      guardar({ add }, `Justificación agregada · ${st.type}`, `${descripcion} · explica ${appF}`)
      set({ mode: 'main', tab: 'res', desc: '', ev: '', err: '' })
      if (siguiente) this.props.onNext?.()
    }
    const enviarEsc = () => {
      const que = valorCampo('c-esc-que') || esc.que
      const pide = valorCampo('c-esc-ask')
      if (!pide) {
        set({ err: 'esc' })
        return
      }
      const prioridad = PRIORIDADES.find(([k2]) => k2 === st.prio)?.[1] ?? 'Hoy'
      guardar({ esc: { prioridad, que, pide, personaId: yo, en: Date.now() } }, `Escalada a ${nombrePersona(HEAD_ID)} · ${m.acc}`, `Prioridad: ${prioridad.toLowerCase()} · ${pide}`)
      set({ mode: 'main', err: '' })
    }
    const reasignar = () => {
      const actual = s?.resp?.personaId ?? EQUIPO.find((p) => nombrePersona(p) === whoBase) ?? EQUIPO[0]
      const otro = EQUIPO.find((p) => p !== actual) ?? EQUIPO[0] ?? ANALISTA_ID
      guardar({ resp: { personaId: otro, en: Date.now() } }, `Cartola ${m.acc} reasignada a ${nombrePersona(otro)}`, `Antes: ${who}`)
    }
    const desliberar = () => guardar({ rel: undefined }, `Liberación de ${m.acc} retirada`, 'La cartola vuelve a la lista de trabajo')
    const descargar = () =>
      exportarCSV(
        `${m.file.replace(/\.[a-z0-9]+$/i, '')} original`,
        [
          { titulo: 'Fecha', valor: (p: FilaArchivo) => p.f },
          { titulo: 'Cuenta', valor: (p: FilaArchivo) => p.a },
          { titulo: 'Código', valor: (p: FilaArchivo) => p.cod },
          { titulo: 'Descripción del custodio', valor: (p: FilaArchivo) => p.d },
          { titulo: 'Monto', valor: (p: FilaArchivo) => p.m },
          { titulo: 'Moneda', valor: (p: FilaArchivo) => p.mon },
        ],
        m.lines,
      )

    // Historial: lo hecho en la sesión arriba («Tú aprobaste … · ahora»), luego el del archivo y la cola.
    const histSesion: { t: string; at: string; en: number }[] = [
      ...Object.entries(s?.ap ?? {}).map(([id, a]) => ({ en: a.en, t: `${quienTxt(a.personaId)}: ${m.vals.some((v) => v.id === id) ? 'liberó el precio' : 'aprobó la justificación'} ${id}` })),
      ...Object.entries(s?.dev ?? {}).map(([id, d]) => ({ en: d.en, t: `${quienTxt(d.personaId)}: devolvió ${id} · «${d.motivo}»` })),
      ...(s?.add ?? []).map((a) => ({ en: a.en, t: `${quienTxt(a.personaId)}: agregó «${a.tipo}» por ${monto(a.monto)}` })),
      ...(s?.esc ? [{ en: s.esc.en, t: `${quienTxt(s.esc.personaId)}: escaló a ${nombrePersona(HEAD_ID)} · ${s.esc.prioridad.toLowerCase()}` }] : []),
      ...(s?.resp ? [{ en: s.resp.en, t: `Reasignada a ${nombrePersona(s.resp.personaId)}` }] : []),
      ...(s?.rel ? [{ en: s.rel.en, t: `${quienTxt(s.rel.personaId)}: liberó la cartola` }] : []),
    ]
      .sort((a, b) => b.en - a.en)
      .map((h) => ({ ...h, at: haceCuanto(h.en, ahora) }))
    const hist = [...histSesion, ...m.hist]
    const why = [...m.why.filter((w) => !(valOk && /precios? retenidos?$/.test(w))), ...(s?.esc ? [`Escalada · ${s.esc.prioridad.toLowerCase()} · ${haceCuanto(s.esc.en, ahora)}`] : [])]

    return {
      c: { ...m, who, meta, why, pCls: m.prio === 1 ? 'p1' : '', prio: m.prio || '—' },
      title,
      stLbl,
      stChip: isRel || liberable ? 'chip-ok' : m.prio <= 2 ? 'chip-err' : 'chip-warn',
      stages,
      secs,
      secs0: sA,
      vals,
      valsEmpty: vals.length === 0,
      todo,
      pendN,
      totN: todo.length,
      released: isRel && inMain && st.tab === 'res',
      relAt,
      canUnrelease: !!s?.rel,
      showLib: liberable && inMain,
      hist,
      tabs: (
        [
          ['res', 'Resumen', String(pendN)],
          ['file', 'Archivo original', String(m.lines.length)],
          ['hist', 'Historial', String(hist.length)],
        ] as const
      ).map(([k2, lbl, n]) => ({
        lbl,
        n,
        on: st.tab === k2,
        pick: () => set({ tab: k2, mode: 'main' }),
      })),
      tRes: inMain && st.tab === 'res',
      tFile: inMain && st.tab === 'file',
      tHist: inMain && st.tab === 'hist',
      tAdd: st.mode === 'add',
      tEsc: st.mode === 'esc',
      tRev: st.mode === 'rev',
      tWork: st.mode === 'add' || st.mode === 'rev',
      rv,
      inMain,
      inSub: !inMain,
      types: TIPOS.map((t) => ({ lbl: t, on: st.type === t, pick: () => set({ type: t }) })),
      prios: PRIORIDADES.map(([k2, lbl]) => ({
        lbl,
        on: st.prio === k2,
        pick: () => set({ prio: k2 }),
      })),
      esc,
      errEsc: st.err === 'esc',
      escalado,
      isAn: !head,
      isHead: head,
      footNote: head ? 'Lo que decides queda en el historial de la cartola.' : 'varenne prepara; la decisión es tuya.',
      primaryL,
      primary,
      primaryOff,
      primaryTip,
      goAdd: () => set({ mode: 'add', err: '' }),
      goEsc: () => set({ mode: 'esc', err: '' }),
      backMain: () => set({ mode: 'main', err: '' }),
      desc: st.desc,
      setDesc: (e: { target: { value: string } }) => set({ desc: e.target.value, err: st.err === 'add' ? '' : st.err }),
      ev: st.ev,
      setEv: (e: { target: { value: string } }) => set({ ev: e.target.value }),
      errAdd: st.err === 'add',
      addJ: () => agregar(false),
      addNext: () => agregar(true),
      sendEsc: enviarEsc,
      unrelease: desliberar,
      reassign: reasignar,
      download: descargar,
      hasLines: m.lines.length > 0,
      full: !!this.props.full,
      notFull: !this.props.full,
      fullLbl: this.props.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.props.onToggleFull?.(),
      close: () => this.props.onClose?.(),
      hasNext: !!this.props.onNext,
      nextLbl: this.props.nextLbl || 'Siguiente caso',
      nextTip: this.props.nextTip || '',
      goNext: () => {
        set({ mode: 'main', tab: 'res', work: '', rev: '', err: '' })
        this.props.onNext?.()
      },
      controles: m.controles,
    }
  }
}

export default Component
