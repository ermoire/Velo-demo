// @ts-nocheck
// Origen: Equivalencias.dc.html · mecánica de la pantalla (clase Component). Datos de las 4 firmas en ./Equivalencias.datos.
// Las decisiones (proponer, aprobar, rechazar con motivo, «No sé», crear o corregir una regla) se guardan en la sesión
// con Deshacer: EQ_CASOS, EQ_MANUALES y EQ_REGLAS. Llegan por props (dec, man, regDec) desde Equivalencias.tsx.
import { DCLogic } from '@/comp/dc'
import { claveGlobal } from '@/datos/firmas'
import { haceCuanto } from '@/comp/sesion'
import { fecha } from '@/varenne/formato'
import {
  CORTE_ROTULO,
  EQ_CASOS,
  EQ_MANUALES,
  EQ_REGLAS,
  ID_FIRMAS,
  META,
  PERSONA_HEAD,
  PERSONA_SESION,
  cifras,
  estadoCaso,
  firmaEq,
  makerCaso,
  nombreFirma,
  siguienteManual,
} from './Equivalencias.datos'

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
const DST_TX = ['Aporte', 'Retiro', 'Dividendo', 'Retención de dividendo', 'Interés', 'Comisión de custodia', 'Ajuste de caja', 'Transferencia saliente', 'Transferencia entrante', 'Compra', 'Venta']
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
  `Un «${key}» de ${cus} se registra como ${p.canon.toLowerCase()}: ${p.dom === 'money' ? 'mueve dinero' : 'mueve activos'}, ${
    { preserve: 'con el signo del archivo', force_debit: 'siempre como cargo', force_credit: 'siempre como abono' }[p.sign]
  }, ${p.instr ? 'pide instrumento' : 'sin instrumento'}, ${p.cash ? 'genera flujo de caja' : 'sin flujo de caja'}${p.fee !== 'No aplica' ? ', comisión de ' + p.fee.toLowerCase() : ''}${
    p.price ? ' y publica precio.' : ' y no publica precio.'
  }`
const ST = {
  sin: ['Sin equivalencia', 'c-err', 'bloquea'],
  amb: ['Ambigua', 'c-err', 'dos reglas vigentes · bloquea'],
  prop: ['Propuesta', 'c-wait', 'espera a otra persona'],
  alta: ['Alta propuesta', 'c-wait', 'espera a otra persona'],
  apr: ['Aprobada', 'c-ok', 'registros resueltos'],
  rej: ['Rechazada', 'c-none', 'con motivo'],
  cli: ['Pendiente con el cliente', 'c-resp', 'espera la respuesta de la firma'],
}
const RS = {
  v: ['Vigente', 'c-ok'],
  r: ['Reemplazada', 'c-none'],
  p: ['Por aprobar', 'c-wait'],
  x: ['Rechazada', 'c-err'],
}
const IMPL = ['Quedan listas', 'Se reprocesan', 'Se reexpresan', 'Sin cambio']

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { tab: 'cola', q: '', fCus: 'all', fTipo: 'all', open: false, kind: 'q', sel: null, draft: {}, rej: false, mot: '', full: false, hechos: false }
    let h = ''
    try {
      h = window.location.hash
    } catch (e) {}
    if (h === '#nueva') this.state.nwOpen = true
  }

  renderVals() {
    const st = this.state
    const P = this.props
    const firmas = P.firmas && P.firmas.length ? P.firmas : ID_FIRMAS
    const varias = firmas.length > 1
    const dec = P.dec || {}
    const man = P.man || {}
    const regDec = P.regDec || {}
    const ahora = P.ahora || Date.now()
    const rol = P.rol || 'asis'
    const ME = rol === 'head' ? PERSONA_HEAD : PERSONA_SESION
    const canApprove = rol === 'head'
    const val = (e) => (e && e.target ? e.target.value : e)
    const FE = firmas.map(firmaEq)
    const conFirma = (txt, fid) => (varias ? `${firmaEq(fid).corto} · ${txt}` : txt)

    /* cola de pendientes · mapping_required / mapping_ambiguous de las firmas elegidas */
    const Q = FE.flatMap((f) => f.casos)
    const stOf = (x) => estadoCaso(x, dec)
    const makerOf = (x) => makerCaso(x, dec)
    const pass = (r, txt) =>
      (st.fCus === 'all' || r.cus === st.fCus) && (st.fTipo === 'all' || (r.type || r.ty) === st.fTipo) && (!st.q || txt.toLowerCase().indexOf(String(st.q).toLowerCase()) >= 0)
    const openQ = (gkey) => () => {
      const x = Q.find((y) => y.gkey === gkey)
      this.setState({
        open: false,
        nwOpen: true,
        qRej: false,
        qMot: '',
        nf: {
          qRef: gkey,
          firmaId: x.firmaId,
          ty: x.type,
          cus: x.cus,
          key: x.key,
          desc: x.desc,
          dst: x.prop.canon && DST_TX.includes(x.prop.canon) ? x.prop.canon : '',
          sign: x.prop.sign,
          vig: firmaEq(x.firmaId).corte,
          scope: 'Todos los clientes del custodio',
          ev: x.rows.map((r) => r[4]).join('; '),
          mot: x.sug ? 'Sugerencia de varenne: ' + x.sug.lbl.toLowerCase() + '. ' + x.sug.expl : x.impNote,
        },
      })
    }
    const unresolved = Q.filter((x) => stOf(x) !== 'apr')
    const cola = Q.filter((x) => pass(x, x.key + ' ' + x.desc + ' ' + x.cus + ' ' + x.firma))
      .sort((a, b) => b.regs - a.regs || (a.gkey < b.gkey ? -1 : 1))
      .map((x) => {
        const s = stOf(x),
          S = ST[s],
          m = makerOf(x)
        const mine = m === ME
        const waits = s === 'prop' || s === 'alta'
        const d = dec[x.gkey]
        return {
          ...x,
          firmaNombre: nombreFirma(x.firmaId),
          tLbl: TL[x.type],
          stLbl: S[0],
          stCls: S[1],
          stSub: d ? `${waits ? 'propuso ' + m : d.by ? d.by : m} · ${haceCuanto(d.en, ahora)}` : waits ? (m ? 'propuso ' + m + ' · ' + S[2] : S[2]) : S[2],
          mCls: x.match === 1 ? '' : 'neg',
          caseCls: '',
          selCls: st.open && st.kind === 'q' && st.sel === x.gkey ? 'sel' : '',
          cta: s === 'apr' || s === 'rej' ? 'Ver decisión' : waits ? (canApprove && !mine ? 'Revisar y decidir' : 'Ver propuesta') : s === 'amb' ? 'Revisar ambigüedad' : 'Revisar posible equivalencia',
          btnCls: (waits && canApprove && !mine) || s === 'sin' || s === 'amb' ? 'btn-secondary' : 'btn-ghost',
          open: openQ(x.gkey),
        }
      })

    /* repositorio: reglas de las firmas + manuales de la sesión + decisiones de la sesión sobre las «por aprobar» */
    const efDe = (m) => ({ canon: m.dst, dom: m.price ? 'assets' : 'money', sign: m.sign, instr: m.instr, cash: m.cash, fee: m.fee, price: m.price })
    const R0 = FE.flatMap((f) =>
      f.reglas.map((m) => {
        const rd = m.st === 'p' ? regDec[m.gkey] : undefined
        const stR = rd ? rd.st : m.st
        return {
          id: m.id,
          gkey: m.gkey,
          firmaId: m.firmaId,
          firma: m.firma,
          type: m.ty,
          cus: m.cus,
          feedS: m.feedS,
          key: m.key,
          desc: m.desc,
          dest: m.fuente === 'tx' || m.fuente === 'reemplazada' ? null : m.dst,
          eff: m.fuente === 'tx' || m.fuente === 'reemplazada' ? efDe(m) : null,
          origin: m.fuente === 'porAprobar' ? 'Persona · alta ' + m.alta : m.fuente === 'reemplazada' ? 'Importada (sistema anterior)' : 'Aprobada · ' + m.maker,
          vig: m.fuente === 'reemplazada' ? fecha(m.vig) + ' al ' + fecha(m.hasta) : m.st === 'p' && stR === 'p' ? 'desde ' + fecha(m.vig) + ' · al aprobar' : 'desde ' + fecha(m.vig),
          ver: m.ver,
          facts: m.facts,
          movs: m.movs,
          st: stR,
          por: m.por,
          maker: m.maker,
          checker: rd ? rd.by : m.checker,
          hist: rd
            ? m.hist.concat([[rd.st === 'v' ? `${rd.by} aprobó la equivalencia · cuatro ojos` : `${rd.by} la rechazó con motivo: «${rd.motivo}» · nada se borra`, haceCuanto(rd.en, ahora)]])
            : m.hist,
          man: false,
          ev: m.ev,
          mot: m.mot,
          sesion: rd,
          clave: EQ_REGLAS,
        }
      }),
    )
    const MAN = Object.entries(man)
      .filter(([, m]) => firmas.includes(m.firmaId))
      .sort((a, b) => b[1].en - a[1].en)
    const R = MAN.map(([gkey, m]) => ({
      id: m.id,
      gkey,
      firmaId: m.firmaId,
      firma: firmaEq(m.firmaId).corto,
      type: m.ty,
      cus: m.cus,
      feedS: m.corrige ? 'corrección de ' + m.corrige : 'creación manual',
      key: m.key,
      desc: m.desc || '—',
      dest: m.ty === 'transaction_type' ? null : m.dst,
      eff: m.ty === 'transaction_type' ? { canon: m.dst, dom: 'money', sign: m.sign, instr: false, cash: true, fee: /Comisi/.test(m.dst) ? 'Custodia' : 'No aplica', price: false } : null,
      origin: 'Manual · ' + m.maker,
      vig: m.st === 'p' ? 'desde ' + fecha(m.vig) + ' · al aprobar' : 'desde ' + fecha(m.vig),
      ver: 1,
      facts: '0',
      movs: [],
      st: m.st,
      maker: m.maker,
      checker: m.checker || '—',
      hist: m.hist,
      man: true,
      mot: m.mot,
      ev: m.ev,
      scope: m.scope,
      raw: m,
    })).concat(R0)
    const openR = (gkey) => () => this.setState({ open: true, kind: 'r', sel: gkey, rej: false, hechos: false })
    const destOf = (r) => r.dest || (r.eff ? r.eff.canon + ' · signo: ' + SIGN[r.eff.sign].toLowerCase() : '—')
    const repo = R.filter((r) => (st.tab !== 'apr' || r.st === 'p') && pass(r, r.key + ' ' + r.desc + ' ' + destOf(r) + ' ' + r.id + ' ' + r.firma)).map((r) => ({
      ...r,
      firmaNombre: nombreFirma(r.firmaId),
      tLbl: TL[r.type],
      dest: destOf(r),
      stLbl: RS[r.st][0],
      stCls: RS[r.st][1],
      selCls: st.open && st.kind === 'r' && st.sel === r.gkey ? 'sel' : '',
      open: openR(r.gkey),
    }))
    const excl = FE.flatMap((f) => f.exclusiones).filter((x) => pass(x, x.what + ' ' + x.why + ' ' + x.lot + ' ' + x.firma)).map((x) => ({ ...x, firmaNombre: nombreFirma(x.firmaId) }))

    /* cifras: conteos de registros, recalculados con lo decidido en la sesión */
    const C = cifras(Q, dec, firmas)
    const affected = C.afectados
    const evaluated = C.evaluados,
      ok = evaluated - affected
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    const waitingQ = C.esperanCola
    const waitingR = R.filter((r) => r.st === 'p').length
    const waiting = waitingQ + waitingR
    const tiles = [
      {
        k: 'Validación de equivalencias',
        v: fmt(ok) + ' de ' + fmt(evaluated),
        s: 'registros del corte ' + CORTE_ROTULO + (varias ? ' · ' + firmas.length + ' clientes' : '') + ' · ' + (affected ? 'con bloqueo' : 'sin bloqueo'),
        sq: affected ? 'err' : 'ok',
        on: false,
        pick: () => this.setState({ tab: 'cola' }),
      },
      {
        k: 'Claves por resolver',
        v: String(unresolved.length),
        s: 'afectan ' + affected + (affected === 1 ? ' registro' : ' registros') + ' de ' + C.cartolas + (C.cartolas === 1 ? ' cartola' : ' cartolas'),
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
        s: R.filter((r) => r.st === 'v').length + ' vigentes · ' + R.filter((r) => r.st === 'r').length + ' reemplazadas · ' + R.filter((r) => r.st === 'p').length + ' por aprobar',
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
    ].map((t) => ({ lbl: t[1], n: String(t[2]), on: st.tab === t[0], pick: () => this.setState({ tab: t[0] }) }))

    /* bosque: una fila por cliente con lo pendiente (solo con «Todos los clientes») */
    const bosque = varias
      ? firmas.map((fid) => {
          const qs = Q.filter((x) => x.firmaId === fid)
          const c = cifras(qs, dec, [fid])
          const porApr = R.filter((r) => r.firmaId === fid && r.st === 'p').length + c.esperanCola
          return {
            id: fid,
            nombre: nombreFirma(fid),
            v: c.sinResolver ? `${c.sinResolver} por resolver · ${c.afectados} ${c.afectados === 1 ? 'registro' : 'registros'}` : 'Sin claves por resolver',
            s: `${porApr} ${porApr === 1 ? 'espera' : 'esperan'} aprobación · ${R.filter((r) => r.firmaId === fid).length} reglas`,
            sq: c.sinResolver ? 'err' : porApr ? 'wait' : 'ok',
            pick: () => P.elegirCliente && P.elegirCliente(fid),
          }
        })
      : []

    /* acciones sobre un caso: cada una escribe en EQ_CASOS (Deshacer restaura el estado anterior de ese caso) */
    const decidir = (x, valor, texto, nota) =>
      EQ_CASOS.hacer(x.gkey, Object.assign({ en: Date.now(), nota }, valor), texto, { detalle: (varias ? nombreFirma(x.firmaId) + ' · ' : '') + nota })
    const aprobarCaso = (x) => {
      const d0 = dec[x.gkey]
      decidir(
        x,
        { st: 'apr', maker: d0 ? d0.maker : x.maker0, by: ME },
        '«' + x.key + '» aprobada por ' + ME,
        'Se reprocesa el lote: ' + x.regs + (x.regs === 1 ? ' registro pasa' : ' registros pasan') + ' a resueltos citando la regla nueva.',
      )
    }
    const proponerCaso = (x) =>
      decidir(
        x,
        { st: x.isAsset || x.isAcc ? 'alta' : 'prop', maker: ME },
        '«' + x.key + '» propuesta',
        'Queda en la cola como «Propuesta» y no se aplica hasta que otra persona la apruebe. Cambia a «Head del BPO · aprueba» arriba para revisarla.',
      )
    const noSe = (x) =>
      decidir(
        x,
        { st: 'cli', maker: makerOf(x) },
        '«No sé» · pregunta enviada a ' + nombreFirma(x.firmaId),
        'Se creó un ítem para el cliente en su vista de cierre; el caso espera su respuesta.',
      )
    const rechazarCaso = (x, motivo) => {
      const d0 = dec[x.gkey]
      decidir(x, { st: 'rej', maker: d0 ? d0.maker : x.maker0, by: ME, motivo }, '«' + x.key + '» rechazada con motivo', 'Motivo: «' + motivo + '». Nada se borra; el caso vuelve a quedar sin regla.')
    }

    /* acciones sobre una regla del repositorio */
    const aprobarRegla = (r) => {
      if (r.man)
        EQ_MANUALES.hacer(
          r.gkey,
          Object.assign({}, r.raw, { st: 'v', checker: ME, hist: r.raw.hist.concat([[ME + ' aprobó la equivalencia · cuatro ojos', 'ahora']]), nota: 'Queda vigente y se aplica desde su fecha a los registros pendientes de ' + r.cus + '.', en: Date.now() }),
          r.id + ' aprobada',
          { detalle: 'Queda vigente desde ' + fecha(r.raw.vig) + '.' },
        )
      else
        EQ_REGLAS.hacer(r.gkey, { st: 'v', by: ME, en: Date.now(), nota: 'Queda vigente y se aplica desde su fecha a los registros pendientes de ' + r.cus + '.' }, r.id + ' aprobada', {
          detalle: (varias ? nombreFirma(r.firmaId) + ' · ' : '') + 'cuatro ojos: la propuso ' + r.maker + '.',
        })
    }
    const rechazarRegla = (r, motivo) => {
      const nota = 'Motivo: «' + motivo + '». La regla no se aplica; nada se borra.'
      if (r.man)
        EQ_MANUALES.hacer(
          r.gkey,
          Object.assign({}, r.raw, { st: 'x', checker: ME, hist: r.raw.hist.concat([[ME + ' rechazó la propuesta: «' + motivo + '»', 'ahora']]), nota, en: Date.now() }),
          r.id + ' rechazada con motivo',
          { detalle: nota },
        )
      else EQ_REGLAS.hacer(r.gkey, { st: 'x', by: ME, motivo, en: Date.now(), nota }, r.id + ' rechazada con motivo', { detalle: nota })
    }
    const retirar = (r) => {
      EQ_MANUALES.hacer(r.gkey, undefined, r.id + ' retirada', { detalle: 'La propuesta manual se retiró antes de aprobarse.' })
      this.setState({ open: false })
    }
    const corregir = (r) =>
      this.setState({
        open: false,
        nwOpen: true,
        nf: {
          firmaId: r.firmaId,
          ty: r.type === 'transaction_type' || r.type === 'asset' || r.type === 'account' ? r.type : 'transaction_type',
          cus: r.cus,
          key: r.key,
          desc: r.desc === '—' ? '' : r.desc,
          dst: r.eff ? r.eff.canon : r.dest,
          sign: r.eff ? r.eff.sign : 'preserve',
          vig: firmaEq(r.firmaId).corte,
          scope: 'Todos los clientes del custodio',
          ev: '',
          mot: '',
          corrige: r.id,
          caseRef: r.id,
        },
      })

    /* panel al 75 %: detalle de un pendiente o de una regla */
    let d
    if (st.kind === 'r') {
      const r = R.find((x) => x.gkey === st.sel) || R[0]
      const rDec = !r.man && r.sesion
      d = {
        tag: 'Regla ' + r.id + ' · ' + TL[r.type] + (varias ? ' · ' + nombreFirma(r.firmaId) : ''),
        stLbl: RS[r.st][0],
        stCls: RS[r.st][1],
        auth: r.st === 'p' ? 'PROPOSED' : r.st === 'x' ? 'REJECTED' : 'APPLIED_APPROVED',
        title: '«' + r.key + '» de ' + r.cus + (r.st === 'p' ? ' se traducirá, al aprobarse, a ' : r.st === 'r' ? ' se traducía a ' : r.st === 'x' ? ' no se traduce (rechazada): proponía ' : ' se traduce a ') + destOf(r).split(' · signo')[0] + '.',
        meta: nombreFirma(r.firmaId) + ' · ' + r.cus + ' · ' + r.feedS + ' · ' + r.vig + ' · versión ' + r.ver + ' · propuso ' + r.maker + (r.st === 'p' ? ' · espera a otra persona' : r.checker && r.checker !== '—' ? (r.st === 'x' ? ' · rechazó ' : ' · aprobó ') + r.checker : ''),
        key: r.key,
        desc: r.desc,
        feed: r.cus + ' · ' + r.feedS,
        info: r.feedS.split(' · ')[0],
        keyCols: r.type === 'transaction_type' ? 'código y glosa según el contrato de la fuente' : 'valor del custodio',
        ccy: 'según la fila',
        type: r.type,
        matchTxt: r.st === 'p' ? '0 · aún no se aplica: espera aprobación' : r.st === 'r' ? '0 · reemplazada; hoy resuelve ' + r.por : r.st === 'x' ? '0 · rechazada' : '1 · se resuelve con esta regla',
        mCls: '',
        hasMatches: false,
        matches: [],
        isRule: true,
        isQueue: false,
        effSub: r.eff ? 'R6 · siete efectos, ninguno admite nulo' : 'R9 · destino con clave del maestro, nunca un texto compuesto',
        sentence: r.eff ? sentence(r.key, r.cus, r.eff) : 'Un «' + r.key + '» de ' + r.cus + ' se traduce a ' + r.dest + '.',
        eff: r.eff
          ? effList(r.eff)
          : r.st === 'p' || r.man
            ? [
                { k: 'Destino', v: r.dest },
                { k: 'Evidencia', v: r.ev || '—' },
                { k: 'Motivo', v: r.mot || '—' },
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
        hechos: st.hechos ? firmaEq(r.firmaId).hechos(r.movs || []) : [],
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
                  { lbl: 'Aprobar', cls: 'btn-primary', off: true, tip: 'Cuatro ojos: no puedes aprobar lo que propusiste', go: () => {} },
                  r.man
                    ? { lbl: 'Retirar propuesta', cls: 'btn-ghost', off: false, tip: 'La propuesta se retira antes de aprobarse', go: () => retirar(r) }
                    : { lbl: 'Cerrar', cls: 'btn-ghost', off: false, tip: '', go: () => this.setState({ open: false }) },
                ]
              : !canApprove
                ? [
                    { lbl: 'Aprobar', cls: 'btn-primary', off: true, tip: 'La aprueba el Head del BPO', go: () => {} },
                    { lbl: 'Rechazar con motivo', cls: 'btn-secondary', off: true, tip: 'Tu rol no decide equivalencias', go: () => {} },
                  ]
                : [
                    { lbl: 'Aprobar', cls: 'btn-primary', off: false, tip: 'Queda vigente desde su fecha; la propuso otra persona (cuatro ojos)', go: () => aprobarRegla(r) },
                    { lbl: 'Rechazar con motivo', cls: 'btn-secondary', off: false, tip: 'El motivo queda en la regla y se audita', go: () => this.setState({ rej: true, mot: '' }) },
                  ]
            : r.st === 'x'
              ? [
                  rDec || r.man
                    ? {
                        lbl: 'Volver a «Por aprobar»',
                        cls: 'btn-secondary',
                        off: false,
                        tip: 'Deshace el rechazo de esta sesión',
                        go: () =>
                          r.man
                            ? EQ_MANUALES.hacer(r.gkey, Object.assign({}, r.raw, { st: 'p', checker: undefined, hist: r.raw.hist.slice(0, -1), en: Date.now() }), r.id + ' vuelve a «Por aprobar»')
                            : EQ_REGLAS.hacer(r.gkey, undefined, r.id + ' vuelve a «Por aprobar»'),
                      }
                    : null,
                  { lbl: 'Cerrar', cls: 'btn-ghost', off: false, tip: '', go: () => this.setState({ open: false }) },
                ].filter(Boolean)
              : r.st === 'v'
                ? [
                    { lbl: 'Proponer corrección', cls: 'btn-secondary', off: false, tip: 'Crea una versión nueva que reemplaza a esta desde una fecha (R11)', go: () => corregir(r) },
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
                      go: () => this.setState({ sel: claveGlobal(r.firmaId, r.por), hechos: false, rej: false }),
                    },
                    { lbl: st.hechos ? 'Ocultar hechos' : 'Ver hechos que resolvió', cls: 'btn-ghost', off: false, tip: '', go: () => this.setState({ hechos: !st.hechos }) },
                  ],
        footNote: 'Una corrida pasada se explica siempre con la regla vigente ese día.',
      }
    } else if (Q.length) {
      const x = Q.find((y) => y.gkey === st.sel) || Q[0]
      const s = stOf(x),
        S = ST[s],
        m = makerOf(x),
        mine = m === ME,
        waits = s === 'prop' || s === 'alta',
        done = s === 'apr' || s === 'rej' || s === 'cli'
      const dx = dec[x.gkey]
      const hist = x.hist.map((h) => ({ t: h[0], at: h[1] }))
      if (dx && dx.maker && dx.st !== 'cli' && dx.maker !== x.maker0) hist.push({ t: dx.maker + ' propuso la equivalencia en esta sesión', at: haceCuanto(dx.en, ahora) })
      if (s === 'apr') hist.push({ t: 'Aprobada por ' + (dx && dx.by) + ' · se reprocesa el lote y los registros pasan a resueltos', at: haceCuanto(dx.en, ahora) })
      if (s === 'rej') hist.push({ t: 'Rechazada por ' + dx.by + ' con motivo: «' + (dx.motivo || '') + '» · nada se borra', at: haceCuanto(dx.en, ahora) })
      if (s === 'cli' && dx) hist.push({ t: '«No sé»: se creó un ítem para ' + nombreFirma(x.firmaId) + ' en su vista de cierre (CAP-UI-CC-01 R5)', at: haceCuanto(dx.en, ahora) })
      const p = x.prop
      const showProp = waits || s === 'apr' || !!st.draft[x.gkey] || s === 'amb'
      const acts = []
      const dec_ = canApprove && !mine
      if (done) {
        if (dx)
          acts.push({
            lbl: 'Reabrir el caso',
            cls: 'btn-secondary',
            off: false,
            tip: 'Vuelve al estado que traía la cola',
            go: () => EQ_CASOS.hacer(x.gkey, undefined, '«' + x.key + '» reabierta'),
          })
        acts.push({ lbl: 'Cerrar', cls: 'btn-ghost', off: false, tip: '', go: () => this.setState({ open: false }) })
      } else if (waits) {
        acts.push({
          lbl: x.isAsset ? 'Aprobar alta' : 'Aprobar',
          cls: 'btn-primary',
          off: !dec_,
          tip: mine ? 'Quien propone no aprueba: la decide otra persona (regla 28)' : !canApprove ? 'Tu rol no aprueba equivalencias' : '',
          go: () => aprobarCaso(x),
        })
        acts.push({ lbl: 'Rechazar con motivo', cls: 'btn-secondary', off: !dec_, tip: mine ? 'Quien propone no decide' : '', go: () => this.setState({ rej: true, mot: '' }) })
        acts.push({ lbl: 'No sé · preguntar al cliente', cls: 'btn-ghost', off: false, tip: '', go: () => noSe(x) })
      } else {
        acts.push({
          lbl: s === 'amb' ? 'Proponer la regla que queda' : x.isAsset ? 'Proponer alta con datos mínimos' : x.isAcc ? 'Proponer alta de portafolio' : 'Proponer homologación',
          cls: 'btn-primary',
          off: false,
          tip: 'Abre la propuesta prearmada; ninguna acción aprueba en el mismo paso',
          go: openQ(x.gkey),
        })
        if (x.sug && s !== 'amb')
          acts.push({ lbl: 'Usar la sugerencia como borrador', cls: 'btn-secondary', off: false, tip: 'Solo precarga los efectos', go: () => this.setState({ draft: Object.assign({}, st.draft, { [x.gkey]: true }) }) })
        acts.push({ lbl: 'Mantener pendiente', cls: 'btn-ghost', off: false, tip: '', go: () => this.setState({ open: false }) })
        acts.push({ lbl: 'No sé · preguntar al cliente', cls: 'btn-ghost', off: false, tip: '', go: () => noSe(x) })
      }
      d = {
        tag: 'Caso ' + x.caso + ' · ' + TL[x.type] + (varias ? ' · ' + nombreFirma(x.firmaId) : ''),
        stLbl: S[0],
        stCls: S[1],
        auth: { sin: 'REVIEW_REQUIRED', amb: 'BLOCKED', prop: 'PROPOSED', alta: 'PROPOSED', apr: 'APPLIED_APPROVED', rej: 'REVIEW_REQUIRED', cli: 'REVIEW_REQUIRED' }[s],
        title:
          s === 'amb'
            ? '«' + x.key + '» de ' + x.cus + ' tiene dos reglas vigentes: sus registros quedan bloqueados.'
            : s === 'apr'
              ? '«' + x.key + '» de ' + x.cus + ' ya tiene una equivalencia aprobada.'
              : '«' + x.key + '» de ' + x.cus + ' no tiene una equivalencia aprobada.',
        meta:
          nombreFirma(x.firmaId) + ' · ' + x.regs + (x.regs === 1 ? ' registro' : ' registros') + ' · ' + x.carts + (x.carts === 1 ? ' cartola' : ' cartolas') + ' · ' + x.feed + (m ? ' · propuso ' + m + (x.at && !dx ? ' el ' + x.at : '') : ''),
        key: x.key,
        desc: x.desc,
        feed: x.feed,
        info: x.info,
        keyCols: x.keyCols,
        ccy: x.ccy,
        type: x.type,
        matchTxt: x.match === 0 ? '0 · sin equivalencia (mapping_required)' : x.match + ' · ambigua (mapping_ambiguous), bloquea',
        mCls: 'neg',
        hasMatches: !!x.matches,
        matches: (x.matches || []).map((y) => ({ t: y[0], at: y[1] })),
        isRule: false,
        isQueue: true,
        rows: x.rows.map((y) => ({ f: y[0], acc: y[1], cli: y[2], amt: y[3], src: y[4], st: s === 'apr' ? 'Resuelto' : 'Sin resolver', stCls: s === 'apr' ? 'c-ok' : 'c-err' })),
        hasSug: !!x.sug && s !== 'amb',
        sug: x.sug || {},
        hasCands: false,
        cands: '',
        hasProp: showProp,
        propT: s === 'amb' ? 'Regla que queda' : 'Equivalencia propuesta',
        propSub: waits ? 'propuso ' + m + ' · la decide otra persona' : st.draft[x.gkey] && s !== 'apr' ? 'borrador precargado con la sugerencia · aún no es una propuesta' : 'siete efectos, ninguno admite nulo (R6)',
        sentence: sentence(x.key, x.cus, p),
        eff: effList(p),
        propNote: 'La política de signo vive en la regla, nunca en el parser (R7). Vigencia desde el ' + CORTE_ROTULO + '; las corridas anteriores no cambian.',
        imp: x.imp.map((n, k) => ({ k: IMPL[k], v: String(n) + (k === 0 ? (n === 1 ? ' cartola' : ' cartolas') : '') })),
        impNote: x.impNote,
        hist,
        acts,
        footNote: waits ? (mine ? 'La propusiste tú: la aprueba otra persona.' : 'Propuso ' + m + '. La decisión queda registrada con quién, cuándo y por qué.') : 'varenne prepara; la decisión es de una persona.',
      }
    } else {
      d = { tag: '', stLbl: '', stCls: '', acts: [], hist: [], eff: [], rows: [], matches: [], imp: [], hechos: [] }
    }

    /* formulario «Nueva equivalencia» (también desde un caso de la cola o como corrección de una regla) */
    const mot = String(st.mot || '')
    const fDef = firmas.includes(st.nf && st.nf.firmaId) ? st.nf.firmaId : firmas[0]
    const F = firmaEq(fDef)
    const nf = Object.assign(
      { firmaId: fDef, ty: 'transaction_type', cus: F.custodios[0], key: '', desc: '', dst: '', sign: 'preserve', vig: F.corte, scope: 'Todos los clientes del custodio', ev: '', mot: '' },
      st.nf || {},
      { firmaId: fDef },
    )
    if (!F.custodios.includes(nf.cus)) nf.cus = F.custodios[0]
    const DST = {
      transaction_type: DST_TX,
      asset: [...F.destinosActivo, 'Activo nuevo (crear en Activos)'],
      account: [...F.destinosCuenta, 'Portafolio nuevo (crear en Carteras)'],
    }
    const setNf = (o) => this.setState({ nf: Object.assign({}, nf, o) })
    const vv = (e) => (e && e.target ? e.target.value : e)
    const dst = nf.dst && DST[nf.ty].indexOf(nf.dst) >= 0 ? nf.dst : DST[nf.ty][0]
    const dup = R.find(
      (r) =>
        r.firmaId === nf.firmaId &&
        r.cus === nf.cus &&
        String(r.key).toLowerCase() === String(nf.key).trim().toLowerCase() &&
        (r.st === 'v' || r.st === 'p') &&
        r.id !== nf.corrige,
    )
    const qx = nf.qRef ? Q.find((y) => y.gkey === nf.qRef) : null
    const qs = qx ? stOf(qx) : '',
      qm = qx ? makerOf(qx) : '',
      qMine = qm === ME,
      qWaits = qs === 'prop' || qs === 'alta',
      qDone = qs === 'apr' || qs === 'rej' || qs === 'cli'
    const qRo = !!qx && (qWaits || qDone)
    const qMot = String(st.qMot || '')
    const closeNw = () => this.setState({ nwOpen: false, nf: null, qRej: false, qMot: '' })
    let qActs = []
    if (qx) {
      if (qDone)
        qActs = [
          dec[qx.gkey]
            ? {
                lbl: 'Reabrir el caso',
                cls: 'btn-secondary',
                off: false,
                tip: 'Vuelve al estado que traía la cola',
                go: () => EQ_CASOS.hacer(qx.gkey, undefined, '«' + qx.key + '» reabierta'),
              }
            : null,
          { lbl: 'Cerrar', cls: 'btn-ghost', off: false, tip: '', go: closeNw },
        ].filter(Boolean)
      else if (qWaits) {
        qActs = [
          {
            lbl: 'Aprobar',
            cls: 'btn-primary',
            off: !canApprove || qMine,
            tip: qMine ? 'Quien propone no aprueba: la decide otra persona' : !canApprove ? 'La aprueba el Head del BPO' : '',
            go: () => {
              aprobarCaso(qx)
              closeNw()
            },
          },
          { lbl: 'Rechazar con motivo', cls: 'btn-secondary', off: !canApprove || qMine, tip: qMine ? 'Quien propone no decide' : '', go: () => this.setState({ qRej: true }) },
          {
            lbl: 'No sé · preguntar al cliente',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: () => {
              noSe(qx)
              closeNw()
            },
          },
        ]
      } else {
        qActs = [
          {
            lbl: qs === 'amb' ? 'Proponer la regla que queda' : 'Proponer para aprobación',
            cls: 'btn-primary',
            off: !String(nf.ev).trim(),
            tip: !String(nf.ev).trim() ? 'La evidencia es obligatoria' : '',
            go: () => {
              if (!String(nf.ev).trim()) return
              proponerCaso(qx)
              closeNw()
            },
          },
          {
            lbl: 'No sé · preguntar al cliente',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: () => {
              noSe(qx)
              closeNw()
            },
          },
          { lbl: 'Mantener pendiente', cls: 'btn-ghost', off: false, tip: '', go: closeNw },
        ]
      }
    }
    const qWho = !qx
      ? ''
      : !canApprove
        ? 'Ves la pantalla como ' + ME + ': solo el Head del BPO aprueba o rechaza. Cambia «Ver como» a Head del BPO para decidirla.'
        : qMine
          ? 'La propusiste tú: aunque seas Head, la aprueba otra persona (cuatro ojos).'
          : 'Puedes aprobarla: eres Head del BPO y no la propusiste tú (la propuso ' + qm + ').'
    const submit = () => {
      if (!String(nf.key).trim() || !String(nf.ev).trim() || dup) return
      const id = siguienteManual(nf.firmaId, man)
      const nota = 'Quedó en «Por aprobar». Cambia a «Head del BPO · aprueba» arriba para revisarla como la otra persona.'
      const m = {
        id,
        firmaId: nf.firmaId,
        ty: nf.ty,
        cus: nf.cus,
        key: nf.key.trim(),
        desc: nf.desc,
        dst,
        sign: nf.sign,
        vig: nf.vig,
        scope: nf.scope,
        ev: nf.ev,
        mot: nf.mot,
        st: 'p',
        maker: ME,
        corrige: nf.corrige,
        hist: [
          [ME + (nf.corrige ? ' propuso una versión nueva de ' + nf.corrige : ' creó la equivalencia a mano') + ' · evidencia: ' + nf.ev, 'en esta sesión'],
          ['Queda por aprobar por otra persona (cuatro ojos)', 'en esta sesión'],
        ],
        nota,
        en: Date.now(),
      }
      EQ_MANUALES.hacer(claveGlobal(nf.firmaId, id), m, id + ' propuesta' + (varias ? ' · ' + nombreFirma(nf.firmaId) : ''), { detalle: nota })
      this.setState({ nwOpen: false, nf: null, tab: 'apr' })
    }
    const nw = {
      isQ: !!qx,
      who: qWaits ? qWho : '',
      hasWho: qWaits,
      notQ: !qx,
      ro: qRo,
      tag: qx ? 'Caso ' + qx.caso + ' · desde la cola' : nf.corrige ? 'Corrección de ' + nf.corrige : 'Creación manual',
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
            regs: nombreFirma(qx.firmaId) + ' · ' + qx.regs + (qx.regs === 1 ? ' registro' : ' registros') + ' en ' + qx.carts + (qx.carts === 1 ? ' cartola' : ' cartolas') + ' · ' + qx.feed,
            hasSug: !!qx.sug,
            sug: qx.sug ? 'Propuesta de varenne: ' + qx.sug.lbl + ' · certeza ' + qx.sug.band + ' · ' + qx.sug.model : '',
            expl: qx.sug ? qx.sug.expl : '',
            hasM: !!qx.matches,
            matches: (qx.matches || []).map((y) => ({ t: y[0], at: y[1] })),
            mTit: qs === 'amb' ? 'Dos reglas vigentes para la misma llave · los registros quedan bloqueados' : '',
            rows: qx.rows.map((y) => ({ f: y[0], acc: y[1] + ' · ' + y[2], amt: y[3], src: y[4] })),
            imp: qx.impNote,
            isAlta: false,
            altaTxt: '',
          }
        : { rows: [], matches: [] },
      qActs,
      qRej: !!st.qRej,
      qMot,
      setQMot: (e) => this.setState({ qMot: vv(e) }),
      qRejOff: qMot.trim().length < 10,
      qRejGo: () => {
        if (qMot.trim().length < 10) return
        rechazarCaso(qx, qMot.trim())
        closeNw()
      },
      open: !!st.nwOpen,
      openF: () => this.setState({ nwOpen: true, nf: null }),
      close: closeNw,
      f: nf,
      fromCase: !!nf.caseRef,
      caseRef: nf.caseRef || '',
      varias,
      firmaOpts: firmas.map((id) => ({ v: id, l: nombreFirma(id), sel: id === nf.firmaId })),
      setFirma: (e) => this.setState({ nf: Object.assign({}, nf, { firmaId: vv(e), cus: firmaEq(vv(e)).custodios[0], dst: '', scope: 'Todos los clientes del custodio' }) }),
      types: [
        ['transaction_type', 'Tipo de movimiento'],
        ['asset', 'Activo'],
        ['account', 'Cuenta o portafolio'],
      ].map((t) => ({ l: t[1], on: String(nf.ty === t[0]), pick: () => setNf({ ty: t[0], dst: '' }) })),
      cusOpts: F.custodios.map((c) => ({ v: c, sel: nf.cus === c })),
      setCus: (e) => setNf({ cus: vv(e) }),
      keyL: nf.ty === 'transaction_type' ? 'Código del custodio' : nf.ty === 'asset' ? 'Nemotécnico o código del custodio' : 'Cuenta o root del custodio',
      keyPh: nf.ty === 'transaction_type' ? 'Ej.: ABONO VARIOS REF 4471' : nf.ty === 'asset' ? 'Ej.: ' + F.ejemploActivo : 'Ej.: ' + F.ejemploCuenta,
      setKey: (e) => setNf({ key: vv(e) }),
      setDesc: (e) => setNf({ desc: vv(e) }),
      setVig: (e) => setNf({ vig: vv(e) }),
      setEv: (e) => setNf({ ev: vv(e) }),
      setMot: (e) => setNf({ mot: vv(e) }),
      dstL: nf.ty === 'transaction_type' ? 'Se registra en varenne como' : nf.ty === 'asset' ? 'Activo del maestro' : 'Portafolio de varenne',
      dstOpts: DST[nf.ty].map((x) => ({ v: x, sel: x === dst })),
      setDst: (e) => setNf({ dst: vv(e) }),
      isTx: nf.ty === 'transaction_type',
      signOpts: Object.keys(SIGN).map((s) => ({ v: s, l: SIGN[s], sel: nf.sign === s })),
      setSign: (e) => setNf({ sign: vv(e) }),
      scopeOpts: ['Todos los clientes del custodio', ...F.familias.map((f) => 'Solo ' + f)].map((s) => ({ v: s, sel: nf.scope === s })),
      setScope: (e) => setNf({ scope: vv(e) }),
      sentence: !String(nf.key).trim()
        ? 'Completa el código del custodio.'
        : nf.ty === 'transaction_type'
          ? sentence(nf.key.trim(), nf.cus, { canon: dst, dom: 'money', sign: nf.sign, instr: false, cash: true, fee: /Comisi/.test(dst) ? 'Custodia' : 'No aplica', price: false })
          : 'Un «' + nf.key.trim() + '» de ' + nf.cus + ' se traduce a ' + dst + '.',
      check: dup
        ? 'Ya existe una regla ' + (dup.st === 'p' ? 'por aprobar' : 'vigente') + ' con esta llave (' + dup.id + '): corrige esa en vez de crear otra.'
        : 'Sin conflicto con reglas vigentes. ' + (/crear en/.test(dst) ? 'Primero crea el destino; la equivalencia queda esperando que exista.' : ''),
      off: !String(nf.key).trim() || !String(nf.ev).trim() || !!dup,
      foot: qx
        ? qWaits
          ? canApprove && !qMine
            ? 'Revisa la evidencia antes de decidir.'
            : 'Aprobar y rechazar están desactivados: mira «Quién decide».'
          : qDone
            ? ''
            : !String(nf.ev).trim()
              ? 'La evidencia es obligatoria.'
              : 'Al proponer queda «Propuesta» en la cola; no se aplica hasta que otra persona la apruebe.'
        : !String(nf.ev).trim()
          ? 'La evidencia es obligatoria.'
          : 'Al proponer, queda en «Por aprobar» y no se aplica hasta que otra persona la apruebe.',
      submit,
    }

    /* aviso de la última acción de la sesión en esta pantalla (desaparece al deshacerla) */
    const u = P.ultimo
    let note = { has: false, t: '', d: '' }
    if (u) {
      const mapa = u.clave === EQ_CASOS.clave ? dec : u.clave === EQ_MANUALES.clave ? man : regDec
      const v = mapa[u.entidad]
      note = { has: true, t: u.texto + ' · ' + haceCuanto(u.en, ahora) + '.', d: (v && v.nota) || '' }
    }

    const rechazoRegla = st.kind === 'r'
    return {
      meta: META + (varias ? ' · ' + firmas.length + ' clientes del BPO' : ' · ' + nombreFirma(firmas[0])),
      custodios: [...new Set(FE.flatMap((f) => f.custodios))].sort(),
      nw,
      varias,
      bosque,
      roles: [
        ['asis', PERSONA_SESION + ' · propone'],
        ['head', 'Head del BPO · aprueba'],
      ].map((r) => ({ lbl: r[1], on: rol === r[0], pick: () => P.setRol && P.setRol(r[0]) })),
      sum: unresolved.length
        ? unresolved.length +
          (unresolved.length === 1 ? ' texto de los archivos del corte no tiene equivalencia aprobada' : ' textos de los archivos del corte no tienen equivalencia aprobada') +
          (varias ? ' en ' + new Set(unresolved.map((x) => x.firmaId)).size + ' clientes' : '') +
          ' y bloquean ' +
          affected +
          (affected === 1 ? ' registro.' : ' registros.')
        : 'Todos los textos de los archivos del corte tienen equivalencia aprobada.',
      sumSub: 'Los registros afectados no se publican hasta que una persona apruebe la regla y otra distinta la haya propuesto. Ningún modelo escribe una regla (regla 16).',
      tiles,
      ab: C.porTipo,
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
      note,
      open: st.open && !!d.tag,
      d,
      rejOpen: st.rej,
      rejOff: mot.trim().length < 10,
      setMot: (e) => this.setState({ mot: val(e) }),
      cancelRej: () => this.setState({ rej: false, mot: '' }),
      doReject: () => {
        if (mot.trim().length < 10) return
        if (rechazoRegla) {
          const r = R.find((x) => x.gkey === st.sel)
          if (r) rechazarRegla(r, mot.trim())
        } else {
          const x = Q.find((y) => y.gkey === st.sel) || Q[0]
          if (x) rechazarCaso(x, mot.trim())
        }
        this.setState({ rej: false, mot: '' })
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
