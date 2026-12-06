// @ts-nocheck
// Origen: CliSolic.dc.html · lógica heredada (clase Component). Las solicitudes salen de clisolic.json más lo hecho
// en la sesión (props.tickets = TICKETS, props.seguimiento = SEGUIMIENTO_SOLICITUDES; ver ./CliSolic.sesion.ts).
// Crear, responder, escribir y reabrir escriben en esas claves con «Deshacer» (src/comp/sesion.ts).
import { DCLogic } from '@/comp/dc'
import { SEGUIMIENTO_SOLICITUDES, TICKETS, siguienteTicket } from '@/comp/sesion'
import { SOLICITUDES, FAMILIAS_SOLICITUD, OBJETIVOS, HOY_SOLICITUDES } from './CliSolic.datos'
import { numeroSolicitud, solicitudesConSesion } from './CliSolic.sesion'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      q: '',
      fSt: -1,
      fTyp: 'todos',
      mine: false,
      sort: 'id',
      dir: 'desc',
      dr: '',
      sel: '',
      full: false,
      reply: '',
      errReply: false,
      nf: this.nfBlank(),
    }
  }
  cliSt() {
    return [
      {
        n: 'Recibida',
        sq: 'pend',
        ch: 'c-pend',
        hint: 'varenne la recibió y la asignará a una persona.',
      },
      {
        n: 'En curso',
        sq: 'proc',
        ch: 'c-proc',
        hint: 'Una persona de varenne la está trabajando.',
      },
      {
        n: 'Esperamos tu respuesta',
        sq: 'wait',
        ch: 'c-wait',
        hint: 'varenne necesita un dato tuyo. El plazo queda en pausa hasta que respondas.',
      },
      {
        n: 'En verificación',
        sq: 'resp',
        ch: 'c-resp',
        hint: 'Otra persona de varenne la revisa antes de darla por resuelta.',
      },
      {
        n: 'Resuelta',
        sq: 'ok',
        ch: 'c-ok',
        hint: 'Resuelta. Puedes reabrirla si algo sigue mal.',
      },
    ]
  }
  nfBlank() {
    return {
      fam: 'Todas las familias',
      typ: 'Consulta',
      title: '',
      body: '',
      urg: 'Normal',
      errT: false,
      errD: false,
    }
  }
  norm(x) {
    return (x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  }
  passOther(t) {
    const s = this.state
    if (s.fTyp !== 'todos' && t.typ !== s.fTyp) return false
    if (s.mine && t.st !== 2) return false
    const q = this.norm(s.q).trim()
    if (q && this.norm(t.id + ' ' + t.title + ' ' + t.fam).indexOf(q) < 0) return false
    return true
  }
  plazo(t) {
    return t.plazo
  }
  turn(t) {
    if (t.st === 2) return { sq: 'wait', txt: 'Te toca a ti', sub: 'Responde para seguir' }
    if (t.st === 4) return { sq: 'none', txt: 'Nadie', sub: 'Resuelta' }
    return { sq: 'proc', txt: 'varenne', sub: t.asg ? 'La lleva ' + t.asg : 'Sin asignar todavía' }
  }
  dec(t) {
    const st = this.cliSt()[t.st],
      p = this.plazo(t),
      tu = this.turn(t)
    return {
      id: t.id,
      title: t.title,
      fam: t.fam,
      typ: t.typ,
      ch: st.ch,
      sq: st.sq,
      stName: st.n,
      turnSq: tu.sq,
      turn: tu.txt,
      turnSub: tu.sub,
      pSq: p.sq,
      pTxt: p.txt,
      pSub: p.sub,
      hasBar: !!p.bar,
      pct: p.pct || 0,
      barCls: p.bcls || '',
    }
  }
  closeDr() {
    this.setState({ dr: '', full: false, reply: '', errReply: false })
  }
  /** Solicitudes de origen + las de la sesión (creadas, respondidas, reabiertas). */
  todas() {
    const p = this.props
    return solicitudesConSesion(SOLICITUDES, p.tickets || {}, p.seguimiento || {}, p.ahora || Date.now())
  }
  tsel(ts) {
    const s = this.state
    return ts.filter(function (t) {
      return t.id === s.sel
    })[0]
  }
  /** Agrega un paso del cliente a la solicitud (con Deshacer, que quita solo ese paso). */
  paso(id, paso, texto, detalle) {
    const antes = SEGUIMIENTO_SOLICITUDES.get(id)
    SEGUIMIENTO_SOLICITUDES.hacer(
      id,
      { pasos: (antes ? antes.pasos : []).concat([paso]) },
      texto,
      detalle ? { detalle: detalle } : {},
    )
    this.setState({ reply: '', errReply: false })
  }
  renderVals() {
    const s = this.state,
      self = this,
      ST = this.cliSt(),
      ts = this.todas()
    const base = ts.filter(function (t) {
      return self.passOther(t)
    })
    const counts = ST.map(function (x, i) {
      return base.filter(function (t) {
        return t.st === i
      }).length
    })
    const rowsRaw = base.filter(function (t) {
      return s.fSt < 0 || t.st === s.fSt
    })
    const idn = function (t) {
      return numeroSolicitud(t.id)
    }
    const keys = {
      id: idn,
      title: function (t) {
        return t.title.toLowerCase()
      },
      st: function (t) {
        return t.st
      },
      turn: function (t) {
        return t.st === 2 ? 0 : t.st === 4 ? 2 : 1
      },
      plazo: function (t) {
        return t.st === 4 ? 99999 : t.st === 2 ? 99998 : t.restanteMin
      },
    }
    const kf = keys[s.sort] || idn
    const sorted = rowsRaw.slice().sort(function (a, b) {
      const x = kf(a),
        y = kf(b)
      const r = x < y ? -1 : x > y ? 1 : idn(b) - idn(a)
      return s.dir === 'asc' ? r : -r
    })
    const rows = sorted.map(function (t) {
      return Object.assign(self.dec(t), {
        selStr: String(s.dr === 't' && s.sel === t.id),
        open: function () {
          self.setState({ dr: 't', sel: t.id, full: false, reply: '', errReply: false })
        },
      })
    })
    const heads = [
      ['id', 'Número', 'desc'],
      ['title', 'Solicitud', 'asc'],
      ['st', 'Estado', 'asc'],
      ['turn', 'Le toca a', 'asc'],
      ['plazo', 'Plazo de varenne', 'asc'],
    ].map(function (h) {
      const on = s.sort === h[0]
      return {
        label: h[1],
        on: on,
        cls: on ? 'on' : '',
        sort: on ? (s.dir === 'asc' ? 'ascending' : 'descending') : 'none',
        car: s.dir === 'asc' ? 'M6 12l4-4 4 4' : 'M6 8l4 4 4-4',
        pick: function () {
          self.setState(
            s.sort === h[0] ? { dir: s.dir === 'asc' ? 'desc' : 'asc' } : { sort: h[0], dir: h[2] },
          )
        },
      }
    })
    const typOpts = [{ v: 'todos', l: 'Tipo: todos', sel: s.fTyp === 'todos' }].concat(
      ['Consulta', 'Dato', 'Soporte', 'Mejora'].map(function (n) {
        return { v: n, l: n, sel: s.fTyp === n }
      }),
    )
    const hasF = !!s.q || s.fSt >= 0 || s.fTyp !== 'todos' || s.mine
    const T0 = s.dr === 't' ? this.tsel(ts) : null,
      hasDr = s.dr === 'new' || !!T0,
      drT = !!T0,
      drNew = s.dr === 'new' && !T0
    const T = T0 || {
      id: '',
      title: '',
      fam: '',
      typ: 'Consulta',
      sev: null,
      st: 0,
      asg: null,
      r2: 0,
      t1: 0,
      t2: 0,
      created: HOY_SOLICITUDES,
      creadaCuando: '',
      plazo: { sq: 'none', txt: '', sub: '', bar: false },
      need: '',
      met: null,
      acts: [],
    }
    const d = this.dec(T),
      cur = T.st,
      obj = T.sev ? OBJETIVOS[T.sev] : null,
      tu = this.turn(T)
    const lastQ = T.acts
      .filter(function (a) {
        return a.kind === 'm' && a.who !== 'Tú'
      })
      .slice(-1)[0]
    const sel = Object.assign(d, {
      prio: T.sev || 'La define varenne',
      turnSq: tu.sq,
      turn: tu.txt,
      need: T.need,
      createdTxt: 'Creada ' + T.creadaCuando,
      waiting: cur === 2,
      waitTxt: lastQ
        ? lastQ.who + ' te hizo una pregunta el ' + lastQ.cuando + '. Respóndela abajo.'
        : '',
      closed: cur === 4,
      canReply: cur !== 4,
      replyLabel: cur === 2 ? 'Tu respuesta' : 'Agregar un mensaje para varenne',
      replyBtn: cur === 2 ? 'btn-primary' : 'btn-secondary',
      replyCta: cur === 2 ? 'Enviar respuesta' : 'Enviar mensaje',
      o1: obj ? obj[0] : 'Al recibirla',
      o2: obj ? obj[1] : 'Al recibirla',
      pNote: obj
        ? 'Prioridad ' + T.sev + '. Horas hábiles, lunes a viernes de 09:00 a 18:00.'
        : 'varenne define la prioridad al recibirla y desde ese momento corre el plazo.',
      acts: T.acts
        .slice()
        .reverse()
        .map(function (a) {
          const isSt = a.kind === 's',
            isCm = a.kind === 'm' || a.kind === 'c'
          return {
            isSt: isSt,
            isCm: isCm,
            isOt: !isSt && !isCm,
            sq: isSt ? ST[a.st || 1].sq : '',
            who: a.who,
            text: a.txt,
            when: a.cuando,
            hasBody: !!a.body && a.kind === 'm',
            body: a.body || '',
            ini:
              a.who === 'Tú'
                ? 'T'
                : a.who === 'varenne'
                  ? 'v'
                  : a.who
                      .split(' ')
                      .map(function (w) {
                        return w.charAt(0)
                      })
                      .join('')
                      .slice(0, 2),
            avCls: a.who === 'Tú' ? '' : 'v',
          }
        }),
    })
    const f = s.nf,
      hints = {
        Consulta: 'Quieres saber algo.',
        Dato: 'Una cifra, un precio o un movimiento no está bien.',
        Soporte: 'Algo no funciona o necesitas un acceso.',
        Mejora: 'Quieres que algo cambie o se agregue.',
      }
    const fams = FAMILIAS_SOLICITUD
    const setNf = function (o) {
      self.setState({ nf: Object.assign({}, self.state.nf, o) })
    }
    const nf = {
      title: f.title,
      body: f.body,
      errT: f.errT,
      errD: f.errD,
      errTStr: String(f.errT),
      errDStr: String(f.errD),
      typHint: hints[f.typ],
      famOpts: fams.map(function (n) {
        return { v: n, l: n, sel: f.fam === n }
      }),
      typs: ['Consulta', 'Dato', 'Soporte', 'Mejora'].map(function (g) {
        return {
          name: g,
          on: String(f.typ === g),
          pick: function () {
            setNf({ typ: g })
          },
        }
      }),
      urgs: ['Normal', 'Urgente'].map(function (g) {
        return {
          name: g,
          on: String(f.urg === g),
          pick: function () {
            setNf({ urg: g })
          },
        }
      }),
    }
    return {
      tiles: ST.map(function (x, i) {
        return {
          name: x.n,
          sq: x.sq,
          n: counts[i],
          onStr: String(s.fSt === i),
          title: 'Filtrar por «' + x.n + '»',
          pick: function () {
            self.setState({ fSt: s.fSt === i ? -1 : i })
          },
        }
      }),
      q: s.q,
      onQ: function (e) {
        self.setState({ q: e.target.value })
      },
      typOpts: typOpts,
      onTyp: function (e) {
        self.setState({ fTyp: e.target.value })
      },
      mineStr: String(s.mine),
      toggleMine: function () {
        self.setState({ mine: !s.mine })
      },
      hasF: hasF,
      clearF: function () {
        self.setState({ q: '', fSt: -1, fTyp: 'todos', mine: false })
      },
      infoTxt:
        'Mostrando ' +
        sorted.length +
        ' de ' +
        ts.length +
        ' solicitudes · 30 nov 2026',
      noRes: sorted.length === 0,
      hasRows: sorted.length > 0,
      heads: heads,
      rows: rows,
      openNew: function () {
        self.setState({ dr: 'new', sel: '', full: false, nf: self.nfBlank() })
      },
      hasDr: hasDr,
      drT: drT,
      drNew: drNew,
      fullCls: s.full ? 'full' : '',
      closeDr: function () {
        self.closeDr()
      },
      toggleFull: function () {
        self.setState({ full: !s.full })
      },
      dAria: drT ? 'Solicitud ' + T.id : 'Nueva solicitud',
      dTag: drT ? T.id : 'Nueva solicitud',
      dCrumb: drT ? T.id : 'Nueva',
      dTitle: drT ? T.title : 'Pídele algo a varenne',
      dMeta: drT
        ? T.fam + ' · ' + T.typ + ' · creada ' + T.creadaCuando
        : 'Te respondemos aquí. No hace falta escribir un correo.',
      sel: sel,
      reply: s.reply,
      onReply: function (e) {
        self.setState({ reply: e.target.value, errReply: false })
      },
      errReply: s.errReply,
      errReplyStr: String(s.errReply),
      sendReply: function () {
        const b = (s.reply || '').trim()
        if (!b) {
          self.setState({ errReply: true })
          return
        }
        const wasWait = T.st === 2
        self.paso(
          T.id,
          { tipo: wasWait ? 'respuesta' : 'mensaje', texto: b, en: Date.now() },
          wasWait ? 'Respuesta enviada · ' + T.id : 'Mensaje enviado a varenne · ' + T.id,
          wasWait ? 'El plazo de varenne vuelve a correr.' : T.title,
        )
      },
      reopen: function () {
        self.paso(T.id, { tipo: 'reabrir', en: Date.now() }, T.id + ' reabierta', 'varenne la retoma y define un plazo nuevo.')
      },
      nf: nf,
      nvFam: function (e) {
        setNf({ fam: e.target.value })
      },
      nvTitle: function (e) {
        setNf({ title: e.target.value, errT: false })
      },
      nvBody: function (e) {
        setNf({ body: e.target.value, errD: false })
      },
      nvSend: function () {
        const ti = f.title.trim(),
          bo = f.body.trim()
        if (!ti || !bo) {
          setNf({ errT: !ti, errD: !bo })
          return
        }
        const numero = siguienteTicket()
        TICKETS.hacer(
          numero,
          {
            numero: numero,
            titulo: ti,
            detalle: bo,
            urgente: f.urg === 'Urgente',
            origen: '/cliente/clisolic',
            referencias: f.fam === 'Todas las familias' ? [] : [f.fam],
            lado: 'cliente',
            en: Date.now(),
            familia: f.fam,
            tipo: f.typ,
          },
          numero + ' enviada a varenne',
          { detalle: ti, textoDeshecho: 'Solicitud ' + numero + ' retirada' },
        )
        self.setState({ dr: 't', sel: numero, q: '', fSt: -1, fTyp: 'todos', mine: false, nf: self.nfBlank() })
      },
    }
  }
}

export default Component
