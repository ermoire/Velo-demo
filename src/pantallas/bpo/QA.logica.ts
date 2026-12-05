// @ts-nocheck
// QA · lógica de la vista. Los datos salen de ./QA.datos (Quillay Patrimonial); aquí solo hay estado de la interfaz
// (pestaña, filtros, panel) y presentación. Las acciones (corregir, justificar, escalar, reabrir) cambiarían datos
// reales: no simulan éxito y responden con avisarAccion().
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { numero } from '@/varenne/formato'
import {
  CONTROLES,
  EXCEPCIONES,
  ENCABEZADOS,
  NOMBRE_PESTANA,
  ENTRADA,
  CORRIDA,
  HORA_CORRIDA,
  META,
  TOTAL_CARTERAS,
} from './QA.datos'

const SS = {
  open: ['Abierta', 'c-err', 'retiene la cartola'],
  jus: ['Aceptada con justificación', 'c-wait', ''],
  esc: ['Esperando aprobación', 'c-resp', 'del Head del BPO'],
  ok: ['Resuelta', 'c-ok', 'dentro del umbral'],
}
const ABIERTAS = ['open', 'esc']
const GRUPOS = { open: ABIERTAS, jus: ['jus'], done: ['ok'], all: null }
const ORDEN = { open: 0, esc: 1, jus: 2, ok: 3 }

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
      },
      this.state || {},
    )
    const set = (o) => this.setState(o)
    const val = (e) => (e && e.target ? e.target.value : e)
    const C = CONTROLES
    const X = EXCEPCIONES
    const H = ENCABEZADOS
    const cmap = {}
    Object.keys(C).forEach((k) =>
      C[k].forEach((c) => {
        cmap[c.id] = c
      }),
    )
    const stOf = (x) => x.base
    const openN = (k) => X[k].filter((x) => ABIERTAS.indexOf(stOf(x)) >= 0).length
    const tab = st.tab
    const all = X[tab]
    const inCtl = all.filter((x) => !st.ctl || x.ctl === st.ctl)
    const rows = inCtl
      .filter((x) => !GRUPOS[st.sf] || GRUPOS[st.sf].indexOf(stOf(x)) >= 0)
      .map((x, i) => ({ x, i }))
      .sort((p, q) => ORDEN[stOf(p.x)] - ORDEN[stOf(q.x)] || p.i - q.i)
      .map(({ x }) => {
        const s = stOf(x)
        const S = SS[s]
        return Object.assign({}, x, {
          ctlN: cmap[x.ctl].name,
          stLbl: S[0],
          stCls: S[1],
          stSub: x.stSub || (s === 'jus' ? 'por ' + (x.by || '') : S[2]),
          imp: String(x.carts.length),
          eCls: s === 'ok' ? '' : 'neg',
          selCls: st.open && st.sel === x.id ? 'sel' : '',
          open: () => set({ open: true, sel: x.id, jus: false, mot: '' }),
        })
      })
    const ctls = C[tab].map((c) => {
      const op = all.filter((x) => x.ctl === c.id && ABIERTAS.indexOf(stOf(x)) >= 0).length
      return Object.assign({}, c, {
        n:
          numero(String(c.ran)) +
          ' revisados · ' +
          (op
            ? op + (op === 1 ? ' excepción abierta' : ' excepciones abiertas')
            : 'sin excepciones abiertas'),
        stLbl: op ? 'Con excepciones' : 'OK',
        stCls: op ? 'c-err' : 'c-ok',
        on: String(st.ctl === c.id),
        pick: () => set({ ctl: st.ctl === c.id ? null : c.id }),
      })
    })
    const retained = {}
    all
      .filter((x) => ABIERTAS.indexOf(stOf(x)) >= 0)
      .forEach((x) =>
        x.carts.forEach((c) => {
          retained[c[0]] = 1
        }),
      )
    const nRet = Object.keys(retained).length
    const nOpen = openN(tab)
    const nJus = all.filter((x) => stOf(x) === 'jus').length
    const ran = C[tab].reduce((a, c) => a + c.ran, 0)
    const tiles = [
      {
        k: 'Controles ejecutados',
        v: numero(String(ran)),
        s: C[tab].length + ' controles · corrida ' + CORRIDA,
        sq: 'none',
      },
      {
        k: 'Excepciones abiertas',
        v: String(nOpen),
        s: nOpen ? 'retienen la liberación' : 'nada retiene la liberación',
        sq: nOpen ? 'err' : 'ok',
      },
      {
        k: 'Aceptadas con justificación',
        v: String(nJus),
        s: 'quedan en la cartola y se auditan',
        sq: nJus ? 'wait' : 'none',
      },
      {
        k: 'Cartolas retenidas',
        v: String(nRet),
        s: 'de ' + TOTAL_CARTERAS + ' carteras del corte',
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
      pick: () => set({ tab: t[0], ctl: null, open: false }),
    }))
    const sts = [
      ['open', 'Abiertas'],
      ['jus', 'Justificadas'],
      ['done', 'Resueltas'],
      ['all', 'Todas'],
    ].map((f) => ({
      lbl: f[1],
      n: String(inCtl.filter((x) => !GRUPOS[f[0]] || GRUPOS[f[0]].indexOf(stOf(x)) >= 0).length),
      on: String(st.sf === f[0]),
      pick: () => set({ sf: f[0] }),
    }))

    const x = all.find((y) => y.id === st.sel) || all[0]
    const mot = String(st.mot || '')
    let d = null
    if (x) {
      const s = stOf(x)
      const S = SS[s]
      const c = cmap[x.ctl]
      const H0 = H[tab]
      const acts = []
      if (s === 'open' || s === 'esc') {
        acts.push({ lbl: 'Corregir y recalcular', cls: 'btn-accent', off: false, go: avisarAccion })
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
                    run: CORRIDA,
                    obs: x.precio.obs,
                    nv: '',
                  }),
                )
              } catch (e) {}
              window.location.href = import.meta.env.BASE_URL + 'bpo/precios'
            },
          })
        if (s !== 'esc')
          acts.push({ lbl: 'Escalar', cls: 'btn-ghost', off: false, go: avisarAccion })
      } else {
        acts.push({ lbl: 'Reabrir', cls: 'btn-secondary', off: false, go: avisarAccion })
        acts.push({ lbl: 'Cerrar', cls: 'btn-ghost', off: false, go: () => set({ open: false }) })
      }
      d = {
        tag: c.id + ' · QA de ' + NOMBRE_PESTANA[tab],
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
        meta: x.aS + ' · ' + x.b + ' · ' + x.bS + ' · corrida ' + CORRIDA,
        kv: [
          [H0[0][0], x.a],
          [H0[1][0], x.b + ' · ' + x.bS],
          [x.lbl ? x.lbl[0] : H0[2][0], x.c],
          [x.lbl ? x.lbl[1] : H0[3][0], x.d],
          [x.lbl ? x.lbl[2] : H0[4][0], x.e],
        ].map((k) => ({ k: k[0], v: k[1] })),
        rule: c.rule,
        th: c.th,
        res: s === 'ok' ? 'dentro del umbral' : 'fuera del umbral',
        why: x.why,
        carts: x.carts.map((k) => ({ k: k[0], v: k[1] })),
        hist: x.hist,
        acts,
        foot:
          s === 'open'
            ? 'Mientras siga abierta, la cartola no se libera.'
            : 'La decisión queda registrada con quién, cuándo y por qué.',
      }
    }
    return {
      meta: META,
      corrida: 'Corrida ' + CORRIDA + ' · ' + HORA_CORRIDA,
      sum: totOpen
        ? totOpen +
          (totOpen === 1
            ? ' excepción de QA retiene cartolas del corte.'
            : ' excepciones de QA retienen cartolas del corte.')
        : 'Ninguna excepción de QA retiene cartolas del corte.',
      sumSub:
        'Precios ' +
        openN('pre') +
        ' · rentabilidades ' +
        openN('ren') +
        ' · posiciones ' +
        openN('pos') +
        '. Se corrige o se acepta con justificación; nada se libera con una excepción abierta.',
      tabs,
      tiles,
      tabName: NOMBRE_PESTANA[tab],
      ctlLead: ENTRADA[tab] + ' Clic en un control filtra las excepciones.',
      ctls,
      exLead: st.ctl
        ? 'Solo ' + st.ctl + ' · ' + cmap[st.ctl].name.toLowerCase()
        : 'Ordenadas por estado; clic en una fila abre el detalle.',
      sts,
      hasCtl: !!st.ctl,
      clearCtl: () => set({ ctl: null }),
      heads: ENCABEZADOS[tab].map((h) => ({ t: h[0], c: h[1] })),
      cols: 'minmax(0,1.5fr) minmax(0,1.1fr) 120px 120px 130px minmax(0,1.3fr) 190px 80px',
      rows,
      none: rows.length === 0,
      note: { has: false, t: '', d: '' },
      noteOff: () => {},
      open: st.open && !!x,
      d: d || { acts: [], kv: [], carts: [], hist: [] },
      jusOpen: st.jus,
      jusOff: mot.trim().length < 10,
      setMot: (e) => set({ mot: val(e) }),
      cancelJus: () => set({ jus: false, mot: '' }),
      doJus: () => {
        if (mot.trim().length < 10) return
        avisarAccion()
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
