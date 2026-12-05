// @ts-nocheck
// Origen: Home.dc.html · lógica heredada (clase Component). Las respuestas no son las del HTML: las arma Ask varenne
// (src/datos/asistente.ts) con los mismos selectores que las pantallas, sobre el corte de Quillay.
import { DCLogic } from '@/comp/dc'
import { PREGUNTAS, responder } from '@/datos/asistente'

const SUGERIDAS = PREGUNTAS.cliente
/** «Head › Inicio (elige CLP o USD)» → «Head › Inicio» para el botón «Abrir en …». */
const destino = (etiqueta) => etiqueta.replace(/\s*\(.*\)\s*$/, '')

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      chatting: false,
      listening: false,
      tr: '',
      draft: '',
      msgs: [],
      thinking: false,
      dock: false,
      sideView: null,
    }
    this.timers = []
    this.live = false
    this.trText = ''
    this.micN = 0
    this.waves = this.buildWaves()
  }
  componentWillUnmount() {
    this.clearT()
  }
  clearT() {
    this.timers.forEach(clearTimeout)
    this.timers = []
  }
  later(fn, ms) {
    const t = setTimeout(fn, ms)
    this.timers.push(t)
  }
  buildWaves() {
    const W = 720,
      H = 170,
      cy = H / 2
    const defs = [
      ['#7B61FF', 44, 400, 5.4, 2.1, 0.0, 2.8],
      ['#A9B5C8', 38, 330, 4.6, 2.7, 0.4, 2.4],
      ['#A9B5C8', 34, 460, 6.2, 1.9, 0.8, 2.2],
      ['#8C7B66', 30, 300, 4.1, 3.1, 0.2, 2.0],
      ['#D9921F', 24, 380, 5.0, 2.4, 1.1, 1.8],
      ['#2E9C78', 20, 270, 3.7, 2.9, 0.6, 1.8],
      ['#FFFFFF', 16, 350, 4.4, 1.7, 0.9, 1.4],
    ]
    return defs.map(function (d) {
      const A = d[1],
        P = d[2],
        pts = []
      for (let x = 0; x <= W + P; x += 6) {
        const y =
          cy + A * (Math.sin((2 * Math.PI * x) / P) + 0.34 * Math.sin((4 * Math.PI * x) / P + 1.3))
        pts.push((pts.length ? 'L' : 'M') + x + ' ' + y.toFixed(1))
      }
      return {
        color: d[0],
        dx: -P,
        slide: d[3],
        pulse: d[4],
        negDelay: -d[5],
        sw: d[6],
        path: pts.join(' '),
      }
    })
  }
  startMic() {
    // Transcripción en vivo de una de las preguntas sugeridas (no hay reconocimiento de voz en el navegador).
    const words = SUGERIDAS[this.micN++ % SUGERIDAS.length].texto.split(' ')
    this.clearT()
    this.live = true
    this.trText = ''
    this.setState({ listening: true, tr: '', draft: '' })
    let i = 0
    const step = () => {
      if (!this.live) return
      i++
      this.trText = words.slice(0, i).join(' ')
      this.setState({ tr: this.trText })
      if (i < words.length) this.later(step, 220 + Math.random() * 170)
      else this.later(() => this.finishMic(), 1000)
    }
    this.later(step, 900)
  }
  finishMic() {
    const t = (this.trText || '').trim()
    this.live = false
    this.clearT()
    this.trText = ''
    this.setState({ listening: false, tr: '' })
    if (t) this.ask(t)
  }
  cancelMic() {
    this.live = false
    this.clearT()
    this.trText = ''
    this.setState({ listening: false, tr: '' })
  }
  reply(q) {
    const r = responder('cliente', q)
    const vista = r.bloques && r.bloques.length ? r : null
    return {
      text: r.lineas.join('\n'),
      corte: r.corte,
      view: vista,
      href: r.enlace ? r.enlace.ruta : '/cliente/cubo',
      where: r.enlace ? destino(r.enlace.etiqueta) : 'Cubo',
      sugerir: !r.enlace,
    }
  }
  ask(q) {
    const msgs = this.state.msgs.concat([{ who: 'Tú', text: q, cls: 'me' }])
    this.setState({ chatting: true, draft: '', msgs: msgs, thinking: true })
    this.later(() => {
      const r = this.reply(q)
      const m = { who: 'varenne', text: r.text, corte: r.corte, cls: '', view: r.view, href: r.href, where: r.where, sugerir: r.sugerir }
      this.setState({
        msgs: this.state.msgs.concat([m]),
        thinking: false,
        dock: !!r.view || this.state.dock,
        sideView: r.view || this.state.sideView,
      })
    }, 900)
  }
  renderVals() {
    const s = this.state
    const self = this
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return {
      rootCls:
        (s.chatting ? 'is-chat ' : '') + (s.dock ? 'dock-open ' : '') + (reduced ? 'still' : ''),
      home: !s.chatting,
      chatting: s.chatting,
      thinking: s.thinking,
      draft: s.draft,
      idle: !s.listening,
      listening: s.listening,
      listenCls: s.listening ? 'listening' : '',
      sndCls: (s.draft || '').trim() ? 'on' : '',
      waves: this.waves.map(function (w) {
        return w
      }),
      trShow: s.tr,
      trHint: s.tr ? '' : 'Te escucho…',
      startMic: function () {
        self.startMic()
      },
      stopMic: function () {
        self.finishMic()
      },
      cancelMic: function () {
        self.cancelMic()
      },
      msgs: s.msgs.map(function (m) {
        return Object.assign({}, m, {
          hasView: !!m.view,
          hasAct: !!m.href,
          openSide: function () {
            self.setState({ dock: true, sideView: m.view })
          },
        })
      }),
      dockLabel: s.dock ? 'Ocultar vista' : 'Vista',
      toggleDock: function () {
        self.setState({ dock: !s.dock })
      },
      sideView: s.sideView,
      sideNone: !s.sideView,
      sugeridas: SUGERIDAS.map(function (p) {
        return { texto: p.texto, preguntar: function () { self.ask(p.texto) } }
      }),
      limpiar: function () {
        self.cancelMic()
        self.clearT()
      },
      onDraft: function (e) {
        self.setState({ draft: e.target.value })
      },
      send: function (e) {
        e.preventDefault()
        const q = (self.state.draft || '').trim()
        if (q) self.ask(q)
      },
      reset: function () {
        self.cancelMic()
        self.setState({ chatting: false, msgs: [], draft: '', dock: false, sideView: null })
      },
    }
  }
}

export default Component
