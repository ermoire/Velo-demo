// @ts-nocheck
// Lógica de Mensajes. Los datos salen de ./Preguntas.datos.ts (JSON propio, coherente con Quillay).
// Navegar entre canales y pestañas funciona; enviar, confirmar y activar automatizaciones muestran el
// aviso de acción no disponible y nunca simulan éxito.
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { CANALES, AUTOMATIZACIONES, COLOR_TINTE, ICONOS, USUARIO_INICIALES, PERIODO_ENVIOS, nombreCanal } from './Preguntas.datos'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { tab: 'canales', ch: CANALES[0].id, draft: '' }
  }
  renderVals() {
    const s = this.state
    const self = this
    const ch = CANALES.find((c) => c.id === s.ch) || CANALES[0]
    const col = (t) => COLOR_TINTE[t] || COLOR_TINTE.neutro
    const feed = ch.mensajes.map((m) => {
      if (m.dia) return { isDay: true, isMsg: false, day: m.dia }
      const c = col(m.tinte)
      return {
        isDay: false,
        isMsg: true,
        cls: m.auto ? 'auto' : '',
        who: m.quien,
        ini: m.iniciales,
        tint: c.fondo,
        ink: c.tinta,
        auto: !!m.auto,
        rule: m.regla,
        at: m.hora,
        text: m.texto,
        hasCard: !!m.tarjeta,
        card: m.tarjeta ? { t: m.tarjeta.titulo, s: m.tarjeta.detalle, cta: m.tarjeta.boton, ok: avisarAccion } : null,
        hasAtt: !!m.adjunto,
        att: m.adjunto,
      }
    })
    const c0 = col(ch.tinte)
    // Participantes: tú, el resto del equipo de la firma que escribió en el canal, la familia y varenne.
    const equipo = [
      ...new Set(
        ch.mensajes
          .filter((m) => !m.dia && m.tinte === 'acento' && m.iniciales !== USUARIO_INICIALES)
          .map((m) => m.iniciales),
      ),
    ]
    return {
      tCanales: String(s.tab === 'canales'),
      tAuto: String(s.tab === 'auto'),
      goCanales: () => self.setState({ tab: 'canales' }),
      goAuto: () => self.setState({ tab: 'auto' }),
      showCanales: s.tab === 'canales',
      showAuto: s.tab === 'auto',
      chans: CANALES.map((c) => {
        const t = col(c.tinte)
        return {
          name: nombreCanal(c),
          ini: c.iniciales,
          tint: t.fondo,
          ink: t.tinta,
          last: c.ultimo,
          cnt: c.pendientes ? String(c.pendientes) : '·',
          cntCls: c.pendientes ? '' : 'off',
          onStr: String(c.id === s.ch),
          pick: () => self.setState({ ch: c.id, tab: 'canales' }),
        }
      }),
      ch: { name: nombreCanal(ch), ini: ch.iniciales, tint: c0.fondo, ink: c0.tinta, meta: ch.meta, msgs: feed, equipo },
      periodo: PERIODO_ENVIOS,
      draft: s.draft,
      onDraft: (e) => self.setState({ draft: e.target.value }),
      send: (e) => {
        e.preventDefault()
        avisarAccion()
      },
      autos: AUTOMATIZACIONES.map((a) => {
        const c = col(a.tinte)
        return {
          title: a.titulo,
          desc: a.descripcion,
          when: a.cuando,
          what: a.que,
          how: a.como,
          n: a.envios,
          fams: a.activa ? a.familias : 'apagado',
          tint: c.fondo,
          ink: c.tinta,
          dot: a.tinte,
          path: ICONOS[a.icono],
          onStr: String(a.activa),
          toggle: avisarAccion,
        }
      }),
    }
  }
}

export default Component
