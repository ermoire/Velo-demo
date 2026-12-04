// @ts-nocheck
// Origen: Home.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'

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
      // Ask varenne no responde en el prototipo: las acciones muestran el aviso.
      startMic: function () {
        avisarAccion()
      },
      stopMic: function () {
        avisarAccion()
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
      sideCartola: s.sideView === 'cartola',
      sideCierres: s.sideView === 'cierres',
      sidePrecios: s.sideView === 'precios',
      sideAlt: s.sideView === 'alt',
      sideLlamados: s.sideView === 'llamados',
      sideNone: !s.sideView,
      onDraft: function (e) {
        self.setState({ draft: e.target.value })
      },
      send: function (e) {
        e.preventDefault()
        avisarAccion()
      },
      reset: function () {
        self.cancelMic()
        self.setState({ chatting: false, msgs: [], draft: '', dock: false, sideView: null })
      },
    }
  }
}

export default Component
