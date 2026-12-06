// @ts-nocheck
// QA · lógica de la vista. Controles y excepciones de las 4 firmas (./QA.universo), filtrados por el cliente elegido
// (selector compartido del BPO): «Todos los clientes» muestra el bosque (una columna y un resumen por cliente) y al
// elegir uno se ve ese cliente. Las decisiones (corregir, aceptar con justificación, escalar, reabrir; una o todas las
// abiertas del filtro) se guardan en la sesión (DECISIONES_QA) con «Deshacer»; las recibe por props desde QA.tsx.
import { DCLogic } from '@/comp/dc'
import { DECISIONES_QA, haceCuanto } from '@/comp/sesion'
import { FIRMAS, nombreFirma } from '@/datos/firmas'
import { TODAS, firmasVisibles } from '@/datos/cliente-bpo'
import { ANALISTA_ID } from '@/datos/vistas-bpo'
import { nombrePersona } from '@/varenne/lectura'
import { fecha, numero } from '@/varenne/formato'
import { ENCABEZADOS, NOMBRE_PESTANA, ENTRADA } from './QA.datos'
import { ABIERTAS, PESTANAS, decidirVarias, excepciones, qaDe, resumenQA } from './QA.universo'

const SS = {
  open: ['Abierta', 'c-err', 'retiene la cartola'],
  esc: ['Esperando aprobación', 'c-resp', 'del Head del BPO'],
  jus: ['Aceptada con justificación', 'c-wait', ''],
  fix: ['Corregida', 'c-ok', 'se recalcula'],
  ok: ['Resuelta', 'c-ok', 'dentro del umbral'],
}
const GRUPOS = { open: ABIERTAS, jus: ['jus'], done: ['fix', 'ok'], all: null }
const ORDEN = { open: 0, esc: 1, jus: 2, fix: 3, ok: 4 }
const RECALCULA = {
  pre: 'la valorización y las rentabilidades',
  ren: 'la serie de rentabilidad',
  pos: 'la valorización',
}
const n = (x) => numero(String(x))
const plural = (k, uno, varios) => n(k) + ' ' + (k === 1 ? uno : varios)

/** Línea del historial que deja una decisión de la sesión. */
function lineaDecision(dec, ahora) {
  const quien = nombrePersona(dec.personaId)
  const t = {
    jus: 'Aceptada con justificación por ' + quien + (dec.motivo ? ': «' + dec.motivo + '»' : ''),
    fix: 'Corregida y enviada a recalcular por ' + quien,
    esc: 'Escalada al Head del BPO por ' + quien,
    open: 'Reabierta por ' + quien,
  }[dec.estado]
  return { t, at: haceCuanto(dec.en, ahora) }
}

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      {
        tab: 'pre',
        sf: 'open',
        ctl: null,
        open: false,
        sel: null,
        full: false,
        jus: false,
        mot: '',
        lote: false,
        motLote: '',
        note: null,
      },
      this.state || {},
    )
    const P = this.props || {}
    const dec = P.decisiones || {}
    const aj = P.ajustes || {}
    const ahora = P.ahora || Date.now()
    const cliente = P.cliente || TODAS
    const todas = cliente === TODAS
    const fids = firmasVisibles(cliente)
    const set = (o) => this.setState(o)
    const val = (e) => (e && e.target ? e.target.value : e)
    const tab = st.tab
    const Q0 = qaDe(fids[0])
    const C = Q0.controles
    const cmap = {}
    Object.keys(C).forEach((k) =>
      C[k].forEach((c) => {
        cmap[c.id] = c
      }),
    )
    const X = {}
    PESTANAS.forEach((t) => {
      X[t] = excepciones(fids, t, dec, aj)
    })
    const abierta = (x) => ABIERTAS.indexOf(x.estado) >= 0
    const openN = (k) => X[k].filter(abierta).length
    const all = X[tab]
    const inCtl = all.filter((x) => !st.ctl || x.ctl === st.ctl)
    const visibles = inCtl
      .filter((x) => !GRUPOS[st.sf] || GRUPOS[st.sf].indexOf(x.estado) >= 0)
      .map((x, i) => ({ x, i }))
      .sort((p, q) => ORDEN[p.x.estado] - ORDEN[q.x.estado] || p.i - q.i)
      .map(({ x }) => x)
    const subEstado = (x) => {
      if (x.estado === 'jus') {
        if (x.decision) return 'por ' + nombrePersona(x.decision.personaId) + ' · ' + haceCuanto(x.decision.en, ahora)
        return x.stSub || 'por ' + (x.by || '')
      }
      if (x.estado === 'fix' && x.ajuste) return 'ajuste aprobado en Precios'
      if (x.decision) return SS[x.estado][2] + ' · ' + haceCuanto(x.decision.en, ahora)
      return x.stSub || SS[x.estado][2]
    }
    const rows = visibles.map((x) => {
      const S = SS[x.estado]
      return Object.assign({}, x, {
        key: x.gid,
        ctlN: cmap[x.ctl].name,
        stLbl: S[0],
        stCls: S[1],
        stSub: subEstado(x),
        imp: String(x.carts.length),
        eCls: x.estado === 'ok' || x.estado === 'fix' ? '' : 'neg',
        selCls: st.open && st.sel === x.gid ? 'sel' : '',
        open: () => set({ open: true, sel: x.gid, jus: false, mot: '' }),
      })
    })
    const ctls = C[tab].map((c) => {
      const op = all.filter((x) => x.ctl === c.id && abierta(x)).length
      const ran = fids.reduce((a, f) => a + (qaDe(f).controles[tab].find((y) => y.id === c.id)?.ran ?? 0), 0)
      return Object.assign({}, c, {
        n:
          n(ran) +
          ' revisados · ' +
          (op ? plural(op, 'excepción abierta', 'excepciones abiertas') : 'sin excepciones abiertas'),
        stLbl: op ? 'Con excepciones' : 'OK',
        stCls: op ? 'c-err' : 'c-ok',
        on: String(st.ctl === c.id),
        pick: () => set({ ctl: st.ctl === c.id ? null : c.id }),
      })
    })
    const retained = {}
    all.filter(abierta).forEach((x) =>
      x.carts.forEach((c) => {
        retained[x.firmaId + '/' + c[0]] = 1
      }),
    )
    const nRet = Object.keys(retained).length
    const nOpen = openN(tab)
    const nJus = all.filter((x) => x.estado === 'jus').length
    const ran = fids.reduce((a, f) => a + qaDe(f).controles[tab].reduce((b, c) => b + c.ran, 0), 0)
    const carteras = fids.reduce((a, f) => a + qaDe(f).carteras, 0)
    const corrida = todas ? FIRMAS.length + ' corridas del corte' : 'corrida ' + Q0.corrida
    const tiles = [
      {
        k: 'Controles ejecutados',
        v: n(ran),
        s: C[tab].length + ' controles · ' + corrida,
        sq: 'none',
      },
      {
        k: 'Excepciones abiertas',
        v: n(nOpen),
        s: nOpen ? 'retienen la liberación' : 'nada retiene la liberación',
        sq: nOpen ? 'err' : 'ok',
      },
      {
        k: 'Aceptadas con justificación',
        v: n(nJus),
        s: 'quedan en la cartola y se auditan',
        sq: nJus ? 'wait' : 'none',
      },
      {
        k: 'Cartolas retenidas',
        v: n(nRet),
        s: 'de ' + n(carteras) + ' carteras del corte',
        sq: nRet ? 'err' : 'ok',
      },
    ]
    const totOpen = openN('pre') + openN('ren') + openN('pos')
    const tabs = [
      ['pre', 'QA de precios'],
      ['ren', 'QA de rentabilidades'],
      ['pos', 'QA de posiciones'],
    ].map((t) => ({
      lbl: t[1],
      n: String(openN(t[0])),
      on: tab === t[0],
      pick: () => set({ tab: t[0], ctl: null, open: false, lote: false }),
    }))
    const sts = [
      ['open', 'Abiertas'],
      ['jus', 'Justificadas'],
      ['done', 'Resueltas'],
      ['all', 'Todas'],
    ].map((f) => ({
      lbl: f[1],
      n: String(inCtl.filter((x) => !GRUPOS[f[0]] || GRUPOS[f[0]].indexOf(x.estado) >= 0).length),
      on: String(st.sf === f[0]),
      pick: () => set({ sf: f[0], lote: false }),
    }))

    // Bosque: un resumen por cliente (solo con «Todos los clientes»). Clic elige ese cliente.
    const porCliente = todas
      ? FIRMAS.map((f) => {
          const r = resumenQA(f.id, dec, aj)
          const enTab = X[tab].filter((x) => x.firmaId === f.id)
          return {
            key: f.id,
            nombre: f.nombre,
            fam: plural(f.familias ?? 0, f.perimetro.singular, f.perimetro.plural),
            v: n(enTab.filter(abierta).length),
            s:
              plural(r.abiertas, 'abierta', 'abiertas') +
              ' en total · ' +
              plural(r.aceptadas, 'aceptada', 'aceptadas') +
              ' · ' +
              plural(r.retenidas, 'cartola retenida', 'cartolas retenidas'),
            sq: r.abiertas ? 'err' : 'ok',
            pick: () => P.elegirCliente && P.elegirCliente(f.id),
          }
        })
      : []

    // Aceptar en lote: todas las abiertas que muestra el filtro (pestaña, control y cliente).
    const abiertasVis = inCtl.filter(abierta)
    const motLote = String(st.motLote || '')
    const alcanceLote =
      (todas ? 'todos los clientes' : nombreFirma(fids[0])) +
      ' · QA de ' +
      NOMBRE_PESTANA[tab] +
      (st.ctl ? ' · ' + st.ctl : '')

    const x = all.find((y) => y.gid === st.sel) || all[0]
    const mot = String(st.mot || '')
    let d = null
    if (x) {
      const s = x.estado
      const S = SS[s]
      const c = cmap[x.ctl]
      const H0 = ENCABEZADOS[tab]
      const acts = []
      const decidir = (estado, texto, detalle, extra) =>
        DECISIONES_QA.hacer(
          x.gid,
          Object.assign({ estado, personaId: ANALISTA_ID, en: Date.now() }, extra || {}),
          texto,
          { detalle },
        )
      if (s === 'open' || s === 'esc') {
        acts.push({
          lbl: 'Corregir y recalcular',
          cls: 'btn-accent',
          off: false,
          go: () => {
            decidir('fix', 'Corrección enviada · ' + x.a, 'Se recalcula ' + RECALCULA[tab] + ' de las cartolas afectadas.')
            set({
              open: false,
              note: {
                t: x.a + ': corrección enviada.',
                d:
                  'Se recalcula ' +
                  RECALCULA[tab] +
                  ' de las cartolas afectadas y el control se vuelve a ejecutar.',
              },
            })
          },
        })
        acts.push({
          lbl: 'Aceptar con justificación',
          cls: 'btn-secondary',
          off: false,
          go: () => set({ jus: true }),
        })
        if (tab === 'pre' && x.precio)
          acts.push({
            lbl: 'Ajustar precio en Precios',
            cls: 'btn-secondary',
            off: false,
            go: () => {
              try {
                localStorage.setItem(
                  'vk-pr-goto',
                  JSON.stringify({
                    nemo: x.precio.nemo,
                    day: x.precio.dia,
                    id: x.id,
                    ctl: c.id,
                    ctlName: c.name.toLowerCase(),
                    res: 'fuera del umbral (' + x.e + ')',
                    run: Q0.corrida,
                    obs: x.precio.obs,
                    nv: '',
                  }),
                )
              } catch (e) {}
              window.location.href = import.meta.env.BASE_URL + 'bpo/precios'
            },
          })
        if (s !== 'esc')
          acts.push({
            lbl: 'Escalar',
            cls: 'btn-ghost',
            off: false,
            go: () => decidir('esc', 'Excepción escalada al Head del BPO', x.a + ' · ' + x.firma),
          })
      } else {
        acts.push({
          lbl: 'Reabrir',
          cls: 'btn-secondary',
          off: false,
          go: () => decidir('open', 'Excepción reabierta', x.a + ' · vuelve a retener la cartola'),
        })
        acts.push({ lbl: 'Cerrar', cls: 'btn-ghost', off: false, go: () => set({ open: false }) })
      }
      const hist = x.hist.slice()
      if (x.ajuste)
        hist.push({
          t: 'Ajuste de precio aprobado en Precios por ' + nombrePersona(x.ajuste.personaId),
          at: haceCuanto(x.ajuste.en, ahora),
        })
      if (x.decision) hist.push(lineaDecision(x.decision, ahora))
      d = {
        tag: c.id + ' · QA de ' + NOMBRE_PESTANA[tab] + ' · ' + x.firma,
        stLbl: S[0],
        stCls: S[1],
        ctl: c.id + ' · ' + c.name,
        title:
          (tab === 'pre'
            ? x.a
            : tab === 'ren'
              ? x.a + ' (' + x.aS.split(' · ')[0] + ')'
              : x.a + ' en ' + x.aS.split(' · ')[0]) +
          ': ' +
          c.name.toLowerCase() +
          ' (' +
          x.e +
          ').',
        meta: nombreFirma(x.firmaId) + ' · ' + x.aS + ' · ' + x.b + ' · ' + x.bS + ' · corrida ' + qaDe(x.firmaId).corrida,
        kv: [
          ['Cliente', nombreFirma(x.firmaId)],
          [H0[0][0], x.a],
          [H0[1][0], x.b + ' · ' + x.bS],
          [x.lbl ? x.lbl[0] : H0[2][0], x.c],
          [x.lbl ? x.lbl[1] : H0[3][0], x.d],
          [x.lbl ? x.lbl[2] : H0[4][0], x.e],
        ].map((k) => ({ k: k[0], v: k[1] })),
        rule: c.rule,
        th: c.th,
        res: s === 'ok' ? 'dentro del umbral' : s === 'fix' ? 'en recálculo' : 'fuera del umbral',
        why: x.why,
        carts: x.carts.map((k) => ({ k: k[0], v: k[1] })),
        hist,
        acts,
        foot:
          s === 'open'
            ? 'Mientras siga abierta, la cartola no se libera.'
            : 'La decisión queda registrada con quién, cuándo y por qué.',
      }
    }
    const heads = (todas ? [['Cliente', '']] : []).concat(ENCABEZADOS[tab]).map((h) => ({ t: h[0], c: h[1] }))
    const nombreAlcance = todas
      ? FIRMAS.length + ' clientes · ' + n(FIRMAS.reduce((a, f) => a + (f.familias ?? 0), 0)) + ' familias y clientes'
      : nombreFirma(fids[0])
    return {
      meta: 'Corte ' + fecha(Q0.corte) + ' · ' + nombreAlcance + ' · controles de calidad sobre precios, rentabilidades y posiciones antes de liberar',
      corrida: todas ? 'Corridas del ' + fecha(Q0.corte) : 'Corrida ' + Q0.corrida + ' · ' + Q0.horaCorrida,
      sum: totOpen
        ? plural(totOpen, 'excepción de QA retiene', 'excepciones de QA retienen') + ' cartolas del corte.'
        : 'Ninguna excepción de QA retiene cartolas del corte.',
      sumSub:
        'Precios ' +
        openN('pre') +
        ' · rentabilidades ' +
        openN('ren') +
        ' · posiciones ' +
        openN('pos') +
        (todas ? ', en ' + FIRMAS.length + ' clientes' : '') +
        '. Se corrige o se acepta con justificación; nada se libera con una excepción abierta.',
      tabs,
      tiles,
      todas,
      porCliente,
      tabName: NOMBRE_PESTANA[tab],
      ctlLead: ENTRADA[tab] + ' Clic en un control filtra las excepciones.',
      ctls,
      exLead: st.ctl
        ? 'Solo ' + st.ctl + ' · ' + cmap[st.ctl].name.toLowerCase()
        : 'Ordenadas por estado; clic en una fila abre el detalle.',
      sts,
      hasCtl: !!st.ctl,
      clearCtl: () => set({ ctl: null }),
      heads,
      cols:
        (todas ? 'minmax(0,0.8fr) ' : '') +
        'minmax(0,1.5fr) minmax(0,1.1fr) 120px 120px 130px minmax(0,1.3fr) 190px 80px',
      anchoTabla: todas ? '1360px' : '1240px',
      rows,
      none: rows.length === 0,
      note: st.note ? { has: true, t: st.note.t, d: st.note.d } : { has: false, t: '', d: '' },
      noteOff: () => set({ note: null }),
      // aceptar en lote
      loteN: abiertasVis.length,
      loteHay: abiertasVis.length > 1,
      loteLbl: 'Aceptar las ' + n(abiertasVis.length) + ' abiertas con justificación',
      loteOpen: st.lote && abiertasVis.length > 0,
      loteAlcance: plural(abiertasVis.length, 'excepción abierta', 'excepciones abiertas') + ' · ' + alcanceLote,
      loteOff: motLote.trim().length < 10,
      abrirLote: () => set({ lote: true, motLote: '' }),
      setMotLote: (e) => set({ motLote: val(e) }),
      cancelLote: () => set({ lote: false, motLote: '' }),
      doLote: () => {
        if (motLote.trim().length < 10 || abiertasVis.length === 0) return
        decidirVarias(
          abiertasVis.map((y) => y.gid),
          { estado: 'jus', motivo: motLote.trim(), personaId: ANALISTA_ID, en: Date.now() },
          plural(abiertasVis.length, 'excepción aceptada', 'excepciones aceptadas') + ' con justificación',
          alcanceLote,
        )
        set({ lote: false, motLote: '' })
      },
      open: st.open && !!x,
      d: d || { acts: [], kv: [], carts: [], hist: [] },
      jusOpen: st.jus,
      jusOff: mot.trim().length < 10,
      setMot: (e) => set({ mot: val(e) }),
      cancelJus: () => set({ jus: false, mot: '' }),
      doJus: () => {
        if (mot.trim().length < 10 || !x) return
        DECISIONES_QA.hacer(
          x.gid,
          { estado: 'jus', motivo: mot.trim(), personaId: ANALISTA_ID, en: Date.now() },
          'Excepción aceptada con justificación',
          { detalle: x.a + ' · ' + x.firma },
        )
        set({ jus: false, mot: '' })
      },
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => set({ full: !st.full }),
      close: () => set({ open: false, full: false, jus: false }),
    }
  }
}

export default Component
