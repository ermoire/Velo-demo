// Lógica de «Cierre de hoy». Los datos salen de src/datos/vistas-main.ts (Quillay Patrimonial); aquí solo hay
// estado de interfaz: filtro, mes, panel y carrusel. Confirmar y enviar cambiarían datos reales: muestran el aviso
// de avisarAccion() y no cambian ningún estado.
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { rotuloCorrida, filas, filtrar, conteos, leyenda, meses, cabeceraMes, celdasMes, custodiosDia, totalCartolas, preguntas, preguntasPorResponder, detalle, subDia, tituloDia, ETIQUETA_ESTADO } from '@/datos/vistas-main'
import type { FiltroCliente } from '@/datos/vistas-main'
import { CORTE } from '@/datos/vistas'
import { fechaCorta } from '@/varenne/formato'

const MES_CORTE = CORTE.slice(0, 7)

class Component extends DCLogic {
  constructor(props?: unknown) {
    super(props)
    this.state = { filter: 'todos', mon: MES_CORTE, qi: 0, dr: null, sel: null, item: null, full: false, replying: false, reply: '' }
  }

  renderVals() {
    const s = this.state
    const set = (p: Record<string, unknown>) => this.setState(p)
    const todas = filas()
    const cnt = conteos(todas)
    const rows = filtrar(todas, s.filter as FiltroCliente)
    // Como el original: los meses van del más antiguo al del corte, que queda a la derecha.
    const mesesVista = [...meses(todas)].reverse()
    const ordenados = todas
    const qsAll = preguntas()
    const nQ = preguntasPorResponder()
    const qMax = Math.max(0, qsAll.length - 3)
    const qi = Math.min(s.qi, qMax)
    const det = s.sel ? detalle(s.sel, s.item as string | null) : null
    const nResp = qsAll.filter((q) => q.estado === 'Respondida · sigue descuadrado').length
    const conDatoMes = s.mon === MES_CORTE
    const irATabla = () =>
      setTimeout(() => {
        const el = document.getElementById('clientes')
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    const abrir = (id: string, item: string | null = null, responder = false) => set({ dr: 'case', sel: id, item, replying: responder, reply: '', full: false })
    return {
      headline:
        cnt.accion === 0
          ? `Nada requiere tu atención. ${cnt.proceso} cierres en proceso y ${cnt.ok} conciliados.`
          : `${cnt.accion} ${cnt.accion === 1 ? 'cierre requiere' : 'cierres requieren'} tu acción y ${nQ} ${nQ === 1 ? 'pregunta espera' : 'preguntas esperan'} respuesta.`,
      corrida: rotuloCorrida(),
      monTitle: `Cierre de ${mesesVista.find((m) => m.id === s.mon)?.nombre.toLowerCase() ?? ''}`,
      monSub: conDatoMes
        ? `${cnt.alDia} de ${cnt.todos} clientes al día · cada cuadrado es un cliente en un día · hasta el ${fechaCorta(CORTE)}`
        : `Cerrado: ${mesesVista.find((m) => m.id === s.mon)?.sub ?? ''} · cada cuadrado es un cliente en un día`,
      months: mesesVista.map((m) => ({ name: m.nombre, sub: m.sub, onStr: String(m.id === s.mon), pick: () => set({ mon: m.id }) })),
      mgCls: cabeceraMes(s.mon).length === 31 ? 'mg31' : 'mg30',
      dayHead: cabeceraMes(s.mon),
      grid: ordenados.map((f) => ({ name: f.nombre, cells: celdasMes(s.mon, f), pick: () => abrir(f.familiaId) })),
      dayTitle: tituloDia(),
      daySub: subDia(),
      custs: custodiosDia().map((c) => ({ name: c.nombre, sub: c.sub, lk: c.faltan, noLk: !c.faltan, sq: c.cuadros.map((k) => ({ cls: k })), cnt: c.cuenta })),
      cartTot: totalCartolas(),
      cliLine: `${cnt.alDia} de ${cnt.todos} clientes al día`,
      tblSub: `${totalCartolas()} · ${cnt.alDia} de ${cnt.todos} al día · ${cnt.accion} ${cnt.accion === 1 ? 'requiere' : 'requieren'} acción`,
      goFaltan: () => {
        set({ filter: 'faltan' })
        irATabla()
      },
      goClientes: irATabla,
      legendDay: `Estado al corte ${CORTE.slice(8)}-${CORTE.slice(5, 7)}-${CORTE.slice(0, 4)}:`,
      legend: leyenda(todas),
      qs: qsAll.map((q) => ({ who: q.quien, state: q.estado, chipCls: q.chip, due: q.vence, meta: q.meta, text: q.texto, tint: q.tinte, pick: () => abrir(q.familiaId, q.codigo, q.abierta) })),
      qSub:
        `${nQ} ${nQ === 1 ? 'espera' : 'esperan'} tu respuesta · ` +
        (nResp > 0
          ? `${nResp} ${nResp === 1 ? 'respondida sigue descuadrada' : 'respondidas siguen descuadradas'}`
          : `${qsAll.length} preguntas abiertas o resueltas en el corte`),
      qPos: `qs-p${qi}`,
      qRange: `${qi + 1}–${Math.min(qi + 3, qsAll.length)} de ${qsAll.length}`,
      qPrev: () => set({ qi: Math.max(0, qi - 1) }),
      qNext: () => set({ qi: Math.min(qMax, qi + 1) }),
      qPrevOff: qi === 0,
      qNextOff: qi === qMax,
      nAction: cnt.accion,
      nProceso: cnt.proceso,
      nOk: cnt.ok,
      nFalta: cnt.faltan,
      nTodos: cnt.todos,
      f: { faltan: String(s.filter === 'faltan'), accion: String(s.filter === 'accion'), proceso: String(s.filter === 'proceso'), ok: String(s.filter === 'ok'), todos: String(s.filter === 'todos') },
      fFaltan: () => set({ filter: 'faltan' }),
      fAccion: () => set({ filter: 'accion' }),
      fProceso: () => set({ filter: 'proceso' }),
      fOk: () => set({ filter: 'ok' }),
      fTodos: () => set({ filter: 'todos' }),
      empty: rows.length === 0,
      emptyMsg: s.filter === 'faltan' ? 'Todas las cartolas llegaron.' : `Nada requiere tu atención en este filtro. Verificado contra la corrida ${rotuloCorrida().split(' ')[1]}.`,
      rows: rows.map((r) => ({ ...r, montosCls: r.montos.map((m) => (/^[−-]/.test(m) ? 'neg' : '')), selStr: String(r.familiaId === s.sel && s.dr === 'case'), pick: () => abrir(r.familiaId) })),
      hasDr: !!s.dr && !!det,
      fullCls: s.full ? 'full' : '',
      drTag: det?.fila.codigo ?? '',
      drTitle: det ? (det.caso.tiene ? det.caso.titulo : det.textoSinCaso) : '',
      drMeta: det ? `${det.fila.nombre} · corte ${CORTE.slice(8)}-${CORTE.slice(5, 7)}-${CORTE.slice(0, 4)} · actualizado ${det.fila.actualizado}` : '',
      drCrumb: det ? `Clientes › ${det.fila.nombre}` : '',
      closeDr: () => set({ dr: null, item: null, full: false }),
      toggleFull: () => set({ full: !s.full }),
      hasCase: !!det?.caso.tiene,
      noCase: !!det && !det.caso.tiene,
      sel: det ? { label: ETIQUETA_ESTADO[det.fila.estado], chipCls: det.fila.chip, case: det.caso, accounts: det.cuentasTotal, aum: det.cuentasPatrimonio, prices: det.precios, noText: det.textoSinCaso } : { case: {} },
      replying: s.replying,
      reply: s.reply,
      replyLabel: s.replying ? 'Cerrar respuesta' : 'Responder con información',
      onReply: (e: { target: { value: string } }) => set({ reply: e.target.value }),
      toggleReply: () => set({ replying: !s.replying }),
      confirmSel: avisarAccion,
      confirmClient: avisarAccion,
      sendClient: avisarAccion,
      accion: avisarAccion,
    }
  }
}

export default Component
