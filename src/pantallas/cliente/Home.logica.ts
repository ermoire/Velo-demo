// @ts-nocheck
// Origen: Home.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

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
    const phrases = [
      '¿Qué cierres tienen diferencias sin explicar?',
      '¿Cuánto rindió la familia Rojas en 2026 frente a su referencia?',
      '¿Qué precios están desfasados hoy?',
      '¿Cuánto pagaremos en llamados de capital en octubre?',
    ]
    const words = phrases[this.micN++ % phrases.length].split(' ')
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
    const t = q.toLowerCase()
    if (t.indexOf('lejos') >= 0)
      return {
        text: 'La familia Aliaga: 2,0 % en 2026 frente a 7,2 % de su referencia, 5,2 puntos abajo. Abril (−2,6 %) y julio (−1,1 %) explican la brecha.\nFuente: Cartola 360 · corrida 2026-09-21-B · datos de ejemplo.',
        view: null,
        href: '/cliente/cartola',
        where: 'Reporting',
      }
    if (t.indexOf('alternativ') >= 0 || t.indexOf('política') >= 0 || t.indexOf('politica') >= 0)
      return {
        text: 'Solo la familia Rojas supera su política de alternativos: 16 % frente a un máximo de 15 %. El FIP CHL y Rentas IV, ambos con precio de hace 3 días, explican el exceso.\nFuente: corrida 2026-09-21-B · datos de ejemplo.',
        view: 'alt',
        href: '/cliente/carteras',
        where: 'Carteras',
      }
    if (t.indexOf('llamado') >= 0 || t.indexOf('capital') >= 0)
      return {
        text: 'En octubre hay un llamado de capital: FIP CHL Infraestructura, 140,0 M CLP el 7 oct, entre las familias Rojas y Aliaga. La caja de la cuenta ACC-1180-02 (212,4 M CLP) lo cubre.\nFuente: aviso del administrador del 18 sep.',
        view: 'llamados',
        href: '/cliente/preguntas',
        where: 'Mensajes',
      }
    if (t.indexOf('rojas') >= 0 || t.indexOf('rentabilidad') >= 0)
      return {
        text: 'Entendí: cliente Familia Rojas, todas las cuentas, 1 ene al 21 sep 2026, CLP.\nLa familia ganó 8,1 % en 2026 (TWR) y supera a su referencia por 1,3 puntos. Lo por confirmar (4,4 M CLP) no cuenta como rentabilidad.\nFuente: corrida 2026-09-21-B.',
        view: 'cartola',
        href: '/cliente/cartola',
        where: 'Reporting',
      }
    if (t.indexOf('precio') >= 0)
      return {
        text: 'Hay 3 instrumentos con precio desfasado al 21 sep: dos llevan 3 días (fondo inmobiliario y FIP CHL) y el bono BCU-0300-01-28 lleva 1 día. Se recalculan solos cuando llega el precio.',
        view: 'precios',
        href: '/cliente/precios',
        where: 'Datos',
      }
    if (t.indexOf('dólar') >= 0 || t.indexOf('dolar') >= 0)
      return {
        text: 'El dólar observado cerró en 934,18 CLP, 0,33 % menos que el día anterior (937,27). Rojas y Aliaga son las carteras con más exposición en USD.\nFuente: Banco Central de Chile · 21 sep 2026.',
        view: null,
        href: '/cliente/cartola',
        where: 'Reporting',
      }
    if (/\bsla\b/.test(t))
      return {
        text: 'Dos entregas llegaron tarde en septiembre porque Credicorp publicó su cartola después de las 10:00. El SLA cerró en 94 % frente a una meta de 95 %.\nFuente: Entregas y SLA · sep 2026.',
        view: null,
        href: '#',
        where: 'Ops',
      }
    if (t.indexOf('movimiento') >= 0)
      return {
        text: 'Septiembre tiene movimientos por clasificar, sobre todo transferencias entre custodios y comisiones. Se clasifican de a uno o en bloque desde Datos › Movimientos.\nDatos de ejemplo · corte 21 sep 2026.',
        view: null,
        href: '/cliente/movimientos',
        where: 'Datos',
      }
    if (t.indexOf('cierre') >= 0 || t.indexOf('diferencia') >= 0)
      return {
        text: 'Dos cierres de septiembre tienen diferencias sin explicar: Fundación Lirquén (−4,4 M CLP, bono BCU-0300-01-28) e Inversiones Pehuén (+0,7 M CLP). Familia Aliaga espera tu respuesta a una pregunta de varenne.',
        view: 'cierres',
        href: '/cliente/main',
        where: 'Hoy',
      }
    return {
      text: 'Esa pregunta no cabe en el set de reportes. Puedo abrir el cubo con las dimensiones que nombraste, o reformúlala con cliente, período y moneda.',
      view: null,
      href: '/cliente/cubo',
      where: 'Cubo',
    }
  }
  ask(q) {
    const msgs = this.state.msgs.concat([{ who: 'Tú', text: q, cls: 'me' }])
    this.setState({ chatting: true, draft: '', msgs: msgs, thinking: true })
    setTimeout(() => {
      const r = this.reply(q)
      const m = {
        who: 'varenne',
        text: r.text,
        cls: '',
        view: r.view,
        href: r.href,
        where: r.where,
      }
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
