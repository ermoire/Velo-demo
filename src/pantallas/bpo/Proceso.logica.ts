// @ts-nocheck
// Proceso del día · estado de la interfaz. Las cifras salen de ./Proceso.datos (la firma activa) con lo que el equipo
// hizo en la sesión, que llega por props: resoluciones de casos (RESOLUCIONES_CASO), solicitudes a la familia
// (SOLICITUDES_FAMILIA) y el envío a valorización (ENVIOS_VALORIZACION). Cada acción escribe con «Deshacer».
import { DCLogic } from '@/comp/dc'
import { ENVIOS_VALORIZACION, RESOLUCIONES_CASO, SOLICITUDES_FAMILIA, haceCuanto } from '@/comp/sesion'
import { claveGlobal } from '@/datos/firmas'
import { rotuloResolucion } from '@/datos/cola-sesion'
import * as D from './Proceso.datos'
import { cartolasConSesion } from './Proceso.cartolas'
import { DATOS } from '@/varenne/lectura'

const NOMBRE_PASO = [
  '',
  'Ingesta y completitud',
  'Coherencia automática',
  'Casuísticas',
  'Pase a valorización',
]
const LBL_SIGUIENTE = [
  '',
  'Continuar a coherencia',
  'Resolver casuísticas',
  'Ir al pase a valorización',
]
const NUEVA_EQUIV = {
  t: 'Crea una equivalencia.',
  d: 'La glosa del custodio no tiene regla vigente: homologarla evita que se repita en las próximas cargas.',
  btn: 'Proponer homologación',
  href: '/bpo/equivalencias#nueva',
}

class Component extends DCLogic {
  cpVals() {
    const st = Object.assign(
      { tab: 'res', pf: 'all', open: false, sel: null, full: false, flow: false },
      this.state.cp || {},
    )
    const set = (p) => this.setState({ cp: Object.assign({}, st, p) })
    const T = [
      ['res', 'Por resolver'],
      ['esp', 'Esperando a otros'],
      ['lib', 'Liberadas'],
    ]
    const P = this.props
    const todas = cartolasConSesion(DATOS, D.FILAS_CARTOLA, {
      res: P.resol || {},
      cartolas: P.cartolas || {},
      envio: P.envio,
      publicado: P.publicado,
      enviadas: P.enviadas || [],
      ahora: P.ahora,
      sesion: D.SESION,
    })
    const enTab = todas.filter((r) => r.tab === st.tab)
    const turnoDe = (cuentaDia) => D.casosCon(this.props.resol || {}).filter((c) => c.cuentaDia === cuentaDia && c.turno)
    const rows = enTab
      .filter((r) => st.pf === 'all' || r.pr === st.pf)
      .map((r, idx) => {
        const pipeLbl = r.pipe
          .map(
            (d, i) =>
              ['recibida', 'validada', 'homologada', 'cuadrada', 'valorizada', 'liberada'][i] +
              ' ' +
              ({
                ok: 'lista',
                warn: 'con alerta',
                err: 'bloqueada',
                run: 'en curso',
                '': 'pendiente',
              }[d] ?? 'pendiente'),
          )
          .join(', ')
        return Object.assign({}, r, {
          p: r.tab === 'lib' ? '—' : idx + 1,
          pCls: r.pr === 1 && r.tab !== 'lib' ? 'p1' : '',
          selCls: st.open && st.sel === r.id ? 'sel' : '',
          pipeLbl,
          pick: () => {
            // Por resolver con casos del equipo: abre el primero en el panel del caso; si no, la cartola.
            const cs = r.tab === 'res' ? turnoDe(r.id) : []
            if (cs.length) {
              this.setState({ open: true, kind: 'case', sel: cs[0].id, dtab: 'jus', full: false, jd: null })
              return
            }
            set({ open: true, sel: r.id })
          },
        })
      })
    const k = rows.findIndex((r) => r.id === st.sel)
    const nx = rows[k + 1]
    return {
      cpTabs: T.map((t) => ({
        lbl: t[1],
        n: todas.filter((r) => r.tab === t[0]).length,
        on: st.tab === t[0],
        pick: () => set({ tab: t[0] }),
      })),
      cpRows: rows,
      cpConCasos: todas.filter((r) => r.tab !== 'lib').length,
      cpPf: [
        [1, 'Prioridad 1'],
        [2, 'Prioridad 2'],
        [3, 'Prioridad 3'],
        ['all', 'Todas las cartolas'],
      ].map((x) => ({
          lbl: x[1],
          n: x[0] === 'all' ? enTab.length : enTab.filter((r) => r.pr === x[0]).length,
          on: String(st.pf === x[0]),
          pick: () => set({ pf: x[0] }),
        })),
      cpNone: rows.length === 0,
      cpFoot:
        rows.length +
        (st.pf === 'all' ? '' : ' de ' + enTab.length) +
        ' cartolas' +
        (st.pf === 'all' ? '' : ' · prioridad ' + st.pf) +
        ' · ordenadas por prioridad · clic para ver cómo se explica cada diferencia',
      cpFlow: st.flow,
      cpFlowOpen: String(st.flow),
      cpToggleFlow: () => set({ flow: !st.flow }),
      cpOpen: st.open,
      cpFull: st.full,
      cpDrCls: st.full ? 'full' : '',
      cpCid: st.sel || (todas[0] || {}).id,
      cpToggleFull: () => set({ full: !st.full }),
      cpClose: () => set({ open: false, full: false }),
      cpNext: nx ? () => set({ sel: nx.id, open: true }) : null,
      cpNextLbl: nx ? 'Siguiente cartola · ' + nx.acc + ' · quedan ' + (rows.length - k - 1) : '',
      cpNextTip: nx ? nx.cli + ' · vence ' + nx.v : '',
    }
  }
  renderVals() {
    const st = Object.assign(
      {
        step: 3,
        cap: 'comp',
        ct: 'all',
        open: false,
        kind: 'case',
        sel: (D.CASOS[0] || {}).id || null,
        msg: null,
        opt: {},
        edst: {},
        bk: 'all',
        full: false,
        view: 'case',
        dtab: 'jus',
        jd: null,
      },
      this.state || {},
    )
    const P = this.props
    const res = P.resol || {}
    const solic = P.solic || {}
    const envio = P.envio
    const ahora = P.ahora || Date.now()
    const KG = (codigo) => claveGlobal(D.FIRMA_ID, codigo)
    const CASOS = D.casosCon(res)
    const POR_RESOLVER = CASOS.filter((c) => c.turno).length
    const ESPERANDO = CASOS.filter((c) => !c.turno && c.estado !== 'resuelto').length
    const RESUELTOS = CASOS.filter((c) => c.estado === 'resuelto').length
    const PASES = D.pasesCon(res)
    const BUCKETS = D.bucketsCon(PASES)
    const PASAN = PASES.filter((p) => p.b !== 'no').length
    const NO_PASAN = PASES.length - PASAN
    const yaSol = (id) => solic[KG(id)]
    const solicitar = (msg) => {
      SOLICITUDES_FAMILIA.hacer(
        KG(msg.id),
        { texto: msg.body, personaId: D.SESION, en: Date.now() },
        'Solicitud publicada a ' + msg.cli + ' · ' + msg.id,
        { detalle: 'Llega a su vista de cierre; el caso queda esperando su respuesta.' },
      )
    }
    const open = (id) => () =>
      this.setState({ open: true, kind: 'case', sel: id, dtab: 'jus', jd: null })
    const openMsg = (id) => () => this.setState({ open: true, kind: 'msg', msg: id })

    /* paso 1 */
    const steps = [
      {
        n: 1,
        t: NOMBRE_PASO[1],
        s:
          D.COMPLETAS +
          ' de ' +
          D.TOTAL_CARTOLAS +
          ' cartolas completas' +
          (D.INCOMPLETAS_POR_SOLICITAR
            ? ' · ' + D.INCOMPLETAS_POR_SOLICITAR + ' por solicitar'
            : '') +
          ' · abre Flujo de ingesta ↗',
        cls: st.step > 1 ? 'done' : '',
      },
      {
        n: 3,
        t: NOMBRE_PASO[3],
        s: POR_RESOLVER ? POR_RESOLVER + ' por resolver' : 'todas resueltas',
        cls: st.step > 3 ? 'done' : POR_RESOLVER ? 'warn' : 'done',
      },
      {
        n: 4,
        t: NOMBRE_PASO[4],
        s: envio ? envio.cartolas.length + ' enviadas a valorización' : PASAN + ' de ' + D.TOTAL_CARTOLAS + ' cartolas listas',
        cls: envio ? 'done' : '',
      },
    ].map((s) => ({
      ...s,
      dn: s.n === 1 ? 1 : s.n - 1,
      isLink: s.n === 1,
      notLink: s.n !== 1,
      href: '/bpo/flujo',
      hint: 'Abre Flujo de ingesta',
      goLink: () => {
        try {
          window.sessionStorage.setItem('vk-go', '')
        } catch (e) {}
      },
      cur: st.step === s.n ? 'step' : 'false',
      pick: () => {
        if (s.n === 1) {
          window.location.href = import.meta.env.BASE_URL + 'bpo/flujo'
          return
        }
        this.setState({ step: s.n })
      },
    }))
    const HERO = [
      '',
      D.COMPLETAS +
        ' de ' +
        D.TOTAL_CARTOLAS +
        ' cartolas llegaron completas.' +
        (D.SIN_CONCILIAR.length
          ? ' Falta recibir: ' +
            D.SIN_CONCILIAR.map((x) => 'movimientos de ' + x.custodio + ' (' + x.cli + ')').join(
              ', ',
            ) +
            '.'
          : ''),
      'varenne revisó las ' +
        D.COMPLETAS +
        ' cartolas completas: ' +
        POR_RESOLVER +
        ' casos necesitan a una persona y ' +
        ESPERANDO +
        ' esperan a otros.',
      POR_RESOLVER
        ? 'Quedan ' +
          POR_RESOLVER +
          ' casos por resolver y ' +
          ESPERANDO +
          ' esperando a otros.' +
          (RESUELTOS ? ' Hoy resolviste ' + RESUELTOS + '.' : '')
        : 'No quedan casos por resolver. Revisa el pase a valorización.',
      PASAN +
        ' de ' +
        D.TOTAL_CARTOLAS +
        ' cartolas pasan a valorización. ' +
        NO_PASAN +
        ' todavía no.',
    ]
    const BAR = [
      '',
      D.COMPLETAS + ' cartolas completas pasan · ' + D.INCOMPLETAS_FILAS.length + ' esperan datos',
      POR_RESOLVER + ' casos a resolver · ' + ESPERANDO + ' esperando a otros',
      POR_RESOLVER + ' de ' + CASOS.length + ' casos por resolver · ' + D.ROTULO,
      PASAN + ' pasan · ' + NO_PASAN + ' esperan · ' + D.ROTULO,
    ]
    const caps = [
      ['comp', 'Por componente'],
      ['cli', 'Por familia'],
      ['cart', 'Por cartola'],
    ].map((c) => ({ lbl: c[1], on: st.cap === c[0], pick: () => this.setState({ cap: c[0] }) }))
    const reqs = D.SOLICITUDES.map((r) => ({
      id: r.id,
      t: r.t,
      d: r.lead,
      st: r.st,
      sc: r.sc,
      ...(yaSol(r.id)
        ? { st: 'Solicitada · ' + haceCuanto(yaSol(r.id).en, ahora), sc: 'run', d: 'Tú la publicaste en la vista de cierre de ' + r.cli + ' · ' + r.lead }
        : {}),
      can: r.canSend && !yaSol(r.id),
      ask: () => solicitar(r),
      open: openMsg(r.id),
    }))

    /* paso 3 · casos */
    const ctypes = [{ id: 'all', t: 'Todas', s: 'ordenadas por prioridad', c: String(CASOS.length) }]
      .concat(D.CLASES.map((c) => ({ id: c.id, t: c.t, s: c.s, c: String(c.n) })))
      .map((t) => ({
        ...t,
        on: st.ct === t.id,
        pick: () => this.setState({ ct: t.id }),
      }))
    const ctT = st.ct === 'all' ? 'Todas las casuísticas' : st.ct
    const ordenados = CASOS.slice().sort(
      (a, b) =>
        Number(!a.turno) - Number(!b.turno) ||
        a.pr - b.pr ||
        (a.vence < b.vence ? -1 : a.vence > b.vence ? 1 : 0),
    )
    const cases = ordenados.filter((c) => st.ct === 'all' || c.clase === st.ct).map((c) => ({
      ...c,
      pr: String(c.pr),
      pCls: c.pr === 1 && c.turno ? 'p1' : '',
      v: c.vence,
      vSub: 'prioridad ' + c.pr,
      vCls: c.pr === 1 && c.turno ? 'neg' : '',
      certL: c.cert,
      stL: c.st,
      selCls: st.open && st.kind === 'case' && st.sel === c.id ? 'sel' : '',
      open: open(c.id),
    }))
    const first = ordenados.find((c) => c.turno) || ordenados[0]
    const nxK = first
    const nx = nxK
      ? {
          title: nxK.title,
          why: nxK.cli + ', ' + nxK.clase.toLowerCase() + ' · vence ' + nxK.vence,
          open: open(nxK.id),
        }
      : { title: '', why: '', open: () => {} }

    /* paso 4 */
    const buckets = BUCKETS.map((b) => ({
      ...b,
      on: st.bk === b.id,
      pick: () => this.setState({ bk: st.bk === b.id ? 'all' : b.id }),
    }))
    const bkRows = PASES.filter((r) => st.bk === 'all' || r.b === st.bk).map((r) =>
      envio && envio.cartolas.includes(r.id) ? { ...r, st: 'Enviada a valorización', sc: 'ok' } : r,
    )
    const bkTitle =
      st.bk === 'all' ? 'Qué pasó con cada cartola' : BUCKETS.find((b) => b.id === st.bk).k
    const vals = D.VALIDACIONES.map((v) => ({
      t: v.t,
      cli: v.cli,
      tr: v.tr,
      view: 'Cierre',
      sc: yaSol(v.id) ? 'run' : v.sc,
      st: yaSol(v.id) ? 'Solicitada · ' + haceCuanto(yaSol(v.id).en, ahora) : v.st,
      open: openMsg(v.id),
    }))

    /* panel del caso */
    const k0 = D.detalleCaso(st.sel, res) || D.detalleCaso((CASOS[0] || {}).id, res)
    const r0 = k0 ? res[k0.id] : null
    const o = st.opt[k0?.id] || 'corr'
    const eDst = st.edst[k0?.id] || (k0 ? k0.esc.dst : 'sup')
    const clsTy = (k0 && (st.jcls || {})[k0.id]) || (k0 ? k0.ty : '')
    const causas = k0 ? (clsTy === k0.ty ? k0.causas : D.causasDeClase(clsTy)) : []
    const jdft = k0
      ? { t: causas[0], d: '', e: k0.ev + ' · ' + k0.evm }
      : { t: '', d: '', e: '' }
    const jd =
      st.jd && k0 && st.jd.id === k0.id ? st.jd : Object.assign({ id: k0 ? k0.id : '' }, jdft)
    const setJd = (p) => this.setState({ jd: Object.assign({}, jd, p) })
    const setOpt = (v) => this.setState({ opt: Object.assign({}, st.opt, { [k0.id]: v }) })
    const OP = [
      ['corr', 'Justificar', 'Explica la diferencia; queda con tu nombre y su evidencia'],
      ['task', 'Crear tarea interna', 'En ClickUp, con evidencia y responsable'],
      ['esc', 'Escalar', 'A la familia o al supervisor, según el caso'],
    ]
    const opts = OP.filter((x) => x[0] !== 'apr').map((x) => ({
      t: x[1],
      s: x[2],
      on: o === x[0],
      pick: () => setOpt(x[0]),
    }))
    const hermanos = k0 && k0.cuentaDia ? D.hermanosDe(k0.cuentaDia) : []
    const siblings = hermanos.map((h) => ({
      t: h.titulo.replace(/\.$/, ''),
      on: String(k0 && h.codigo === k0.id),
      dot: h.estado === 'resuelto' || (res[h.codigo] && res[h.codigo].modo === 'justificado') ? 'ok' : res[h.codigo] ? 'wa' : '',
      go: () => this.setState({ sel: h.codigo, jd: null }),
    }))
    const addL =
      o === 'task'
        ? 'Crear tarea en ClickUp'
        : o === 'esc'
          ? {
              cli: 'Escalar a la familia',
              sup: 'Escalar a supervisor',
              both: 'Escalar a supervisor y familia',
            }[eDst]
          : 'Agregar justificación'
    const jc = k0
      ? {
          tJus: String(st.dtab === 'jus'),
          tDet: String(st.dtab === 'det'),
          isJus: st.dtab === 'jus',
          isDet: st.dtab === 'det',
          footCase: false,
          showEsc: o !== 'esc',
          escBtnL: 'Escalar',
          goEsc: () => setOpt('esc'),
          goJus: () => this.setState({ dtab: 'jus' }),
          goDet: () => this.setState({ dtab: 'det' }),
          concept: k0.amtConcept,
          amt: k0.amt,
          types: causas.map((t) => ({
            l: t,
            on: String((causas.indexOf(jd.t) >= 0 ? jd.t : causas[0]) === t),
            pick: () => setJd({ t }),
          })),
          cls: clsTy,
          clsSub:
            clsTy === k0.ty
              ? 'clasificado por varenne al detectar el caso'
              : 'reclasificado por ti (varenne lo había clasificado como ' +
                k0.ty.toLowerCase() +
                ')',
          clsOpen: !!st.jclsOpen,
          clsBtn: st.jclsOpen ? 'Listo' : 'Cambiar clasificación',
          togCls: () => this.setState({ jclsOpen: !st.jclsOpen }),
          clsOpts: D.CLASES.map((c) => ({
            l: c.t,
            on: String(clsTy === c.id),
            pick: () =>
              this.setState({
                jcls: Object.assign({}, st.jcls || {}, { [k0.id]: c.id }),
                jclsOpen: false,
                jd: Object.assign({}, jd, {
                  t: (c.id === k0.ty ? k0.causas : D.causasDeClase(c.id))[0],
                }),
              }),
          })),
          showNew: o === 'corr' && k0.mapeo,
          nw: Object.assign({}, NUEVA_EQUIV, {
            go: () => {
              try {
                window.sessionStorage.setItem(
                  'vk-eq-new',
                  JSON.stringify({
                    caseRef: k0.cart + ' · ' + k0.title.replace(/\.$/, ''),
                    ty: 'transaction_type',
                    cus: k0.custodio,
                    key: k0.key,
                    desc: k0.key,
                    dst: '',
                    ev: k0.ev + ' · ' + k0.evm,
                    mot: 'Resuelve el caso ' + k0.id + ' (' + k0.cli + ')',
                  }),
                )
              } catch (e) {}
            },
          }),
          d: jd.d,
          e: jd.e,
          setD: (ev) => setJd({ d: ev && ev.target ? ev.target.value : ev }),
          setE: (ev) => setJd({ e: ev && ev.target ? ev.target.value : ev }),
          phD: 'Ej.: ' + String(k0.sug.startsWith('Sin propuesta') ? k0.title : k0.sug).replace(/\.$/, ''),
          useAi: () => setJd({ d: k0.sug.startsWith('Sin propuesta') ? '' : String(k0.sug).replace(/\.$/, '') }),
          showJus: o === 'corr',
          showCrea: false,
          fourN: false,
          oEsc: o === 'esc',
          eCli: o === 'esc' && (eDst === 'cli' || eDst === 'both'),
          eSup: o === 'esc' && (eDst === 'sup' || eDst === 'both'),
          eRec:
            'varenne recomienda escalar ' +
            { cli: 'a la familia', sup: 'al supervisor' }[k0.esc.dst] +
            ': ' +
            k0.esc.txt,
          eOver:
            eDst !== k0.esc.dst
              ? 'Cambiaste el destino recomendado: queda registrado en la trazabilidad.'
              : '',
          hasOver: eDst !== k0.esc.dst,
          eDsts: [
            ['cli', 'A la familia'],
            ['sup', 'Al supervisor'],
            ['both', 'A ambos'],
          ].map((x) => ({
            l: x[1] + (x[0] === k0.esc.dst ? ' · recomendado' : ''),
            on: String(eDst === x[0]),
            pick: () => this.setState({ edst: Object.assign({}, st.edst, { [k0.id]: x[0] }) }),
          })),
          es: jd.es != null ? jd.es : 'Necesito tu revisión: ' + k0.title,
          setEs: (ev) => setJd({ es: ev && ev.target ? ev.target.value : ev }),
          q: jd.q != null ? jd.q : k0.ask,
          tk: jd.tk != null ? jd.tk : k0.taskTxt,
          setQ: (ev) => setJd({ q: ev && ev.target ? ev.target.value : ev }),
          setTk: (ev) => setJd({ tk: ev && ev.target ? ev.target.value : ev }),
          addOff: o === 'corr' && !String(jd.d || '').trim(),
          addHint: o === 'corr' && !String(jd.d || '').trim() ? 'Escribe la descripción para justificar.' : '',
          addL,
          sibNote: '',
          add: () => {
            const just = o === 'corr'
            if (just && !String(jd.d || '').trim()) return
            const destino = { cli: 'familia', sup: 'supervisor', both: 'ambos' }[eDst]
            const texto =
              o === 'corr'
                ? String(jd.d).trim()
                : o === 'task'
                  ? String(jd.tk != null ? jd.tk : k0.taskTxt)
                  : eDst === 'cli'
                    ? String(jd.q != null ? jd.q : k0.ask)
                    : String(jd.es != null ? jd.es : 'Necesito tu revisión: ' + k0.title)
            const rec = {
              modo: o === 'corr' ? 'justificado' : o === 'task' ? 'tarea' : 'escalado',
              ...(o === 'esc' ? { destino } : {}),
              clase: clsTy,
              causa: causas.indexOf(jd.t) >= 0 ? jd.t : causas[0],
              texto,
              evidencia: String(jd.e || ''),
              personaId: D.SESION,
              en: Date.now(),
            }
            const txt =
              o === 'corr'
                ? 'Caso justificado · ' + k0.id
                : o === 'task'
                  ? 'Tarea creada en ClickUp · ' + k0.id
                  : rotuloResolucion(rec) + ' · ' + k0.id
            RESOLUCIONES_CASO.hacer(KG(k0.id), rec, txt, { detalle: k0.title })
            this.setState({ jd: null })
          },
          done: !!r0,
          doneLbl: r0 ? rotuloResolucion(r0) : '',
          doneBy: r0 ? 'Tú · ' + haceCuanto(r0.en, ahora) : '',
          doneT: r0 ? r0.clase + ' · ' + r0.causa : '',
          doneD: r0 ? r0.texto : '',
          doneE: r0 ? r0.evidencia : '',
          undo: () => r0 && RESOLUCIONES_CASO.hacer(KG(k0.id), undefined, 'Resolución retirada · ' + k0.id, { detalle: k0.title }),
          verOriginal: () => {
            if (!k0.cuentaDia) return
            this.setState({ open: false, full: false, cp: Object.assign({}, this.state.cp || {}, { open: true, sel: k0.cuentaDia }) })
          },
          multi: siblings.length > 1,
          siblings,
        }
      : {}
    const k = k0
      ? {
          ...k0,
          hasSib: false,
          sibN: '',
          sibTxt: '',
          four: false,
          imp: k0.impl,
          isCrea: false,
          form: [],
          alts: [],
          inc: k0.inc,
          hist: k0.hist,
        }
      : {}
    const idxCaso = Math.max(
      0,
      cases.findIndex((c) => c.id === (k0 && k0.id)),
    )
    const nav = {
      i: String(idxCaso + 1),
      n: String(cases.length),
      prev: () =>
        this.setState({ sel: cases[(idxCaso - 1 + cases.length) % cases.length].id, jd: null }),
      next: () => this.setState({ sel: cases[(idxCaso + 1) % cases.length].id, jd: null }),
      prevTip: 'Anterior: ' + (cases[(idxCaso - 1 + cases.length) % cases.length] || {}).title,
      nextTip: 'Siguiente: ' + (cases[(idxCaso + 1) % cases.length] || {}).title,
    }

    /* panel del mensaje a la familia */
    const m0 = D.MENSAJES[st.msg] || D.SOLICITUDES[0] || D.VALIDACIONES[0]
    const sm = m0 ? yaSol(m0.id) : null
    const m = m0
      ? {
          ...m0,
          canSend: m0.canSend && !sm,
          sent: !!sm,
          sentTxt: sm ? 'Publicada en la vista de cierre de ' + m0.cli + ' · Tú · ' + haceCuanto(sm.en, ahora) : '',
          hist: sm ? m0.hist.concat([{ t: 'Tú: publicaste la solicitud a ' + m0.cli, at: haceCuanto(sm.en, ahora) }]) : m0.hist,
        }
      : { fields: [], hist: [] }
    const pn =
      st.kind === 'case' && k0
        ? {
            chip: k0.sc === 'ok' ? 'chip-ok' : k0.sc === 'err' ? 'chip-err' : 'chip-info',
            st: k0.st,
            eyebrow: k0.ty + ' · cuenta ' + k0.cart + ' · ' + k0.cli,
            title: k0.title,
          }
        : {
            chip: m0 && m0.canSend ? 'chip-warn' : 'chip-info',
            st: sm ? 'Solicitada' : m0 ? m0.st : '',
            eyebrow: 'Mensaje a la familia · ' + (m0 ? m0.cli : '') + ' · vista de cierre',
            title: m0 ? m0.t : '',
          }

    const cpv = this.cpVals()
    return {
      ...cpv,
      recF: D.RECEPCION,
      steps,
      stepD: String(st.step === 1 ? 1 : st.step - 1),
      step: st.step,
      metaTxt:
        D.ROTULO +
        ' · paso ' +
        (st.step === 1 ? 1 : st.step - 1) +
        ' de 3 · ' +
        D.TOTAL_FAMILIAS +
        ' familias, ' +
        D.TOTAL_CARTOLAS +
        ' cartolas',
      hero: HERO[st.step],
      s1: st.step === 1,
      s2: st.step === 2,
      s3: st.step === 3,
      s4: st.step === 4,
      caps,
      capComp: st.cap === 'comp',
      capCli: st.cap === 'cli',
      capCart: st.cap === 'cart',
      comps: D.COMPONENTES,
      cliRows: D.POR_FAMILIA,
      incRows: D.INCOMPLETAS_FILAS,
      incNote:
        D.INCOMPLETAS_FILAS.length +
        ' de ' +
        D.TOTAL_CARTOLAS +
        ' cartolas incompletas · las otras ' +
        D.COMPLETAS +
        ' pasan a coherencia.',
      reqs,
      autoRules: D.REGLAS_AUTO.map((r) => ({ ...r, hasCasc: false, casc: [] })),
      coherNote:
        'varenne revisó las ' +
        D.COMPLETAS +
        ' cartolas completas sin intervención. Aquí ves solo lo que cambió algo: reglas que se aplicaron solas y lo que pasa a casuísticas.',
      toCases: D.TIPOS_DE_CASO,
      go3: () => this.setState({ step: 3 }),
      ctypes,
      ctTitle: ctT,
      ctNote:
        'La certeza de varenne es una banda (alta, media o baja), no un porcentaje · ' + D.ROTULO,
      cases,
      hasNext: !!nxK,
      nx,
      buckets,
      bkRows,
      bkTitle,
      vals,
      sinConciliar: D.SIN_CONCILIAR.map((x) => ({
        t: x.cli + ' no se puede declarar conciliada hoy:',
        d:
          ' falta el archivo de ' +
          x.archivo +
          ' de ' +
          x.custodio +
          '. Sus cartolas no pasan con saldo cero; entran cuando llegue el archivo.',
      })),
      passN: String(PASAN),
      hasPrev: st.step > 3,
      prevL: 'Volver a ' + NOMBRE_PASO[st.step - 1].toLowerCase(),
      prev: () => this.setState({ step: Math.max(3, st.step - 1) }),
      nextL:
        st.step === 4
          ? envio
            ? 'Enviadas a valorización'
            : 'Enviar ' + PASAN + ' cartolas a valorización'
          : LBL_SIGUIENTE[st.step],
      nextOff: st.step === 4 && (!!envio || PASAN === 0),
      sent: !!envio,
      sentTxt: envio ? envio.cartolas.length + ' cartolas enviadas a valorización · Tú · ' + haceCuanto(envio.en, ahora) + '.' : '',
      unsend: () =>
        envio && ENVIOS_VALORIZACION.hacer(D.FIRMA_ID, undefined, 'Envío a valorización retirado', { detalle: envio.cartolas.length + ' cartolas vuelven al pase' }),
      barTxt: BAR[st.step],
      next: () => {
        if (st.step < 4) return this.setState({ step: Math.max(3, st.step + 1) })
        if (envio || !PASAN) return
        const ids = PASES.filter((p) => p.b !== 'no').map((p) => p.id)
        ENVIOS_VALORIZACION.hacer(
          D.FIRMA_ID,
          { cartolas: ids, personaId: D.SESION, en: Date.now() },
          ids.length + ' cartolas enviadas a valorización',
          { detalle: 'La valorización es automática; las que faltan entran cuando se completen.' },
        )
      },
      jc,
      open: st.open,
      pCase: st.kind === 'case',
      pMsg: st.kind === 'msg',
      pn,
      k,
      opts,
      oTask: o === 'task',
      m,
      sendMsg: () => m0 && solicitar(m0),
      unsendMsg: () => m0 && sm && SOLICITUDES_FAMILIA.hacer(KG(m0.id), undefined, 'Solicitud retirada · ' + m0.id),
      nav,
      vCase: st.view === 'case',
      vCart: st.view === 'cart',
      vCaseS: String(st.view === 'case'),
      vCartS: String(st.view === 'cart'),
      goCaseV: () => this.setState({ view: 'case' }),
      goCartV: () => this.setState({ view: 'cart' }),
      nCases: String(POR_RESOLVER + ESPERANDO),
      nCarts: String(cpv.cpConCasos),
      vHint:
        st.view === 'case'
          ? 'Resuelves cada caso aquí, con su evidencia, su propuesta y su trazabilidad.'
          : 'Cada cartola con su flujo y su estado, incluidas las que esperan archivos o a otras personas.',
      rotulo: D.ROTULO,
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false }),
    }
  }
}

export default Component
