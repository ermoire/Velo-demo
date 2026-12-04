// @ts-nocheck
// Origen: Preguntas.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      nav: true,
      tab: 'canales',
      ch: 'rojas',
      draft: '',
      sent: {},
      ok: {},
      auto: {
        evento: true,
        cartola: true,
        cierre: true,
        precio: false,
        cupon: true,
        pregunta: true,
      },
    }
  }
  chans() {
    return [
      {
        id: 'rojas',
        name: 'Familia Rojas',
        ini: 'FR',
        tint: 'sage-tint',
        ink: 'sage-ink',
        meta: 'ACC-1180 · 5 cuentas · Josefina Rojas, Tomás Rojas · correo + portal',
        last: 'Josefina: ¿el llamado del FIP…',
        cnt: 2,
        msgs: [
          { day: '18 sep' },
          {
            who: 'varenne',
            ini: 'v',
            tint: 'surface-2',
            ink: 'fg-muted',
            auto: true,
            rule: 'evento de capital',
            at: '09:10',
            text: 'Llamado de capital del FIP CHL Infraestructura por 140,0 M CLP con fecha 7 oct. Se cubre con la caja de la cuenta ACC-1180-02 (saldo 212,4 M CLP).',
            att: 'Aviso del administrador · 18 sep · PDF',
          },
          {
            who: 'Josefina Rojas',
            ini: 'JR',
            tint: 'sage-tint',
            ink: 'sage-ink',
            at: '11:42',
            text: '¿El llamado del FIP se puede pagar desde la cuenta en USD en vez de la caja en pesos? Queremos mantener la liquidez en CLP para octubre.',
          },
          {
            who: 'Macarena Vial',
            ini: 'MV',
            tint: 'accent-weak',
            ink: 'accent-ink',
            at: '12:05',
            text: 'Sí, se puede. El administrador acepta pago en USD al tipo de cambio del día de pago. Les preparo la comparación de ambas opciones y la subo acá hoy.',
          },
          { day: '22 sep' },
          {
            who: 'Macarena Vial',
            ini: 'MV',
            tint: 'accent-weak',
            ink: 'accent-ink',
            at: '09:31',
            text: 'Les dejo la comparación. Pagar en USD cuesta 0,3 % más por el spread; la liquidez en CLP queda intacta.',
            att: 'Comparación llamado FIP · USD vs CLP · 22 sep',
          },
          {
            who: 'varenne',
            ini: 'v',
            tint: 'surface-2',
            ink: 'fg-muted',
            at: '10:00',
            text: 'Hay una pregunta pendiente del cierre de agosto.',
            card: {
              t: '¿Hubo una transferencia de 200 unidades de BCU-0300-01-28 desde BTG a Credicorp el 18 sep?',
              s: 'Diferencia de 4,4 M CLP · preparó varenne · la envió Macarena desde Hoy',
              cta: 'Confirmar transferencia',
              id: 'rojas-1',
            },
          },
        ],
      },
      {
        id: 'lirquen',
        name: 'Fundación Lirquén',
        ini: 'FL',
        tint: 'slate-tint',
        ink: 'slate-ink',
        meta: 'ACC-2210 · 9 cuentas · Directorio (3) · correo',
        last: 'varenne: cartola de agosto publicada',
        cnt: 0,
        msgs: [
          { day: '5 sep' },
          {
            who: 'varenne',
            ini: 'v',
            tint: 'surface-2',
            ink: 'fg-muted',
            auto: true,
            rule: 'cartola mensual',
            at: '08:00',
            text: 'La cartola de agosto 2026 está publicada en el portal. Rentabilidad del mes +0,5 %; en el año +4,2 %.',
            att: 'Cartola 360 · ago 2026 · PDF',
          },
          {
            who: 'Pedro Lirquén',
            ini: 'PL',
            tint: 'slate-tint',
            ink: 'slate-ink',
            at: '10:12',
            text: 'Recibido, gracias. ¿Podemos agregar al directorio a la nueva tesorera en los envíos?',
          },
          {
            who: 'Macarena Vial',
            ini: 'MV',
            tint: 'accent-weak',
            ink: 'accent-ink',
            at: '10:30',
            text: 'Listo, queda agregada desde la cartola de septiembre.',
          },
        ],
      },
      {
        id: 'aliaga',
        name: 'Familia Aliaga',
        ini: 'FA',
        tint: 'clay-tint',
        ink: 'clay-ink',
        meta: 'ACC-4471 · 6 cuentas · Andrés Aliaga · WhatsApp + portal',
        last: 'Pregunta pendiente · vence hoy',
        cnt: 1,
        msgs: [
          { day: '19 sep' },
          {
            who: 'varenne',
            ini: 'v',
            tint: 'surface-2',
            ink: 'fg-muted',
            at: '17:05',
            text: 'Hay un movimiento que no está en el mandato.',
            card: {
              t: '¿El rescate de 1,2 M CLP del Fondo Moneda Renta CLP del 19 sep fue una instrucción directa de la familia?',
              s: 'Preparó varenne · lo envió Macarena desde Hoy · vence hoy 18:00',
              cta: 'Confirmar instrucción',
              id: 'aliaga-1',
            },
          },
        ],
      },
      {
        id: 'undurraga',
        name: 'Familia Undurraga',
        ini: 'FU',
        tint: 'ochre-tint',
        ink: 'ochre-ink',
        meta: 'ACC-5120 · 3 cuentas · Carmen Undurraga · correo',
        last: 'varenne: cupón BCU-0300 pagado',
        cnt: 0,
        msgs: [
          { day: '25 sep' },
          {
            who: 'varenne',
            ini: 'v',
            tint: 'surface-2',
            ink: 'fg-muted',
            auto: true,
            rule: 'cupón pagado',
            at: '12:20',
            text: 'Se recibió el cupón del bono BCU-0300-01-28 por 3,1 M CLP en la cuenta ACC-5120-01.',
          },
        ],
      },
      {
        id: 'pehuen',
        name: 'Inversiones Pehuén',
        ini: 'IP',
        tint: 'petrol-tint',
        ink: 'petrol-ink',
        meta: 'ACC-3310 · 4 cuentas · Rodrigo Pehuén · portal',
        last: 'Rodrigo: perfecto, gracias',
        cnt: 1,
        msgs: [
          { day: '22 sep' },
          {
            who: 'Rodrigo Pehuén',
            ini: 'RP',
            tint: 'petrol-tint',
            ink: 'petrol-ink',
            at: '08:50',
            text: '¿Me pueden mandar la composición por moneda al cierre de agosto?',
          },
          {
            who: 'Macarena Vial',
            ini: 'MV',
            tint: 'accent-weak',
            ink: 'accent-ink',
            at: '09:02',
            text: 'Va adjunta.',
            att: 'Composición por moneda · ago 2026',
          },
          {
            who: 'Rodrigo Pehuén',
            ini: 'RP',
            tint: 'petrol-tint',
            ink: 'petrol-ink',
            at: '09:05',
            text: 'Perfecto, gracias.',
          },
        ],
      },
    ]
  }
  renderVals() {
    const s = this.state
    const self = this
    const all = this.chans()
    const ch =
      all.filter(function (c) {
        return c.id === s.ch
      })[0] || all[0]
    const P = {
      cal: 'M4 5h12v11H4zM4 9h12M8 3v3M12 3v3',
      doc: 'M5 3h7l3 3v11H5zM12 3v3h3M8 10h5M8 13h5',
      ring: 'M10 3.5a6.5 6.5 0 1 0 6.5 6.5M10 3.5V10h6.5',
      line: 'M3 14l4-5 3 3 4-6 3 4',
      coin: 'M10 3v14M6.5 7a3.5 2.5 0 0 1 7 0c0 3-7 2-7 5a3.5 2.5 0 0 0 7 0',
      chat: 'M4 5.5h12v8H9.5L6 16v-2.5H4z',
    }
    const autosAll = [
      [
        'evento',
        'Evento de capital',
        'Llamados, distribuciones y vencimientos con el monto, la cuenta que lo cubre y el aviso del administrador adjunto.',
        'llamado o distribución registrada',
        'mensaje con cifra y PDF',
        'canal + correo',
        '6 envíos en sep',
        'todas las familias',
        'ochre',
        P.cal,
      ],
      [
        'cartola',
        'Cartola mensual',
        'Cuando el cierre del mes queda aprobado, la cartola 360 se publica en el portal y se avisa.',
        'cierre mensual aprobado',
        'cartola 360 en PDF',
        'portal + correo',
        '12 envíos en sep',
        '12 familias',
        'ochre',
        P.doc,
      ],
      [
        'cierre',
        'Cierre diario con diferencias',
        'Si un cierre queda con diferencia sin explicar más de 2 días, avisa a la familia que la cifra está en revisión.',
        'diferencia > 2 días',
        'nota de revisión',
        'canal',
        '2 envíos en sep',
        'Lirquén, Pehuén',
        'slate',
        P.ring,
      ],
      [
        'precio',
        'Precio desfasado',
        'Avisa cuando un activo se valoriza con un precio de más de 5 días.',
        'precio > 5 días',
        'nota con el activo',
        'canal',
        '0 envíos en sep',
        'apagado',
        'petrol',
        P.line,
      ],
      [
        'cupon',
        'Cupón o dividendo pagado',
        'Confirma a la familia cada cupón o dividendo recibido en caja.',
        'cupón o dividendo en caja',
        'mensaje con monto',
        'canal',
        '23 envíos en sep',
        'todas las familias',
        'sage',
        P.coin,
      ],
      [
        'pregunta',
        'Pregunta de varenne enviada al cliente',
        'Cuando el analista pulsa «Enviar al cliente» en Hoy, la pregunta llega al canal con botón de confirmación y recordatorio a las 24 h.',
        'analista envía desde Hoy',
        'tarjeta con botón',
        'canal + correo',
        '3 envíos en sep',
        'Rojas, Aliaga, Pehuén',
        'plum',
        P.chat,
      ],
    ]
    const extra = s.sent[ch.id] || []
    const feed = ch.msgs.concat(extra).map(function (m) {
      if (m.day) return { isDay: true, isMsg: false, day: m.day }
      const card = m.card
        ? Object.assign({}, m.card, {
            ok: function () {
              const ok = Object.assign({}, self.state.ok)
              ok[m.card.id] = true
              self.setState({ ok: ok })
            },
          })
        : null
      const done = card && s.ok[card.id]
      return Object.assign({}, m, {
        isDay: false,
        isMsg: true,
        cls: m.auto ? 'auto' : '',
        hasCard: !!card && !done,
        card: card,
        hasAtt: !!m.att,
        text: done
          ? m.text + '\nConfirmado por la familia · el caso en Hoy vuelve a En proceso.'
          : m.text,
      })
    })
    return {
      navCls: s.nav ? '' : 'nav-off',
      toggleNav: function () {
        self.setState({ nav: !s.nav })
      },
      tCanales: String(s.tab === 'canales'),
      tAuto: String(s.tab === 'auto'),
      goCanales: function () {
        self.setState({ tab: 'canales' })
      },
      goAuto: function () {
        self.setState({ tab: 'auto' })
      },
      showCanales: s.tab === 'canales',
      showAuto: s.tab === 'auto',
      chans: all.map(function (c) {
        return {
          name: c.name,
          ini: c.ini,
          tint: c.tint,
          ink: c.ink,
          last: c.last,
          cnt: c.cnt ? String(c.cnt) : '·',
          cntCls: c.cnt ? '' : 'off',
          onStr: String(c.id === s.ch),
          pick: function () {
            self.setState({ ch: c.id, tab: 'canales' })
          },
        }
      }),
      ch: Object.assign({}, ch, { msgs: feed }),
      draft: s.draft,
      onDraft: function (e) {
        self.setState({ draft: e.target.value })
      },
      send: function (e) {
        e.preventDefault()
        const t = (s.draft || '').trim()
        if (!t) return
        const sent = Object.assign({}, s.sent)
        sent[ch.id] = (sent[ch.id] || []).concat([
          {
            who: 'Macarena Vial',
            ini: 'MV',
            tint: 'accent-weak',
            ink: 'accent-ink',
            at: 'ahora',
            text: t,
          },
        ])
        self.setState({ sent: sent, draft: '' })
      },
      autos: autosAll.map(function (a) {
        const on = !!s.auto[a[0]]
        return {
          title: a[1],
          desc: a[2],
          when: a[3],
          what: a[4],
          how: a[5],
          n: a[6],
          fams: on ? a[7] : 'apagado',
          tint: a[8] + '-tint',
          ink: a[8] + '-ink',
          dot: a[8],
          path: a[9],
          onStr: String(on),
          toggle: function () {
            const au = Object.assign({}, self.state.auto)
            au[a[0]] = !on
            self.setState({ auto: au })
          },
        }
      }),
    }
  }
}

export default Component
