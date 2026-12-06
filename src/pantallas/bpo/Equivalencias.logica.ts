// @ts-nocheck
// Origen: Equivalencias.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { DATOS, nombreCartera } from '@/varenne/lectura'
import {
  COLA_CASOS,
  REGISTROS_EVALUADOS,
  CORTE_ROTULO,
  PERSONA_SESION,
  PERSONA_HEAD,
  META,
  REGLAS,
  REGLAS_MAESTRO,
  REGLAS_REEMPLAZADAS,
  REGLAS_POR_APROBAR,
  EXCLUSIONES,
  filasHechos,
} from './Equivalencias.datos'
import { fecha } from '@/varenne/formato'

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      {
        role: 'asis',
        tab: 'cola',
        q: '',
        fCus: 'all',
        fTipo: 'all',
        open: false,
        kind: 'q',
        sel: 'q1',
        dec: {},
        maker: {},
        draft: {},
        rej: false,
        mot: '',
        full: false,
        note: null,
      },
      this.state || {},
    )
    const ME = st.role === 'head' ? PERSONA_HEAD : PERSONA_SESION
    const MAN = (this.state && this.state.man) || []
    const saveMan = () => avisarAccion()
    const nowT = (() => {
      const d = new Date()
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
    })()
    const canApprove = st.role === 'head'
    const val = (e) => (e && e.target ? e.target.value : e)
    const MKEY = 'vk-eq-man'
    if (!this._manL) {
      this._manL = 1
      let m = []
      try {
        m = JSON.parse(window.localStorage.getItem(MKEY) || '[]') || []
      } catch (e) {}
      this.state = Object.assign({}, this.state || {}, { man: m })
      let pre = null
      try {
        pre = JSON.parse(window.sessionStorage.getItem('vk-eq-new') || 'null')
        window.sessionStorage.removeItem('vk-eq-new')
      } catch (e) {}
      let h = ''
      try {
        h = window.location.hash
      } catch (e) {}
      if (pre || h === '#nueva')
        this.state = Object.assign({}, this.state, {
          nwOpen: true,
          nf: Object.assign(
            {
              ty: 'transaction_type',
              cus: 'Andes Custodia',
              key: '',
              desc: '',
              dst: '',
              sign: 'preserve',
              vig: '2026-11-30',
              scope: 'Todos los clientes del custodio',
              ev: '',
              mot: '',
            },
            pre || {},
          ),
        })
    }
    const TL = {
      asset: 'Activo',
      account: 'Cuenta o portafolio',
      transaction_type: 'Tipo de movimiento',
      currency: 'Moneda',
      investor: 'Inversionista',
    }
    const SIGN = {
      preserve: 'Conserva el del archivo',
      force_debit: 'Siempre cargo',
      force_credit: 'Siempre abono',
    }
    const yn = (b) => (b ? 'Sí' : 'No')
    const effList = (p) => [
      { k: 'Tipo canónico', v: p.canon },
      { k: 'Dominio', v: p.dom === 'money' ? 'Dinero' : 'Activos' },
      { k: 'Política de signo', v: SIGN[p.sign] },
      { k: 'Necesita instrumento', v: yn(p.instr) },
      { k: 'Genera flujo de caja', v: yn(p.cash) },
      { k: 'Categoría de comisión', v: p.fee },
      { k: 'Publica precio', v: yn(p.price) },
    ]
    const sentence = (key, cus, p) =>
      'Un «' +
      key +
      '» de ' +
      cus +
      ' se registra como ' +
      p.canon.toLowerCase() +
      ': ' +
      (p.dom === 'money' ? 'mueve dinero' : 'mueve activos') +
      ', ' +
      {
        preserve: 'con el signo del archivo',
        force_debit: 'siempre como cargo',
        force_credit: 'siempre como abono',
      }[p.sign] +
      ', ' +
      (p.instr ? 'pide instrumento' : 'sin instrumento') +
      ', ' +
      (p.cash ? 'genera flujo de caja' : 'sin flujo de caja') +
      (p.fee !== 'No aplica' ? ', comisión de ' + p.fee.toLowerCase() : '') +
      (p.price ? ' y publica precio.' : ' y no publica precio.')

    /* cola de pendientes · work items mapping_required / mapping_ambiguous */
    const Q = COLA_CASOS
    const ST = {
      sin: ['Sin equivalencia', 'c-err', 'bloquea'],
      amb: ['Ambigua', 'c-err', 'dos reglas vigentes · bloquea'],
      prop: ['Propuesta', 'c-wait', 'espera a otra persona'],
      alta: ['Alta propuesta', 'c-wait', 'espera a otra persona'],
      apr: ['Aprobada', 'c-ok', 'registros resueltos'],
      rej: ['Rechazada', 'c-none', 'con motivo'],
      cli: ['Pendiente con el cliente', 'c-resp', 'espera la respuesta de la firma'],
    }
    const dec = st.dec || {},
      mk = st.maker || {}
    const stOf = (x) => dec[x.id] || x.base
    const makerOf = (x) => mk[x.id] || x.maker0 || ''
    const pass = (r, txt) =>
      (st.fCus === 'all' || r.cus === st.fCus) &&
      (st.fTipo === 'all' || r.type === st.fTipo) &&
      (!st.q || txt.toLowerCase().indexOf(String(st.q).toLowerCase()) >= 0)
    const DSTQ = {}
    const openQ = (id) => () => {
      const x = Q.find((y) => y.id === id)
      this.setState({
        open: false,
        nwOpen: true,
        qRej: false,
        qMot: '',
        nf: {
          qRef: id,
          ty: x.type,
          cus: x.cus,
          key: x.key,
          desc: x.desc,
          dst: DSTQ[id] || '',
          sign: x.prop.sign,
          vig: '2026-11-30',
          scope: 'Todos los clientes del custodio',
          ev: x.rows.map((r) => r[4]).join('; '),
          mot: x.sug
            ? 'Sugerencia de varenne: ' + x.sug.lbl.toLowerCase() + '. ' + x.sug.expl
            : x.cands || x.impNote,
        },
      })
    }
    const unresolved = Q.filter((x) => ['apr'].indexOf(stOf(x)) < 0)
    const cola = Q.filter((x) => pass(x, x.key + ' ' + x.desc + ' ' + x.cus))
      .sort((a, b) => b.regs - a.regs)
      .map((x) => {
        const s = stOf(x),
          S = ST[s],
          m = makerOf(x)
        const mine = m === ME
        const waits = s === 'prop' || s === 'alta'
        return {
          ...x,
          tLbl: TL[x.type],
          stLbl: S[0],
          stCls: S[1],
          stSub: waits ? (m ? 'propuso ' + m + ' · ' + S[2] : S[2]) : S[2],
          mCls: x.match === 1 ? '' : 'neg',
          caseCls: '',
          selCls: st.open && st.kind === 'q' && st.sel === x.id ? 'sel' : '',
          cta:
            s === 'apr' || s === 'rej'
              ? 'Ver decisión'
              : waits
                ? canApprove && !mine
                  ? 'Revisar y decidir'
                  : 'Ver propuesta'
                : s === 'amb'
                  ? 'Revisar ambigüedad'
                  : 'Revisar posible equivalencia',
          btnCls:
            (waits && canApprove && !mine) || s === 'sin' || s === 'amb'
              ? 'btn-secondary'
              : 'btn-ghost',
          open: openQ(x.id),
        }
      })

    /* repositorio · reglas aprobadas, append-only, con vigencia */
    /* reglas aprobadas del repositorio de la operación (src/datos/operacion) */
    const efDe = (m) => ({ canon: m.dst, dom: m.price ? 'assets' : 'money', sign: m.sign, instr: m.instr, cash: m.cash, fee: m.fee, price: m.price })
    const RTX = REGLAS.map((m) => ({
      id: m.id,
      type: m.ty,
      cus: m.cus,
      feedS: 'movimientos',
      key: m.key,
      desc: m.desc,
      dest: null,
      eff: efDe(m),
      origin: 'Aprobada · ' + m.maker,
      vig: 'desde ' + fecha(m.vig),
      ver: m.ver,
      facts: m.facts,
      movs: m.movs,
      st: 'v',
      maker: m.maker,
      checker: m.checker,
      hist: m.hist,
      man: false,
    }))
    /* versiones reemplazadas: van justo después de la regla que las reemplazó */
    const RREP = REGLAS_REEMPLAZADAS.map((m) => ({
      id: m.id,
      type: m.ty,
      cus: m.cus,
      feedS: 'movimientos',
      key: m.key,
      desc: m.desc,
      dest: null,
      eff: efDe(m),
      origin: 'Importada (sistema anterior)',
      vig: fecha(m.vig) + ' al ' + fecha(m.hasta),
      ver: m.ver,
      facts: '0',
      movs: [],
      st: 'r',
      por: m.por,
      maker: m.maker,
      checker: m.checker,
      hist: m.hist,
      man: false,
    }))
    const RMAE = REGLAS_MAESTRO.map((m) => ({
      id: m.id,
      type: m.ty,
      cus: m.cus,
      feedS: m.feedS,
      key: m.key,
      desc: m.desc,
      dest: m.dst,
      eff: null,
      origin: 'Aprobada · ' + m.maker,
      vig: 'desde ' + fecha(m.vig),
      ver: m.ver,
      facts: m.facts,
      movs: m.movs,
      st: 'v',
      maker: m.maker,
      checker: m.checker,
      hist: m.hist,
      man: false,
    }))
    const RPA = REGLAS_POR_APROBAR.map((m) => ({
      id: m.id,
      type: m.ty,
      cus: m.cus,
      feedS: m.feedS,
      key: m.key,
      desc: m.desc,
      dest: m.dst,
      eff: null,
      origin: 'Persona · alta ' + m.alta,
      vig: 'desde ' + fecha(m.vig) + ' · al aprobar',
      ver: m.ver,
      facts: '0',
      movs: [],
      st: 'p',
      maker: m.maker,
      checker: '—',
      hist: m.hist,
      man: false,
      ev: m.ev,
      mot: m.mot,
    }))
    const R0 = RPA.concat(
      RTX.flatMap((r) => [r].concat(RREP.filter((x) => x.por === r.id))),
      RMAE,
    )
    const R = MAN.map((m) => ({
      id: m.id,
      type: m.ty,
      cus: m.cus,
      feedS: 'creación manual',
      key: m.key,
      desc: m.desc || '—',
      dest: m.ty === 'transaction_type' ? null : m.dst,
      eff:
        m.ty === 'transaction_type'
          ? {
              canon: m.dst,
              dom: 'money',
              sign: m.sign,
              instr: false,
              cash: true,
              fee: /Comisi/.test(m.dst) ? 'Custodia' : 'No aplica',
              price: false,
            }
          : null,
      origin: 'Manual · ' + m.maker,
      vig:
        m.st === 'p'
          ? 'desde ' + m.vig.split('-').reverse().join('-') + ' · al aprobar'
          : 'desde ' + m.vig.split('-').reverse().join('-'),
      ver: 1,
      facts: '0',
      st: m.st,
      maker: m.maker,
      checker: m.checker || '—',
      hist: m.hist,
      man: true,
      mot: m.mot,
      ev: m.ev,
      scope: m.scope,
    })).concat(R0)
    const RS = {
      v: ['Vigente', 'c-ok'],
      r: ['Reemplazada', 'c-none'],
      p: ['Por aprobar', 'c-wait'],
      x: ['Rechazada', 'c-err'],
    }
    const openR = (id) => () => this.setState({ open: true, kind: 'r', sel: id, rej: false, hechos: false })
    const destOf = (r) =>
      r.dest || (r.eff ? r.eff.canon + ' · signo: ' + SIGN[r.eff.sign].toLowerCase() : '—')
    const repo = R.filter(
      (r) =>
        (st.tab !== 'apr' || r.st === 'p') &&
        pass(r, r.key + ' ' + r.desc + ' ' + destOf(r) + ' ' + r.id),
    ).map((r) => ({
      ...r,
      tLbl: TL[r.type],
      dest: destOf(r),
      stLbl: RS[r.st][0],
      stCls: RS[r.st][1],
      selCls: st.open && st.kind === 'r' && st.sel === r.id ? 'sel' : '',
      open: openR(r.id),
    }))
    const excl = EXCLUSIONES.filter((x) => pass(x, x.what + ' ' + x.why + ' ' + x.lot))

    /* cifras: se recalculan con lo decidido en esta sesión */
    const affected = unresolved.reduce((a, x) => a + x.regs, 0)
    const evaluated = REGISTROS_EVALUADOS,
      ok = evaluated - affected
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    const waitingQ = Q.filter((x) => ['prop', 'alta'].indexOf(stOf(x)) >= 0).length
    const waitingR = R.filter((r) => r.st === 'p').length
    const waiting = waitingQ + waitingR
    const ab = {
      a: unresolved.filter((x) => x.caso === 'A').reduce((a, x) => a + x.regs, 0),
      b: unresolved.filter((x) => x.caso === 'B').reduce((a, x) => a + x.regs, 0),
      c: unresolved.filter((x) => x.caso === 'C').reduce((a, x) => a + x.regs, 0),
    }
    const tiles = [
      {
        k: 'Validación de equivalencias',
        v: fmt(ok) + ' de ' + fmt(evaluated),
        s: 'registros del corte ' + CORTE_ROTULO + ' · ' + (affected ? 'con bloqueo' : 'sin bloqueo'),
        sq: affected ? 'err' : 'ok',
        on: false,
        pick: () => this.setState({ tab: 'cola' }),
      },
      {
        k: 'Claves por resolver',
        v: String(unresolved.length),
        s:
          'afectan ' +
          affected +
          ' registros de ' +
          unresolved.reduce((a, x) => a + x.carts, 0) +
          ' cartolas',
        sq: unresolved.length ? 'err' : 'ok',
        on: st.tab === 'cola',
        pick: () => this.setState({ tab: 'cola' }),
      },
      {
        k: 'Esperan aprobación',
        v: String(waiting),
        s: 'cuatro ojos: quien propone no aprueba',
        sq: waiting ? 'wait' : 'ok',
        on: st.tab === 'apr',
        pick: () => this.setState({ tab: waitingR || !waitingQ ? 'apr' : 'cola' }),
      },
      {
        k: 'Reglas en el repositorio',
        v: String(R.length),
        s:
          R.filter((r) => r.st === 'v').length +
          ' vigentes · ' +
          R.filter((r) => r.st === 'r').length +
          ' reemplazadas · ' +
          R.filter((r) => r.st === 'p').length +
          ' por aprobar',
        sq: 'ok',
        on: st.tab === 'repo',
        pick: () => this.setState({ tab: 'repo' }),
      },
    ]
    const tabs = [
      ['cola', 'Cola de pendientes', cola.length],
      ['apr', 'Por aprobar', R.filter((r) => r.st === 'p').length],
      ['repo', 'Repositorio', R.length],
      ['excl', 'Exclusiones', excl.length],
    ].map((t) => ({
      lbl: t[1],
      n: String(t[2]),
      on: st.tab === t[0],
      pick: () => this.setState({ tab: t[0] }),
    }))

    /* panel al 75 %: detalle de un pendiente o de una regla */
    /* Prototipo: ninguna decisión cambia el estado; solo se avisa que la acción no hace nada */
    const setDec = () => {
      avisarAccion()
      return { dec: Object.assign({}, dec), maker: Object.assign({}, mk) }
    }
    let d
    if (st.kind === 'r') {
      const r = R.find((x) => x.id === st.sel) || R[0]
      d = {
        tag: 'Regla ' + r.id + ' · ' + TL[r.type],
        stLbl: RS[r.st][0],
        stCls: RS[r.st][1],
        auth: r.st === 'p' ? 'PROPOSED' : r.origin.indexOf('Package') === 0 ? 'DETERMINISTIC_RESOLUTION' : 'APPLIED_APPROVED',
        title:
          '«' +
          r.key +
          '» de ' +
          r.cus +
          (r.st === 'p' ? ' se traducirá, al aprobarse, a ' : r.st === 'r' ? ' se traducía a ' : ' se traduce a ') +
          destOf(r).split(' · signo')[0] +
          '.',
        meta:
          r.cus +
          ' · ' +
          r.feedS +
          ' · ' +
          r.vig +
          ' · versión ' +
          r.ver +
          ' · propuso ' +
          r.maker +
          (r.st === 'p' ? ' · espera a otra persona' : ' · aprobó ' + r.checker),
        key: r.key,
        desc: r.desc,
        feed: r.cus + ' · ' + r.feedS,
        info: r.feedS.split(' · ')[0],
        keyCols:
          r.type === 'transaction_type'
            ? 'código y glosa según el contrato de la fuente'
            : 'valor del custodio',
        ccy: 'según la fila',
        type: r.type,
        matchTxt:
          r.st === 'p'
            ? '0 · aún no se aplica: espera aprobación'
            : r.st === 'r'
              ? '0 · reemplazada; hoy resuelve ' + r.por
              : '1 · se resuelve con esta regla',
        mCls: '',
        hasMatches: false,
        matches: [],
        isRule: true,
        isQueue: false,
        effSub: r.eff
          ? 'R6 · siete efectos, ninguno admite nulo'
          : 'R9 · destino con clave del maestro, nunca un texto compuesto',
        sentence: r.eff
          ? sentence(r.key, r.cus, r.eff)
          : 'Un «' + r.key + '» de ' + r.cus + ' se traduce a ' + r.dest + '.',
        eff: r.eff
          ? effList(r.eff)
          : r.st === 'p'
            ? [
                { k: 'Destino', v: r.dest },
                { k: 'Evidencia', v: r.ev },
                { k: 'Motivo', v: r.mot },
              ]
            : [
                { k: 'Destino', v: r.dest },
                { k: 'Hechos resueltos en el corte', v: r.facts },
              ],
        hasSug: false,
        sug: {},
        hasCands: false,
        cands: '',
        hasProp: false,
        imp: [],
        impNote: '',
        hist: r.hist.map((h) => ({ t: h[0], at: h[1] })),
        hasHechos: !!st.hechos && r.st !== 'p',
        hechos: st.hechos ? filasHechos(r.movs || []) : [],
        hechosNone: (r.movs || []).length === 0,
        hechosSub:
          (r.movs || []).length === 0
            ? r.st === 'r'
              ? 'ningún hecho del corte: desde su reemplazo se explican con ' + r.por
              : 'ningún hecho del corte resuelto con esta regla'
            : (r.movs || []).length + ((r.movs || []).length === 1 ? ' movimiento del corte' : ' movimientos del corte') + ' resueltos con esta regla',
        acts:
          r.st === 'p'
            ? r.maker === ME
              ? [
                  {
                    lbl: 'Aprobar',
                    cls: 'btn-primary',
                    off: true,
                    tip: 'Cuatro ojos: no puedes aprobar lo que propusiste',
                    go: () => {},
                  },
                  {
                    lbl: 'Retirar propuesta',
                    cls: 'btn-ghost',
                    off: false,
                    tip: 'La propuesta se retira antes de aprobarse',
                    go: () => avisarAccion(),
                  },
                ]
              : !canApprove
                ? [
                    {
                      lbl: 'Aprobar',
                      cls: 'btn-primary',
                      off: true,
                      tip: 'La aprueba el Head del BPO',
                      go: () => {},
                    },
                    {
                      lbl: 'Rechazar con motivo',
                      cls: 'btn-secondary',
                      off: true,
                      tip: 'Tu rol no decide equivalencias',
                      go: () => {},
                    },
                  ]
                : [
                    {
                      lbl: 'Aprobar',
                      cls: 'btn-primary',
                      off: false,
                      tip: 'Queda vigente desde su fecha; la propuso otra persona (cuatro ojos)',
                      go: () => avisarAccion(),
                    },
                    {
                      lbl: 'Rechazar con motivo',
                      cls: 'btn-secondary',
                      off: false,
                      tip: 'El motivo queda en la regla y se audita',
                      go: () => this.setState({ rej: true, mot: '' }),
                    },
                  ]
            : r.st === 'x'
              ? [
                  {
                    lbl: 'Cerrar',
                    cls: 'btn-ghost',
                    off: false,
                    tip: '',
                    go: () => this.setState({ open: false }),
                  },
                ]
              : r.st === 'v'
                ? [
                    {
                      lbl: 'Proponer corrección',
                      cls: 'btn-secondary',
                      off: false,
                      tip: 'Crea una versión nueva que reemplaza a esta desde una fecha (R11)',
                      go: () => avisarAccion(),
                    },
                    {
                      lbl: st.hechos ? 'Ocultar hechos' : 'Ver hechos que resolvió',
                      cls: 'btn-ghost',
                      off: false,
                      tip: 'Movimientos del corte resueltos con esta regla',
                      go: () =>
                        this.setState({ hechos: !st.hechos }, () => {
                          if (!st.hechos)
                            setTimeout(() => {
                              const el = document.getElementById('eq-hechos')
                              if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' })
                            }, 30)
                        }),
                    },
                  ]
                : [
                    {
                      lbl: 'Ver la versión que la reemplazó',
                      cls: 'btn-secondary',
                      off: false,
                      tip: r.por ? 'Abre ' + r.por : '',
                      go: () => this.setState({ sel: r.por, hechos: false, rej: false }),
                    },
                    {
                      lbl: st.hechos ? 'Ocultar hechos' : 'Ver hechos que resolvió',
                      cls: 'btn-ghost',
                      off: false,
                      tip: '',
                      go: () => this.setState({ hechos: !st.hechos }),
                    },
                  ],
        footNote: 'Una corrida pasada se explica siempre con la regla vigente ese día.',
      }
    } else {
      const x = Q.find((y) => y.id === st.sel) || Q[0]
      const s = stOf(x),
        S = ST[s],
        m = makerOf(x),
        mine = m === ME,
        waits = s === 'prop' || s === 'alta',
        done = s === 'apr' || s === 'rej' || s === 'cli'
      const hist = x.hist.map((h) => ({ t: h[0], at: h[1] }))
      if (mk[x.id] && (s === 'prop' || s === 'alta'))
        hist.push({
          t:
            m +
            ' propuso ' +
            (x.isAsset ? 'el alta' : x.isAcc ? 'el alta de portafolio' : 'la equivalencia') +
            ' en esta sesión',
          at: '09:41',
        })
      if (s === 'apr')
        hist.push({
          t:
            'Aprobada por ' +
            (dec[x.id + ':by'] || 'Head del BPO') +
            ' · se reprocesa el lote y los registros pasan a resueltos',
          at: '09:42',
        })
      if (s === 'rej')
        hist.push({
          t: 'Rechazada con motivo: «' + (dec[x.id + ':mot'] || '') + '» · nada se borra',
          at: '09:42',
        })
      if (s === 'cli')
        hist.push({
          t: '«No sé»: se creó un ítem para el cliente en su vista de cierre (CAP-UI-CC-01 R5)',
          at: '09:42',
        })
      const p = x.prop
      const showProp = waits || s === 'apr' || !!st.draft[x.id] || s === 'amb'
      const acts = []
      const approve = () => {
        const o = setDec(x.id, 'apr')
        o.dec[x.id + ':by'] = ME
        this.setState(
          Object.assign(o, {
            note: {
              t: '«' + x.key + '» aprobada por ' + ME + '.',
              d:
                'Se reprocesa el lote: ' +
                x.regs +
                (x.regs === 1 ? ' registro pasa' : ' registros pasan') +
                ' a resueltos citando la regla nueva.' +
                (x.id === 'q1'
                  ? ''
                  : ''),
            },
          }),
        )
      }
      const propose = () =>
        this.setState(
          Object.assign(setDec(x.id, x.isAsset || x.isAcc ? 'alta' : 'prop', ME), {
            draft: Object.assign({}, st.draft, { [x.id]: true }),
          }),
        )
      if (done)
        acts.push({
          lbl: 'Cerrar',
          cls: 'btn-secondary',
          off: false,
          tip: '',
          go: () => this.setState({ open: false }),
        })
      else if (waits) {
        acts.push({
          lbl: x.isAsset ? 'Aprobar alta' : 'Aprobar',
          cls: 'btn-primary',
          off: !canApprove || mine,
          tip: mine
            ? 'Quien propone no aprueba: la decide otra persona (regla 28)'
            : !canApprove
              ? 'Tu rol no aprueba equivalencias'
              : '',
          go: approve,
        })
        acts.push({
          lbl: 'Rechazar con motivo',
          cls: 'btn-secondary',
          off: !canApprove || mine,
          tip: mine ? 'Quien propone no decide' : '',
          go: () => this.setState({ rej: true }),
        })
        acts.push({
          lbl: 'No sé · preguntar al cliente',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: () => this.setState(setDec(x.id, 'cli')),
        })
      } else {
        if (s === 'amb')
          acts.push({
            lbl: 'Proponer cierre de R-0151 para este overlay',
            cls: 'btn-primary',
            off: false,
            tip: 'Deja una sola regla vigente; la aprueba otra persona',
            go: propose,
          })
        else
          acts.push({
            lbl: x.isAsset
              ? 'Proponer alta con datos mínimos'
              : x.isAcc
                ? 'Proponer alta de portafolio'
                : 'Proponer homologación',
            cls: 'btn-primary',
            off: false,
            tip: 'Deja la propuesta en la cola; ninguna acción aprueba en el mismo paso',
            go: propose,
          })
        if (x.sug)
          acts.push({
            lbl: 'Usar la sugerencia como borrador',
            cls: 'btn-secondary',
            off: false,
            tip: 'Solo precarga los efectos',
            go: () => this.setState({ draft: Object.assign({}, st.draft, { [x.id]: true }) }),
          })
        acts.push({
          lbl: 'Mantener pendiente',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: () => this.setState({ open: false }),
        })
        acts.push({
          lbl: 'No sé · preguntar al cliente',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: () => this.setState(setDec(x.id, 'cli')),
        })
      }
      const IMPL = ['Quedan listas', 'Se reprocesan', 'Se reexpresan', 'Sin cambio']
      d = {
        tag: 'Caso ' + x.caso + ' · ' + TL[x.type],
        stLbl: S[0],
        stCls: S[1],
        auth: {
          sin: 'REVIEW_REQUIRED',
          amb: 'BLOCKED',
          prop: 'PROPOSED',
          alta: 'PROPOSED',
          apr: 'APPLIED_APPROVED',
          rej: 'REVIEW_REQUIRED',
          cli: 'REVIEW_REQUIRED',
        }[s],
        title:
          s === 'amb'
            ? '«' +
              x.key +
              '» de ' +
              x.cus +
              ' tiene dos reglas vigentes: sus registros quedan bloqueados.'
            : s === 'apr'
              ? '«' + x.key + '» de ' + x.cus + ' ya tiene una equivalencia aprobada.'
              : '«' + x.key + '» de ' + x.cus + ' no tiene una equivalencia aprobada.',
        meta:
          x.regs +
          (x.regs === 1 ? ' registro' : ' registros') +
          ' · ' +
          x.carts +
          (x.carts === 1 ? ' cartola' : ' cartolas') +
          ' · ' +
          x.feed +
          (m ? ' · propuso ' + m + (x.at && !mk[x.id] ? ' a las ' + x.at : '') : ''),
        key: x.key,
        desc: x.desc,
        feed: x.feed,
        info: x.info,
        keyCols: x.keyCols,
        ccy: x.ccy,
        type: x.type,
        matchTxt:
          x.match === 0
            ? '0 · sin equivalencia (mapping_required)'
            : x.match + ' · ambigua (mapping_ambiguous), bloquea',
        mCls: 'neg',
        hasMatches: !!x.matches,
        matches: (x.matches || []).map((y) => ({ t: y[0], at: y[1] })),
        isRule: false,
        isQueue: true,
        rows: x.rows.map((y) => ({
          f: y[0],
          acc: y[1],
          cli: y[2],
          amt: y[3],
          src: y[4],
          st: s === 'apr' ? 'Resuelto' : 'Sin resolver',
          stCls: s === 'apr' ? 'c-ok' : 'c-err',
        })),
        hasSug: !!x.sug && s !== 'amb',
        sug: x.sug || {},
        hasCands: !!x.cands,
        cands: x.cands || '',
        hasProp: showProp,
        propT:
          s === 'amb'
            ? 'Regla que queda'
            : x.isAsset
              ? 'Alta propuesta con datos mínimos'
              : x.isAcc
                ? 'Alta de portafolio propuesta'
                : 'Equivalencia propuesta',
        propSub: waits
          ? 'propuso ' + m + ' · la decide otra persona'
          : st.draft[x.id] && !waits && s !== 'apr'
            ? 'borrador precargado con la sugerencia · aún no es una propuesta'
            : 'siete efectos, ninguno admite nulo (R6)',
        sentence: sentence(x.key, x.cus, p),
        eff: effList(p),
        propNote: x.isAsset
          ? 'El emisor queda «por confirmar»: no se rellena. Al aprobarse, el cliente valida el alta en su vista de cierre.'
          : 'La política de signo vive en la regla, nunca en el parser (R7). Vigencia desde el 30-11-2026; las corridas anteriores no cambian.',
        imp: x.imp.map((n, k) => ({
          k: IMPL[k],
          v: String(n) + (k === 0 ? (n === 1 ? ' cartola' : ' cartolas') : ''),
        })),
        impNote: x.impNote,
        hist,
        acts,
        footNote: waits
          ? mine
            ? 'La propusiste tú: la aprueba otra persona.'
            : 'Propuso ' + m + '. La decisión queda registrada con quién, cuándo y por qué.'
          : 'varenne prepara; la decisión es de una persona.',
      }
    }
    const mot = String(st.mot || '')
    const nf = Object.assign(
      {
        ty: 'transaction_type',
        cus: 'Puerto Valores',
        key: '',
        desc: '',
        dst: '',
        sign: 'preserve',
        vig: '2026-11-30',
        scope: 'Todos los clientes del custodio',
        ev: '',
        mot: '',
      },
      (this.state && this.state.nf) || {},
    )
    const DST = {
      transaction_type: [
        'Aporte',
        'Retiro',
        'Dividendo',
        'Retención de dividendo',
        'Interés',
        'Comisión de custodia',
        'Ajuste de caja',
        'Transferencia saliente',
        'Transferencia entrante',
        'Compra',
        'Venta',
      ],
      asset: [
        ...DATOS.instrumentos.map((i) => (i.nemotecnico ?? i.id) + ' · ' + i.nombre),
        'Activo nuevo (crear en Activos)',
      ],
      account: [
        ...DATOS.carteras.map((c) => c.codigo + ' · ' + nombreCartera(c.id)),
        'Portafolio nuevo (crear en Carteras)',
      ],
    }
    const setNf = (o) => this.setState({ nf: Object.assign({}, nf, o) })
    const vv = (e) => (e && e.target ? e.target.value : e)
    const dst = nf.dst && DST[nf.ty].indexOf(nf.dst) >= 0 ? nf.dst : DST[nf.ty][0]
    const dup = R.find(
      (r) =>
        r.cus === nf.cus &&
        String(r.key).toLowerCase() === String(nf.key).trim().toLowerCase() &&
        (r.st === 'v' || r.st === 'p'),
    )
    const qx = nf.qRef ? Q.find((y) => y.id === nf.qRef) : null
    const qs = qx ? stOf(qx) : '',
      qm = qx ? makerOf(qx) : '',
      qMine = qm === ME,
      qWaits = qs === 'prop' || qs === 'alta',
      qDone = qs === 'apr' || qs === 'rej' || qs === 'cli'
    const qRo = !!qx && (qWaits || qDone)
    const qSetDec = (v, by) => {
      const o = setDec(qx.id, v, by)
      return o
    }
    const qMot = String((this.state && this.state.qMot) || '')
    let qActs = []
    if (qx) {
      const closeNw = () => this.setState({ nwOpen: false, nf: null })
      if (qDone) qActs = [{ lbl: 'Cerrar', cls: 'btn-secondary', off: false, tip: '', go: closeNw }]
      else if (qWaits) {
        qActs = [
          {
            lbl: qx.isAsset ? 'Aprobar alta' : 'Aprobar',
            cls: 'btn-primary',
            off: !canApprove || qMine,
            tip: qMine
              ? 'Quien propone no aprueba: la decide otra persona'
              : !canApprove
                ? 'La aprueba el Head del BPO'
                : '',
            go: () => {
              const o = qSetDec('apr')
              o.dec[qx.id + ':by'] = ME
              this.setState(
                Object.assign(o, {
                  nwOpen: false,
                  nf: null,
                  note: {
                    t: '«' + qx.key + '» aprobada por ' + ME + '.',
                    d:
                      'Se reprocesa el lote: ' +
                      qx.regs +
                      (qx.regs === 1 ? ' registro pasa' : ' registros pasan') +
                      ' a resueltos citando la regla nueva.',
                  },
                }),
              )
            },
          },
          {
            lbl: 'Rechazar con motivo',
            cls: 'btn-secondary',
            off: !canApprove || qMine,
            tip: qMine ? 'Quien propone no decide' : '',
            go: () => this.setState({ qRej: true }),
          },
          {
            lbl: 'No sé · preguntar al cliente',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: () => this.setState(Object.assign(qSetDec('cli'), { nwOpen: false, nf: null })),
          },
        ]
      } else {
        qActs = [
          {
            lbl: qx.isAsset
              ? 'Proponer alta con datos mínimos'
              : qx.isAcc
                ? 'Proponer alta de portafolio'
                : qs === 'amb'
                  ? 'Proponer la regla que queda'
                  : 'Proponer para aprobación',
            cls: 'btn-primary',
            off: !String(nf.ev).trim(),
            tip: '',
            go: () =>
              this.setState(
                Object.assign(qSetDec(qx.isAsset || qx.isAcc ? 'alta' : 'prop', ME), {
                  nwOpen: false,
                  nf: null,
                  note: {
                    t: '«' + qx.key + '» propuesta.',
                    d: 'Queda en la cola como «Propuesta» y no se aplica hasta que otra persona la apruebe. Cambia a «Head del BPO · aprueba» arriba para revisarla.',
                  },
                }),
              ),
          },
          {
            lbl: 'No sé · preguntar al cliente',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: () => this.setState(Object.assign(qSetDec('cli'), { nwOpen: false, nf: null })),
          },
          { lbl: 'Mantener pendiente', cls: 'btn-ghost', off: false, tip: '', go: closeNw },
        ]
      }
    }
    const qWho = !qx
      ? ''
      : !canApprove
        ? 'Ves la pantalla como ' +
          ME +
          ': solo el Head del BPO aprueba o rechaza. Cambia «Ver como» a Head del BPO para decidirla.'
        : qMine
          ? 'La propusiste tú: aunque seas Head, la aprueba otra persona (cuatro ojos).'
          : 'Puedes aprobarla: eres Head del BPO y no la propusiste tú (la propuso ' + qm + ').'
    const nw = {
      isQ: !!qx,
      who: qWaits ? qWho : '',
      hasWho: qWaits,
      notQ: !qx,
      ro: qRo,
      tag: qx ? 'Caso ' + qx.caso + ' · desde la cola' : 'Creación manual',
      chipL: qx ? ST[qs][0] : 'Queda por aprobar',
      chipC: qx ? ST[qs][1] : 'c-wait',
      sub: qx
        ? qWaits
          ? 'Propuso ' + qm + '. La decide otra persona (cuatro ojos); hasta entonces no se aplica.'
          : qDone
            ? 'Decisión registrada con quién, cuándo y por qué.'
            : 'varenne dejó una propuesta prearmada con los datos del archivo. Revísala, ajústala y propónla: la aprueba otra persona.'
        : 'La propones tú y la aprueba otra persona (cuatro ojos). Hasta aprobarla no se aplica a ningún registro.',
      q: qx
        ? {
            regs:
              qx.regs +
              (qx.regs === 1 ? ' registro' : ' registros') +
              ' en ' +
              qx.carts +
              (qx.carts === 1 ? ' cartola' : ' cartolas') +
              ' · ' +
              qx.feed,
            hasSug: !!qx.sug,
            sug: qx.sug
              ? 'Propuesta de varenne: ' +
                qx.sug.lbl +
                ' · certeza ' +
                qx.sug.band +
                ' · ' +
                qx.sug.model
              : '',
            expl: qx.sug ? qx.sug.expl : qx.cands || '',
            hasM: !!qx.matches,
            matches: (qx.matches || []).map((y) => ({ t: y[0], at: y[1] })),
            mTit:
              qs === 'amb'
                ? 'Dos reglas vigentes para la misma llave · los registros quedan bloqueados'
                : '',
            rows: qx.rows.map((y) => ({ f: y[0], acc: y[1] + ' · ' + y[2], amt: y[3], src: y[4] })),
            imp: qx.impNote,
            isAlta: !!(qx.isAsset || qx.isAcc),
            altaTxt: qx.isAsset
              ? 'El activo no existe en el maestro: al aprobarse se crea con datos mínimos y se completa en Activos.'
              : 'El root no tiene portafolio: al aprobarse se crea el portafolio y se asocia el root.',
          }
        : { rows: [], matches: [] },
      qActs,
      qRej: !!(this.state && this.state.qRej),
      qMot,
      setQMot: (e) => this.setState({ qMot: vv(e) }),
      qRejOff: qMot.trim().length < 10,
      qRejGo: () => {
        if (qMot.trim().length < 10) return
        const o = qSetDec('rej')
        o.dec[qx.id + ':mot'] = qMot.trim()
        this.setState(Object.assign(o, { nwOpen: false, nf: null, qRej: false, qMot: '' }))
      },
      open: !!(this.state && this.state.nwOpen),
      openF: () => this.setState({ nwOpen: true, nf: null }),
      close: () => this.setState({ nwOpen: false, nf: null }),
      f: nf,
      fromCase: !!nf.caseRef,
      caseRef: nf.caseRef || '',
      types: [
        ['transaction_type', 'Tipo de movimiento'],
        ['asset', 'Activo'],
        ['account', 'Cuenta o portafolio'],
      ].map((t) => ({
        l: t[1],
        on: String(nf.ty === t[0]),
        pick: () => setNf({ ty: t[0], dst: '' }),
      })),
      cusOpts: DATOS.custodios.map((c) => c.nombre).map((c) => ({
        v: c,
        sel: nf.cus === c,
      })),
      setCus: (e) => setNf({ cus: vv(e) }),
      keyL:
        nf.ty === 'transaction_type'
          ? 'Código del custodio'
          : nf.ty === 'asset'
            ? 'Nemotécnico o código del custodio'
            : 'Cuenta o root del custodio',
      keyPh:
        nf.ty === 'transaction_type'
          ? 'Ej.: ABONO VARIOS REF 4471'
          : nf.ty === 'asset'
            ? 'Ej.: ' + (DATOS.instrumentos[0].nemotecnico ?? DATOS.instrumentos[0].id)
            : 'Ej.: ' + DATOS.cuentas[0].referencia,
      setKey: (e) => setNf({ key: vv(e) }),
      setDesc: (e) => setNf({ desc: vv(e) }),
      setVig: (e) => setNf({ vig: vv(e) }),
      setEv: (e) => setNf({ ev: vv(e) }),
      setMot: (e) => setNf({ mot: vv(e) }),
      dstL:
        nf.ty === 'transaction_type'
          ? 'Se registra en varenne como'
          : nf.ty === 'asset'
            ? 'Activo del maestro'
            : 'Portafolio de varenne',
      dstOpts: DST[nf.ty].map((d) => ({ v: d, sel: d === dst })),
      setDst: (e) => setNf({ dst: vv(e) }),
      isTx: nf.ty === 'transaction_type',
      signOpts: Object.keys(SIGN).map((s) => ({ v: s, l: SIGN[s], sel: nf.sign === s })),
      setSign: (e) => setNf({ sign: vv(e) }),
      scopeOpts: [
        'Todos los clientes del custodio',
        ...DATOS.familias.map((f) => 'Solo ' + f.nombre),
      ].map((s) => ({ v: s, sel: nf.scope === s })),
      setScope: (e) => setNf({ scope: vv(e) }),
      sentence: !String(nf.key).trim()
        ? 'Completa el código del custodio.'
        : nf.ty === 'transaction_type'
          ? sentence(nf.key.trim(), nf.cus, {
              canon: dst,
              dom: 'money',
              sign: nf.sign,
              instr: false,
              cash: true,
              fee: /Comisi/.test(dst) ? 'Custodia' : 'No aplica',
              price: false,
            })
          : 'Un «' + nf.key.trim() + '» de ' + nf.cus + ' se traduce a ' + dst + '.',
      check: dup
        ? 'Ya existe una regla ' +
          (dup.st === 'p' ? 'por aprobar' : 'vigente') +
          ' con esta llave (' +
          dup.id +
          '): corrige esa en vez de crear otra.'
        : 'Sin conflicto con reglas vigentes. ' +
          (/crear en/.test(dst)
            ? 'Primero crea el destino; la equivalencia queda esperando que exista.'
            : ''),
      off: !String(nf.key).trim() || !String(nf.ev).trim() || !!dup,
      foot: qx
        ? qWaits
          ? canApprove && !qMine
            ? 'Revisa la evidencia antes de decidir.'
            : 'Aprobar y rechazar están desactivados: mira «Quién decide».'
          : qDone
            ? ''
            : 'Al proponer queda «Propuesta» en la cola; no se aplica hasta que otra persona la apruebe.'
        : !String(nf.ev).trim()
          ? 'La evidencia es obligatoria.'
          : 'Al proponer, queda en «Por aprobar» y no se aplica hasta que otra persona la apruebe.',
      submit: () => {
        if (!String(nf.key).trim() || !String(nf.ev).trim() || dup) return
        const id = 'R-M' + String(MAN.length + 1).padStart(2, '0')
        const m = {
          id: id,
          ty: nf.ty,
          cus: nf.cus,
          key: nf.key.trim(),
          desc: nf.desc,
          dst: dst,
          sign: nf.sign,
          vig: nf.vig,
          scope: nf.scope,
          ev: nf.ev,
          mot: nf.mot,
          st: 'p',
          maker: ME,
          hist: [
            [
              ME +
                ' creó la equivalencia a mano' +
                (nf.caseRef ? ' desde el caso ' + nf.caseRef : '') +
                ' · evidencia: ' +
                nf.ev,
              nowT,
            ],
            ['Queda por aprobar por otra persona (cuatro ojos)', nowT],
          ],
        }
        saveMan([m].concat(MAN))
        this.setState({
          nwOpen: false,
          nf: null,
          tab: 'apr',
          note: {
            t: id + ' propuesta.',
            d: 'Quedó en «Por aprobar». Cambia a «Head del BPO · aprueba» arriba para revisarla como la otra persona.',
          },
        })
      },
    }
    return {
      meta: META,
      custodios: DATOS.custodios.map((c) => c.nombre),
      nw,
      roles: [
        ['asis', PERSONA_SESION + ' · propone'],
        ['head', 'Head del BPO · aprueba'],
      ].map((r) => ({
        lbl: r[1],
        on: st.role === r[0],
        pick: () => this.setState({ role: r[0] }),
      })),
      sum: unresolved.length
        ? unresolved.length +
          (unresolved.length === 1
            ? ' texto de los archivos del corte no tiene equivalencia aprobada'
            : ' textos de los archivos del corte no tienen equivalencia aprobada') +
          ' y bloquean ' +
          affected +
          ' registros.'
        : 'Todos los textos de los archivos del corte tienen equivalencia aprobada.',
      sumSub:
        'Los registros afectados no se publican hasta que una persona apruebe la regla y otra distinta la haya propuesto. Ningún modelo escribe una regla (regla 16).',
      tiles,
      ab,
      tabs,
      tCola: st.tab === 'cola',
      tRepo: st.tab === 'repo' || st.tab === 'apr',
      tExcl: st.tab === 'excl',
      cola,
      colaNone: cola.length === 0,
      repo,
      repoNone: repo.length === 0,
      excl,
      q: st.q,
      fCus: st.fCus,
      fTipo: st.fTipo,
      hasF: !!st.q || st.fCus !== 'all' || st.fTipo !== 'all',
      setQ: (e) => this.setState({ q: val(e) }),
      setCus: (e) => this.setState({ fCus: val(e) }),
      setTipo: (e) => this.setState({ fTipo: val(e) }),
      clearF: () => this.setState({ q: '', fCus: 'all', fTipo: 'all' }),
      note: { has: false, t: '', d: '' },
      open: st.open,
      d,
      rejOpen: st.rej,
      rejOff: mot.trim().length < 10,
      setMot: (e) => this.setState({ mot: val(e) }),
      cancelRej: () => this.setState({ rej: false, mot: '' }),
      doReject: () => {
        if (mot.trim().length < 10) return
        const o = setDec(st.sel, 'rej')
        o.dec[st.sel + ':mot'] = mot.trim()
        this.setState(Object.assign(o, { rej: false, mot: '' }))
      },
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false, rej: false }),
    }
  }
}

export default Component
