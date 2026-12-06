// @ts-nocheck
// Origen: CliValidar.dc.html. Las preguntas salen de la cola de Quillay (colaPara('firma') vía vistas-cliente-extra);
// la lógica de filtros y orden es la heredada. Las respuestas enviadas en la sesión viven en RESPUESTAS_PREGUNTAS
// (src/comp/sesion.ts, clave compartida «preguntas.respuestas»): llegan por props.respuestas y se superponen a la cola.
import { DCLogic } from '@/comp/dc'
import { RESPUESTAS_PREGUNTAS, haceCuanto } from '@/comp/sesion'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { preguntasFirma } from '@/datos/vistas-cliente-extra'
import { CORTE } from '@/datos/vistas'
import { DATOS } from '@/varenne/lectura'
import { itemOperacion } from '@/datos/operacion'
import { fecha, fechaHora } from '@/varenne/formato'

// «Hoy» es el día del corte (el mismo de la barra); la semana termina el domingo siguiente.
const HOY = CORTE
const FIN_SEMANA = (function () {
  const p = CORTE.split('-').map(Number)
  const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]))
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7))
  return d.toISOString().slice(0, 10)
})()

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
    }
  }
  cliVals() {
    return preguntasFirma().map(function (p) {
      return {
        id: p.codigo,
        title: p.titulo,
        fam: p.familia,
        typ: p.tipo,
        ask: p.texto,
        impact: p.siNoResponde,
        abierta: p.abierta,
        abiertaEn: p.abiertaEn,
        vence: itemOperacion(p.codigo)?.vence ?? p.abiertaEn,
        st: p.paso + 1,
        reply: p.respuesta,
        acts: p.actividad.map(function (a) {
          const resp = a.que === 'Respondió'
          return {
            ts: a.en,
            cuando: a.cuando,
            who: a.quien,
            kind: resp ? 'm' : 'e',
            txt: a.que.toLowerCase(),
            body: resp ? p.respuesta : undefined,
          }
        }),
      }
    })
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
  // Cola de origen + respuestas enviadas en esta sesión (pasan a «Respondida · varenne la revisa»).
  conSesion() {
    const resp = this.props.respuestas || {},
      ahora = this.props.ahora
    return this.state.vs.map(function (v) {
      const r = resp[v.id]
      if (!r || v.si !== 0) return v
      return Object.assign({}, v, {
        st: 2,
        si: 1,
        reply: r.texto,
        acts: v.acts.concat([
          { ts: r.en, cuando: haceCuanto(r.en, ahora), who: 'Tú', kind: 'm', txt: 'respondiste', body: r.texto },
        ]),
      })
    })
  }
  norm(x) {
    return (x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  }
  passOther(v) {
    const s = this.state
    if (s.fTyp !== 'todos' && v.typ !== s.fTyp) return false
    if (s.today && !(v.si < 2 && v.vence.slice(0, 10) <= FIN_SEMANA)) return false
    const q = this.norm(s.q).trim()
    if (q && this.norm(v.id + ' ' + v.title + ' ' + v.fam).indexOf(q) < 0) return false
    return true
  }
  limState(v) {
    if (v.si === 2) return { sq: 'none', sub: 'Cerrada' }
    if (v.si === 1) return { sq: 'none', sub: 'Ya respondiste' }
    const d = v.vence.slice(0, 10)
    if (d < HOY) return { sq: 'wait', sub: 'Plazo vencido' }
    if (d === HOY) return { sq: 'wait', sub: 'Vence hoy' }
    if (d <= FIN_SEMANA) return { sq: 'wait', sub: 'Vence esta semana' }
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
      lim: v.vence ? fechaHora(v.vence) : '',
      abierta: v.abierta,
      limSq: ls.sq,
      limSub: ls.sub,
    }
  }
  closeDr() {
    this.setState({ dr: false, full: false, txt: '', choice: '', errTxt: false, errChoice: false })
  }
  renderVals() {
    const s = this.state,
      self = this,
      ST = this.ST(),
      vs = this.conSesion()
    const base = vs.filter(function (v) {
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
      return v.id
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
        return (v.si === 2 ? '9' : '0') + v.vence
      },
      impact: function (v) {
        return v.impact
      },
    }
    const kf = keys[s.sort] || idn
    const sorted = rowsRaw.slice().sort(function (a, b) {
      const x = kf(a),
        y = kf(b)
      const r = x < y ? -1 : x > y ? 1 : a.id < b.id ? -1 : 1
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
        ? vs.filter(function (v) {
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
      abierta: '',
      abiertaEn: '',
      vence: '',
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
      replyWhen: rp ? rp.cuando : '',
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
            when: a.cuando,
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
        vs.length +
        ' preguntas · cola de ' +
        DATOS.firma.nombre +
        ', corte ' +
        fecha(CORTE),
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
        const full = isC ? s.choice + (body ? '. ' + body : '') : body
        RESPUESTAS_PREGUNTAS.hacer(
          T.id,
          { texto: full, personaId: USUARIO_ID, en: Date.now() },
          'Respuesta enviada a varenne · ' + T.id,
          { detalle: 'Un analista la revisa antes de cerrar.', textoDeshecho: 'Respuesta retirada · ' + T.id + ' vuelve a esperar tu respuesta' },
        )
        self.setState({ txt: '', choice: '', errTxt: false, errChoice: false })
      },
    }
  }
}

export default Component
