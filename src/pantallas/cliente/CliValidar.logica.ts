// @ts-nocheck
// Origen: CliValidar.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      vs: this.seed(),
      ck: 0,
      q: '',
      fSt: -1,
      fTyp: 'todos',
      today: false,
      sort: 'lim',
      dir: 'asc',
      dr: false,
      sel: '',
      full: false,
      txt: '',
      choice: '',
      errTxt: false,
      errChoice: false,
      toast: '',
      canUndo: false,
      last: null,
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
  lim(iso) {
    const d = this.days(iso)
    return (
      (d === 0 ? 'hoy' : d === 1 ? 'mañana' : d === -1 ? 'ayer' : this.dm(iso)) +
      ' ' +
      iso.slice(11, 16)
    )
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
  ST() {
    return [
      {
        n: 'Esperamos tu respuesta',
        sq: 'wait',
        ch: 'c-wait',
        hint: 'Responde antes del límite. Si algo no se entiende, abre una solicitud.',
      },
      {
        n: 'Respondida · varenne la revisa',
        sq: 'resp',
        ch: 'c-resp',
        hint: 'Ya respondiste. Un analista de varenne la revisa.',
      },
      {
        n: 'Cerrada',
        sq: 'none',
        ch: 'c-none',
        hint: 'Cerrada. Queda en el historial del cierre.',
      },
    ]
  }
  seed() {
    return this.cliVals().map(function (v) {
      return Object.assign({}, v, { si: v.st - 1 })
    })
  }
  norm(x) {
    return (x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  }
  passOther(v) {
    const s = this.state
    if (s.fTyp !== 'todos' && v.typ !== s.fTyp) return false
    if (s.today && !(v.si < 2 && v.limit.slice(0, 10) === '2026-09-22')) return false
    const q = this.norm(s.q).trim()
    if (q && this.norm(v.id + ' ' + v.title + ' ' + v.fam).indexOf(q) < 0) return false
    return true
  }
  limState(v) {
    if (v.si === 2) return { sq: 'none', sub: 'Cerrada' }
    if (v.si === 1) return { sq: 'none', sub: 'Ya respondiste' }
    if (v.limit.slice(0, 10) === '2026-09-22') return { sq: 'wait', sub: 'Vence hoy' }
    return { sq: 'ok', sub: 'En plazo' }
  }
  dec(v) {
    const st = this.ST()[v.si],
      ls = this.limState(v)
    return {
      id: v.id,
      title: v.title,
      fam: v.fam,
      typ: v.typ,
      impact: v.impact,
      ch: st.ch,
      sq: st.sq,
      stName: st.n,
      lim: this.lim(v.limit),
      limSq: ls.sq,
      limSub: ls.sub,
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
    this.setState({ vs: s.last, last: null, toast: '', canUndo: false })
  }
  closeDr() {
    this.setState({ dr: false, full: false, txt: '', choice: '', errTxt: false, errChoice: false })
  }
  renderVals() {
    const s = this.state,
      self = this,
      ST = this.ST()
    const base = s.vs.filter(function (v) {
      return self.passOther(v)
    })
    const counts = ST.map(function (x, i) {
      return base.filter(function (v) {
        return v.si === i
      }).length
    })
    const rowsRaw = base.filter(function (v) {
      return s.fSt < 0 || v.si === s.fSt
    })
    const idn = function (v) {
      return parseInt(v.id.slice(4), 10)
    }
    const keys = {
      id: idn,
      title: function (v) {
        return v.title.toLowerCase()
      },
      fam: function (v) {
        return v.fam
      },
      st: function (v) {
        return v.si
      },
      lim: function (v) {
        return (v.si === 2 ? '9' : '0') + v.limit
      },
      impact: function (v) {
        return v.impact
      },
    }
    const kf = keys[s.sort] || idn
    const sorted = rowsRaw.slice().sort(function (a, b) {
      const x = kf(a),
        y = kf(b)
      const r = x < y ? -1 : x > y ? 1 : idn(a) - idn(b)
      return s.dir === 'asc' ? r : -r
    })
    const rows = sorted.map(function (v) {
      return Object.assign(self.dec(v), {
        selStr: String(s.dr && s.sel === v.id),
        open: function () {
          self.setState({
            dr: true,
            sel: v.id,
            full: false,
            txt: '',
            choice: '',
            errTxt: false,
            errChoice: false,
          })
        },
      })
    })
    const heads = [
      ['id', 'Número', 'asc'],
      ['title', 'Pregunta', 'asc'],
      ['fam', 'Familia', 'asc'],
      ['st', 'Estado', 'asc'],
      ['lim', 'Responde antes de', 'asc'],
      ['impact', 'Si no respondes', 'asc'],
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
      ['Confirmar', 'Aclarar', 'Revisar', 'Aviso'].map(function (n) {
        return { v: n, l: n, sel: s.fTyp === n }
      }),
    )
    const hasF = !!s.q || s.fSt >= 0 || s.fTyp !== 'todos' || s.today
    const V = s.dr
        ? s.vs.filter(function (v) {
            return v.id === s.sel
          })[0]
        : null,
      hasDr = !!V
    const T = V || {
      id: '',
      title: '',
      fam: '',
      typ: 'Aclarar',
      ask: '',
      impact: '',
      limit: '2026-09-23 18:00',
      st: 1,
      si: 0,
      reply: null,
      acts: [],
    }
    const d = this.dec(T),
      isC = T.typ === 'Confirmar'
    const rp = T.acts
      .filter(function (a) {
        return a.kind === 'm'
      })
      .slice(-1)[0]
    const sel = Object.assign(d, {
      ask: T.ask,
      hint: ST[T.si].hint,
      canAnswer: T.si === 0,
      isConfirm: isC && T.si === 0,
      hasReply: !!T.reply,
      reply: T.reply || '',
      replyWhen: rp ? this.when(rp.ts) : '',
      afterReply:
        T.si === 1
          ? 'varenne la está revisando. Si necesita una aclaración, te avisa aquí.'
          : 'La pregunta quedó cerrada y su respuesta se usó en el cierre.',
      acts: T.acts
        .slice()
        .reverse()
        .map(function (a) {
          const isSt = a.kind === 's',
            isCm = a.kind === 'm'
          return {
            isSt: isSt,
            isCm: isCm,
            isOt: !isSt && !isCm,
            sq: isSt ? 'none' : '',
            who: a.who,
            text: a.txt,
            when: self.when(a.ts),
            hasBody: !!a.body && a.kind === 'm',
            body: a.body || '',
            ini: a.who === 'Tú' ? 'T' : 'v',
            avCls: a.who === 'Tú' ? '' : 'v',
          }
        }),
    })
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
      todayStr: String(s.today),
      toggleToday: function () {
        self.setState({ today: !s.today })
      },
      hasF: hasF,
      clearF: function () {
        self.setState({ q: '', fSt: -1, fTyp: 'todos', today: false })
      },
      infoTxt:
        'Mostrando ' +
        sorted.length +
        ' de ' +
        s.vs.length +
        ' preguntas · datos de ejemplo, 22 sep 2026',
      noRes: sorted.length === 0,
      hasRows: sorted.length > 0,
      heads: heads,
      rows: rows,
      hasDr: hasDr,
      fullCls: s.full ? 'full' : '',
      closeDr: function () {
        self.closeDr()
      },
      toggleFull: function () {
        self.setState({ full: !s.full })
      },
      dAria: 'Pregunta ' + T.id,
      sel: sel,
      choices: ['Sí, confirmo', 'No es así'].map(function (g) {
        return {
          name: g,
          on: String(s.choice === g),
          pick: function () {
            self.setState({ choice: g, errChoice: false })
          },
        }
      }),
      errChoice: s.errChoice,
      txt: s.txt,
      onTxt: function (e) {
        self.setState({ txt: e.target.value, errTxt: false })
      },
      errTxt: s.errTxt,
      errTxtStr: String(s.errTxt),
      txtLabel: isC ? 'Comentario (opcional)' : 'Tu respuesta',
      txtPh: isC
        ? 'Si quieres, agrega un detalle o un comprobante'
        : 'Cuéntanos qué fue, con las fechas y los montos que tengas',
      send: function () {
        const body = (s.txt || '').trim()
        if (isC) {
          if (!s.choice) {
            self.setState({ errChoice: true })
            return
          }
        } else if (!body) {
          self.setState({ errTxt: true })
          return
        }
        const full = isC ? s.choice + (body ? '. ' + body : '') : body,
          ts = self.stamp(s.ck),
          id = T.id
        const vs = s.vs.map(function (v) {
          return v.id === id
            ? Object.assign({}, v, {
                st: 2,
                si: 1,
                reply: full,
                acts: v.acts.concat([
                  { ts: ts, who: 'Tú', kind: 'm', txt: 'respondiste', body: full },
                ]),
              })
            : v
        })
        self.setState(
          Object.assign(
            {
              vs: vs,
              ck: s.ck + 1,
              last: s.vs,
              txt: '',
              choice: '',
              errTxt: false,
              errChoice: false,
            },
            self.toastObj(
              'Respuesta enviada a varenne. Un analista la revisa antes de cerrar.',
              true,
            ),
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
