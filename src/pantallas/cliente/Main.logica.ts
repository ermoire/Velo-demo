// Lógica de «Cierre de hoy». Los datos salen de src/datos/vistas-main.ts (Quillay Patrimonial) con lo hecho en la
// sesión encima (src/datos/cierre-sesion.ts): respuestas a preguntas (RESPUESTAS_PREGUNTAS, la misma clave de
// /cliente/clivalidar) y decisiones sobre casos sin pregunta abierta (DECISIONES_CIERRE). Llegan por props
// (respuestas, decisiones, ahora); los botones del panel escriben en esos mapas con aviso y «Deshacer».
import { DCLogic } from '@/comp/dc'
import { DECISIONES_CIERRE, RESPUESTAS_PREGUNTAS, haceCuanto } from '@/comp/sesion'
import type { DecisionCierre } from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { rotuloCorrida, filtrar, conteos, leyenda, meses, cabeceraMes, celdasMes, custodiosDia, totalCartolas, detalle, subDia, tituloDia, ETIQUETA_ESTADO } from '@/datos/vistas-main'
import type { FiltroCliente } from '@/datos/vistas-main'
import { ESTADO_RESPONDIDA, filaConSesion, filasConSesion, preguntaAbierta, preguntasConSesion, respuestaDeDecision, textoDecision } from '@/datos/cierre-sesion'
import type { SesionCierre } from '@/datos/cierre-sesion'
import { CORTE } from '@/datos/vistas'
import { fechaCorta } from '@/varenne/formato'

const MES_CORTE = CORTE.slice(0, 7)

class Component extends DCLogic {
  constructor(props?: unknown) {
    super(props)
    this.state = { filter: 'todos', mon: MES_CORTE, qi: 0, dr: null, sel: null, item: null, full: false, replying: false, reply: '', errReply: false }
  }

  renderVals() {
    const s = this.state
    const set = (p: Record<string, unknown>) => this.setState(p)
    const p = this.props || {}
    const ses: SesionCierre = { respuestas: p.respuestas || {}, decisiones: p.decisiones || {} }
    const ahora: number = p.ahora || Date.now()
    const cuando = (en: number) => haceCuanto(en, ahora)
    const todas = filasConSesion(ses)
    const cnt = conteos(todas)
    const rows = filtrar(todas, s.filter as FiltroCliente)
    // Como el original: los meses van del más antiguo al del corte, que queda a la derecha.
    const mesesVista = [...meses(todas)].reverse()
    const ordenados = todas
    const qsAll = preguntasConSesion(ses, cuando)
    const nQ = qsAll.filter((q) => q.estado === 'Por responder').length
    const qMax = Math.max(0, qsAll.length - 3)
    const qi = Math.min(s.qi, qMax)
    const det0 = s.sel ? detalle(s.sel, s.item as string | null) : null
    // La fila del panel lleva el estado con la sesión encima (detalle() lee el origen).
    const det = det0 ? { ...det0, fila: filaConSesion(det0.fila, ses) } : null
    const codigo = det?.caso.tiene ? det.caso.codigo : ''
    const respuesta = codigo ? ses.respuestas[codigo] : undefined
    const decision = det ? ses.decisiones[det.fila.familiaId] : undefined
    const abierta = !!codigo && preguntaAbierta(codigo, ses)
    const hecho = !!det?.caso.tiene && (!!decision || !!respuesta)
    const nResp = qsAll.filter((q) => q.estado === 'Respondida · sigue descuadrado').length
    const nRevisa = qsAll.filter((q) => q.estado === ESTADO_RESPONDIDA).length
    const conDatoMes = s.mon === MES_CORTE
    const irATabla = () =>
      setTimeout(() => {
        const el = document.getElementById('clientes')
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    const abrir = (id: string, item: string | null = null, responder = false) => set({ dr: 'case', sel: id, item, replying: responder, reply: '', errReply: false, full: false })

    const decidir = (accion: DecisionCierre['accion']) => {
      if (!det || !det.caso.tiene || hecho) return
      const texto = (s.reply || '').trim()
      if (accion === 'responder' && !texto) {
        set({ errReply: true, replying: true })
        return
      }
      const fam = det.fila
      const en = Date.now()
      // Si el caso es una pregunta abierta, la decisión es su respuesta (la ven Tickets, Operación, SLA y el BPO);
      // si no, queda como decisión sobre el cierre de la familia.
      const sigSes: SesionCierre = abierta
        ? { ...ses, respuestas: { ...ses.respuestas, [codigo]: { texto: '', personaId: USUARIO_ID, en } } }
        : { ...ses, decisiones: { ...ses.decisiones, [fam.familiaId]: { accion, codigo, personaId: USUARIO_ID, en } } }
      const vuelve = fam.estado !== 'proc' && filaConSesion(fam, sigSes).estado === 'proc'
      const consecuencia = vuelve ? 'El cierre vuelve a En proceso.' : abierta ? 'La familia tiene otra pregunta abierta.' : 'varenne lo revisa en la próxima corrida.'
      const titulo =
        accion === 'enviar'
          ? `Pregunta enviada al canal de ${fam.nombre} en Mensajes`
          : accion === 'cliente'
            ? `${fam.nombre} · confirmado por el cliente`
            : accion === 'confirmar'
              ? `${fam.nombre} · confirmado`
              : `Respuesta enviada a varenne · ${codigo}`
      const detalleAviso = accion === 'enviar' ? `El caso espera la respuesta de la familia. ${consecuencia}` : consecuencia
      if (abierta) {
        RESPUESTAS_PREGUNTAS.hacer(codigo, { texto: respuestaDeDecision(accion, texto), personaId: USUARIO_ID, en }, titulo, {
          detalle: detalleAviso,
          textoDeshecho: `Respuesta retirada · ${codigo} vuelve a esperar tu respuesta`,
        })
      } else {
        DECISIONES_CIERRE.hacer(fam.familiaId, { accion, codigo, personaId: USUARIO_ID, en, ...(accion === 'responder' ? { texto } : {}) }, titulo, {
          detalle: detalleAviso,
          textoDeshecho: `Decisión retirada · ${fam.nombre} vuelve a requerir tu acción`,
        })
      }
      set({ dr: null, item: null, full: false, replying: false, reply: '', errReply: false })
    }
    const retirar = () => {
      if (!det) return
      if (respuesta) RESPUESTAS_PREGUNTAS.hacer(codigo, undefined, `Respuesta retirada · ${codigo}`, { detalle: 'Vuelve a esperar tu respuesta.' })
      else if (decision) DECISIONES_CIERRE.hacer(det.fila.familiaId, undefined, `Decisión retirada · ${det.fila.nombre}`, { detalle: 'El caso vuelve a requerir tu acción.' })
    }
    const casoVista =
      det && respuesta
        ? {
            ...det.caso,
            preguntaChip: ESTADO_RESPONDIDA,
            preguntaChipCls: 'c-proc',
            preguntaTexto: `${det.caso.preguntaTexto.replace(/ Si no responde: .*$/, '')} Tu respuesta: ${respuesta.texto}`,
            qb: 'qb-resp',
          }
        : (det?.caso ?? {})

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
        (nRevisa > 0
          ? `${nRevisa} ${nRevisa === 1 ? 'respondida, varenne la revisa' : 'respondidas, varenne las revisa'}`
          : nResp > 0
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
      sel: det ? { label: ETIQUETA_ESTADO[det.fila.estado], chipCls: det.fila.chip, case: casoVista, accounts: det.cuentasTotal, aum: det.cuentasPatrimonio, prices: det.precios, noText: det.textoSinCaso } : { case: {} },
      replying: s.replying && !hecho,
      reply: s.reply,
      errReply: !!s.errReply,
      replyLabel: s.replying ? 'Cerrar respuesta' : 'Responder con información',
      onReply: (e: { target: { value: string } }) => set({ reply: e.target.value, errReply: false }),
      toggleReply: () => set({ replying: !s.replying, errReply: false }),
      sendReply: () => decidir('responder'),
      confirmSel: () => decidir('confirmar'),
      confirmClient: () => decidir('cliente'),
      sendClient: () => decidir('enviar'),
      hecho,
      puedeDecidir: !!det?.caso.tiene && !hecho,
      hechoTexto: respuesta ? `Tú respondiste ${codigo} · ${cuando(respuesta.en)}` : decision ? `${textoDecision(decision)} · ${cuando(decision.en)}` : '',
      hechoDetalle: respuesta ? respuesta.texto : (decision?.texto ?? ''),
      retirar,
      retirarLabel: respuesta ? 'Retirar la respuesta' : 'Retirar la decisión',
    }
  }
}

export default Component
