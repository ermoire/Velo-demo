// @ts-nocheck
// Origen: CliSolic.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      ts: this.cliTickets(),
      nextN: 419,
      ck: 0,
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
      toast: '',
      canUndo: false,
      last: null,
      nf: this.nfBlank(),
    }
  }
  cliNow() {
    return '2026-09-22 10:42'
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
  cliTickets() {
    return [
      {
        id: 'SUP-0417',
        title: 'El precio del FIP CHL Infraestructura llega con 3 días de atraso',
        fam: 'Fundación Lirquén',
        typ: 'Dato',
        sev: 'Crítico',
        st: 1,
        asg: 'Camila Soto',
        r2: 50,
        t1: 60,
        t2: 240,
        created: '2026-09-22 08:58',
        need: 'El último precio recibido es del 18 sep y deja desfasadas las carteras que lo tienen. ¿Es atraso del proveedor o de la carga?',
        met: null,
        link: 'Problema PRB-0003 · precios con atraso',
        acts: [
          {
            ts: '2026-09-22 08:58',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'El último precio recibido es del 18 sep y deja desfasadas las carteras que lo tienen. ¿Es atraso del proveedor o de la carga?',
          },
          {
            ts: '2026-09-22 09:06',
            who: 'Camila Soto',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-22 09:12',
            who: 'Camila Soto',
            kind: 'm',
            txt: 'te escribió',
            body: 'Estamos revisando si el proveedor publicó el precio del 21 sep. Te avisamos antes de las 11:30.',
          },
        ],
      },
      {
        id: 'SUP-0415',
        title: 'Agregar el atributo ESG a todos los fondos mutuos',
        fam: 'Todas las familias',
        typ: 'Mejora',
        sev: 'Menor',
        st: 1,
        asg: 'Valentina Ríos',
        r2: 1190,
        t1: 540,
        t2: 1620,
        created: '2026-09-21 17:48',
        need: 'Quiero un atributo «ESG» en la ficha de todos los fondos mutuos para poder filtrarlos en Carteras y en el Cubo.',
        met: null,
        link: 'Cambio · pull request #214',
        acts: [
          {
            ts: '2026-09-21 17:48',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'Quiero un atributo «ESG» en la ficha de todos los fondos mutuos para poder filtrarlos en Carteras y en el Cubo.',
          },
          {
            ts: '2026-09-22 09:40',
            who: 'Valentina Ríos',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
        ],
      },
      {
        id: 'SUP-0414',
        title: 'El benchmark de Pondera Balanceado debe usar el IPSA total return',
        fam: 'Familia Rojas',
        typ: 'Mejora',
        sev: 'Menor',
        st: 2,
        asg: 'Camila Soto',
        r2: 900,
        t1: 540,
        t2: 1620,
        created: '2026-09-17 10:02',
        need: 'El benchmark hoy usa el IPSA de precio. Quiero el IPSA total return, con dividendos reinvertidos.',
        met: null,
        link: null,
        acts: [
          {
            ts: '2026-09-17 10:02',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'El benchmark hoy usa el IPSA de precio. Quiero el IPSA total return, con dividendos reinvertidos.',
          },
          {
            ts: '2026-09-17 10:20',
            who: 'Camila Soto',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-18 09:12',
            who: 'Camila Soto',
            kind: 's',
            st: 2,
            txt: 'espera tu respuesta · el plazo queda en pausa',
          },
          {
            ts: '2026-09-18 09:14',
            who: 'Camila Soto',
            kind: 'm',
            txt: 'te escribió',
            body: '¿Desde qué fecha cambiamos el benchmark? Recalcular toda la historia cambia la rentabilidad ya informada.',
          },
        ],
      },
      {
        id: 'SUP-0412',
        title: 'Aclarar la base de días de los bonos chilenos de tasa fija',
        fam: 'Todas las familias',
        typ: 'Consulta',
        sev: 'Material',
        st: 2,
        asg: 'Camila Soto',
        r2: 300,
        t1: 240,
        t2: 540,
        created: '2026-09-20 11:05',
        need: 'Necesito saber qué base de días usa hoy la valorización de los bonos chilenos de tasa fija.',
        met: null,
        link: null,
        acts: [
          {
            ts: '2026-09-20 11:05',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'Necesito saber qué base de días usa hoy la valorización de los bonos chilenos de tasa fija.',
          },
          {
            ts: '2026-09-20 11:30',
            who: 'Camila Soto',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-20 15:02',
            who: 'Camila Soto',
            kind: 's',
            st: 2,
            txt: 'espera tu respuesta · el plazo queda en pausa',
          },
          {
            ts: '2026-09-20 15:04',
            who: 'Camila Soto',
            kind: 'm',
            txt: 'te escribió',
            body: 'Los 14 bonos usan ACT/360. ¿Hay alguno con otra base que debamos respetar?',
          },
        ],
      },
      {
        id: 'SUP-0409',
        title: 'Clasificar las transferencias entre custodios del 15 al 17 sep',
        fam: 'Todas las familias',
        typ: 'Dato',
        sev: 'Material',
        st: 3,
        asg: 'Camila Soto',
        r2: 70,
        t1: 240,
        t2: 540,
        created: '2026-09-21 16:10',
        need: 'Hay 9 transferencias entre custodios sin clasificar. Quiero que queden como «Transferencia» y no como aportes o retiros.',
        met: null,
        link: null,
        acts: [
          {
            ts: '2026-09-21 16:10',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'Hay 9 transferencias entre custodios sin clasificar. Quiero que queden como «Transferencia» y no como aportes o retiros.',
          },
          {
            ts: '2026-09-21 16:40',
            who: 'Camila Soto',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-22 09:12',
            who: 'Camila Soto',
            kind: 's',
            st: 3,
            txt: 'la está verificando',
          },
        ],
      },
      {
        id: 'SUP-0405',
        title: 'Mostrar la caja como porcentaje en la cartola consolidada',
        fam: 'Todas las familias',
        typ: 'Mejora',
        sev: 'Informativo',
        st: 4,
        asg: 'Camila Soto',
        r2: null,
        t1: 540,
        t2: 2700,
        created: '2026-08-24 15:20',
        need: 'Quiero ver cuánto pesa la caja en cada cuenta, junto a las posiciones.',
        met: true,
        link: null,
        acts: [
          {
            ts: '2026-08-24 15:20',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'Quiero ver cuánto pesa la caja en cada cuenta, junto a las posiciones.',
          },
          { ts: '2026-09-02 11:30', who: 'Camila Soto', kind: 's', st: 4, txt: 'la resolvió' },
        ],
      },
      {
        id: 'SUP-0402',
        title: 'Avisar por correo cuando varenne cierre el mes',
        fam: 'Todas las familias',
        typ: 'Mejora',
        sev: 'Informativo',
        st: 4,
        asg: 'Valentina Ríos',
        r2: null,
        t1: 540,
        t2: 2700,
        created: '2026-08-19 09:10',
        need: 'Quiero recibir un correo cuando termine el cierre de cada mes.',
        met: true,
        link: null,
        acts: [
          {
            ts: '2026-08-19 09:10',
            who: 'Tú',
            kind: 'c',
            txt: 'creaste la solicitud',
            body: 'Quiero recibir un correo cuando termine el cierre de cada mes.',
          },
          { ts: '2026-08-26 16:40', who: 'Valentina Ríos', kind: 's', st: 4, txt: 'la resolvió' },
        ],
      },
    ]
  }
  cliVals() {
    return [
      {
        id: 'VAL-0207',
        title: 'Aporte del 16 sep que Credicorp aún no informa',
        fam: 'Fundación Lirquén',
        typ: 'Revisar',
        ask: 'Falta en la cartola de Credicorp un aporte del 16 sep. ¿Puedes confirmar el monto y la fecha?',
        impact: 'El cierre sigue descuadrado en −4,4 M CLP y la familia no se publica.',
        limit: '2026-09-22 18:00',
        st: 2,
        reply: 'Fue un aporte de CLP 4.400.000 el 16 sep. Adjunto el comprobante.',
        acts: [
          { ts: '2026-09-21 16:00', who: 'varenne', kind: 'e', txt: 'te hizo esta pregunta' },
          {
            ts: '2026-09-22 09:58',
            who: 'Tú',
            kind: 'm',
            txt: 'respondiste',
            body: 'Fue un aporte de CLP 4.400.000 el 16 sep. Adjunto el comprobante.',
          },
        ],
      },
      {
        id: 'VAL-0206',
        title: 'Dos movimientos del 15 sep con la misma referencia',
        fam: 'Inversiones Pehuén',
        typ: 'Aclarar',
        ask: 'Hay dos movimientos del 15 sep con la referencia 884120. ¿Son dos operaciones o una repetida?',
        impact: 'Si no respondes, se conserva uno y se deja el otro como duplicado a revisar.',
        limit: '2026-09-23 18:00',
        st: 1,
        reply: null,
        acts: [{ ts: '2026-09-21 17:20', who: 'varenne', kind: 'e', txt: 'te hizo esta pregunta' }],
      },
      {
        id: 'VAL-0205',
        title: 'Movimiento sin clasificar del 16 sep',
        fam: 'Familia Aliaga',
        typ: 'Aclarar',
        ask: 'El 16 sep hay un egreso de CLP 3.200.000 sin clasificar. ¿Es una comisión, un retiro u otro?',
        impact: 'La familia queda sin publicar en el cierre de hoy.',
        limit: '2026-09-22 18:00',
        st: 1,
        reply: null,
        acts: [{ ts: '2026-09-21 15:45', who: 'varenne', kind: 'e', txt: 'te hizo esta pregunta' }],
      },
      {
        id: 'VAL-0200',
        title: 'Rescate parcial del fondo Deuda Corporativa',
        fam: 'Familia Rojas',
        typ: 'Confirmar',
        ask: '¿Confirmas el rescate parcial de 8.900 cuotas del 14 sep?',
        impact: 'Se mantiene como provisional.',
        limit: '2026-09-19 18:00',
        st: 3,
        reply: 'Confirmado.',
        acts: [
          { ts: '2026-09-18 11:00', who: 'varenne', kind: 'e', txt: 'te hizo esta pregunta' },
          { ts: '2026-09-18 15:20', who: 'Tú', kind: 'm', txt: 'respondiste', body: 'Confirmado.' },
          {
            ts: '2026-09-19 09:00',
            who: 'varenne',
            kind: 's',
            txt: 'aceptó tu respuesta y cerró la pregunta',
          },
        ],
      },
    ]
  }
  cliSla() {
    return [
      { sev: 'Crítico', res: 2, met: 2 },
      { sev: 'Material', res: 11, met: 10 },
      { sev: 'Menor', res: 8, met: 8 },
      { sev: 'Informativo', res: 5, met: 5 },
    ]
  }
  cliTeam() {
    return [
      { n: 'Camila Soto', r: 'Analista BPO' },
      { n: 'Valentina Ríos', r: 'Soporte' },
      { n: 'Cristian', r: 'Jefe de operaciones' },
    ]
  }

  MN() {
    return ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  }
  dm(iso) {
    const p = iso.slice(0, 10).split('-')
    return parseInt(p[2], 10) + ' ' + this.MN()[parseInt(p[1], 10) - 1]
  }
  days(iso) {
    const p = iso.slice(0, 10).split('-')
    return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(2026, 8, 22)) / 86400000)
  }
  when(ts) {
    const d = this.days(ts)
    return (d === 0 ? 'hoy' : d === -1 ? 'ayer' : this.dm(ts)) + ' · ' + ts.slice(11, 16)
  }
  stamp(ck) {
    const t = 645 + ck * 3,
      h = Math.floor(t / 60),
      m = t % 60
    return '2026-09-22 ' + ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2)
  }
  hm(m) {
    const d = Math.floor(m / 540),
      h = Math.floor((m % 540) / 60),
      mi = m % 60,
      o = []
    if (d) o.push(d + (d === 1 ? ' día' : ' días'))
    if (h) o.push(h + ' h')
    if (mi && !d) o.push(mi + ' min')
    return o.join(' ') || '0 min'
  }
  OBJ() {
    return {
      Crítico: ['1 h', '4 h'],
      Material: ['4 h', '1 día'],
      Menor: ['1 día', '3 días'],
      Informativo: ['1 día', '5 días'],
    }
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
    if (t.st === 4)
      return t.met === true
        ? { sq: 'ok', txt: 'Cumplido', sub: 'Resuelta dentro del plazo', bar: false }
        : t.met === false
          ? { sq: 'err', txt: 'Fuera de plazo', sub: 'Resuelta con atraso', bar: false }
          : { sq: 'none', txt: 'Resuelta', sub: '', bar: false }
    if (!t.sev)
      return {
        sq: 'pend',
        txt: 'La define varenne',
        sub: 'Prioridad y plazo al recibirla',
        bar: false,
      }
    const left = t.r2,
      pct = Math.max(0, Math.min(100, Math.round(((t.t2 - t.r2) / t.t2) * 100)))
    if (t.st === 2)
      return {
        sq: 'wait',
        txt: 'En pausa',
        sub: 'Vuelve a correr cuando respondas',
        bar: true,
        pct: pct,
        bcls: 'pend',
      }
    return {
      sq: pct >= 75 ? 'wait' : 'ok',
      txt: 'Quedan ' + this.hm(left),
      sub: 'Horas hábiles · resolución',
      bar: true,
      pct: pct,
      bcls: pct >= 75 ? 'wait' : '',
    }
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
  toastObj(msg, undo) {
    const self = this
    if (this._tt) clearTimeout(this._tt)
    this._tt = setTimeout(function () {
      self.setState({ toast: '', canUndo: false })
    }, 7000)
    return { toast: msg, canUndo: !!undo }
  }
  undo() {
    const s = this.state
    if (this._tt) clearTimeout(this._tt)
    if (!s.last) {
      this.setState({ toast: '', canUndo: false })
      return
    }
    this.setState({ ts: s.last.ts, nextN: s.last.nextN, last: null, toast: '', canUndo: false })
  }
  closeDr() {
    this.setState({ dr: '', full: false, reply: '', errReply: false })
  }
  tsel() {
    const s = this.state
    return s.ts.filter(function (t) {
      return t.id === s.sel
    })[0]
  }
  upd(id, fn, msg, extra) {
    const s = this.state,
      prev = { ts: s.ts, nextN: s.nextN }
    this.setState(
      Object.assign(
        {
          ts: s.ts.map(function (t) {
            return t.id === id ? fn(t) : t
          }),
          ck: s.ck + 1,
          last: prev,
          reply: '',
          errReply: false,
        },
        this.toastObj(msg, true),
        extra || {},
      ),
    )
  }
  renderVals() {
    const s = this.state,
      self = this,
      ST = this.cliSt()
    const base = s.ts.filter(function (t) {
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
      return parseInt(t.id.slice(4), 10)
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
        return t.st === 4 ? 99999 : t.st === 2 ? 99998 : t.r2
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
    const T0 = s.dr === 't' ? this.tsel() : null,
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
      created: '2026-09-22 10:42',
      need: '',
      met: null,
      acts: [],
    }
    const d = this.dec(T),
      cur = T.st,
      obj = T.sev ? this.OBJ()[T.sev] : null,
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
      createdTxt: 'Creada ' + this.when(T.created),
      waiting: cur === 2,
      waitTxt: lastQ
        ? lastQ.who + ' te hizo una pregunta el ' + this.when(lastQ.ts) + '. Respóndela abajo.'
        : '',
      closed: cur === 4,
      canReply: cur !== 4,
      replyLabel: cur === 2 ? 'Tu respuesta' : 'Agregar un mensaje para varenne',
      replyBtn: cur === 2 ? 'btn-accent' : 'btn-secondary',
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
            when: self.when(a.ts),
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
    const fams = [
      'Todas las familias',
      'Familia Rojas',
      'Fundación Lirquén',
      'Familia Aliaga',
      'Familia Undurraga',
      'Inversiones Pehuén',
    ]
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
        s.ts.length +
        ' solicitudes · datos de ejemplo, 22 sep 2026',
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
        ? T.fam + ' · ' + T.typ + ' · creada ' + this.when(T.created)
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
        const ts = self.stamp(s.ck),
          wasWait = T.st === 2
        self.upd(
          T.id,
          function (t) {
            const acts = t.acts.concat([
              {
                ts: ts,
                who: 'Tú',
                kind: 'm',
                txt: wasWait ? 'respondiste' : 'escribiste',
                body: b,
              },
            ])
            if (wasWait)
              acts.push({
                ts: ts,
                who: 'varenne',
                kind: 's',
                st: 1,
                txt: 'retomó tu solicitud · el plazo vuelve a correr',
              })
            return Object.assign({}, t, { st: wasWait ? 1 : t.st, acts: acts })
          },
          wasWait
            ? 'Respuesta enviada. El plazo de varenne vuelve a correr.'
            : 'Mensaje enviado a varenne.',
        )
      },
      reopen: function () {
        const ts = self.stamp(s.ck)
        self.upd(
          T.id,
          function (t) {
            return Object.assign({}, t, {
              st: 1,
              met: null,
              acts: t.acts.concat([
                { ts: ts, who: 'Tú', kind: 'c', txt: 'reabriste la solicitud' },
                { ts: ts, who: 'varenne', kind: 's', st: 1, txt: 'la retomó' },
              ]),
            })
          },
          T.id + ' reabierta',
        )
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
        const id = 'SUP-0' + s.nextN,
          ts = self.stamp(s.ck)
        const t = {
          id: id,
          title: ti,
          fam: f.fam,
          typ: f.typ,
          sev: null,
          st: 0,
          asg: null,
          r2: 0,
          t1: 0,
          t2: 0,
          created: ts,
          need: bo,
          met: null,
          acts: [
            {
              ts: ts,
              who: 'Tú',
              kind: 'c',
              txt:
                f.urg === 'Urgente'
                  ? 'creaste la solicitud y la marcaste urgente'
                  : 'creaste la solicitud',
              body: bo,
            },
          ],
        }
        self.setState(
          Object.assign(
            {
              ts: [t].concat(s.ts),
              nextN: s.nextN + 1,
              ck: s.ck + 1,
              last: { ts: s.ts, nextN: s.nextN },
              dr: 't',
              sel: id,
              q: '',
              fSt: -1,
              fTyp: 'todos',
              mine: false,
              nf: self.nfBlank(),
            },
            self.toastObj(id + ' enviada a varenne', true),
          ),
        )
      },
      hasToast: !!s.toast,
      toast: s.toast,
      canUndo: s.canUndo,
      undo: function () {
        self.undo()
      },
    }
  }
}

export default Component
