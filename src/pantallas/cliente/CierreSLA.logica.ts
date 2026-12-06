// @ts-nocheck
// Cierre y SLA. Los datos vienen de src/datos/extra/cierresla.json (dato de ejemplo propio de la pantalla, coherente con
// Quillay Patrimonial); aquí solo se elige el mes, el alcance y el día, y se da formato (formato.ts). No se calcula.
// Los tickets que esperan a tu equipo salen de la cola de Quillay: la misma cifra que Cliente Main y el menú.
import { DCLogic } from '@/comp/dc'
import { numero } from '@/varenne/formato'
import { ticketsHaciaLaFirma } from '@/datos/vistas-cliente-extra'
import { haceCuanto } from '@/comp/sesion'
import { nombreFamilia } from '@/varenne/lectura'
import { textoDecision } from '@/datos/cierre-sesion'
import { MESES, ALCANCES, CIERRE, mesDe, alcanceDe, conAlcance } from './CierreSLA.datos'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { fb: { scope: 'firma', mon: CIERRE.mesInicial }, fbOpen: null, fbQ: '', sel: {} }
  }
  fbBuild(defs) {
    const self = this,
      s = this.state
    return defs.map(function (d) {
      const open = s.fbOpen === d.id
      const q = open && d.search ? (s.fbQ || '').toLowerCase() : ''
      const cur = s.fb[d.id]
      let curName = ''
      const groups = d.groups
        .map(function (g) {
          return {
            label: g.label,
            items: g.items
              .filter(function (o) {
                if (o.id === cur) curName = o.short || o.name
                return !q || (o.name + ' ' + (o.sub || '')).toLowerCase().indexOf(q) >= 0
              })
              .map(function (o) {
                return {
                  name: o.name,
                  sub: o.sub || '',
                  meta: o.meta || '',
                  lvl: o.lvl || '',
                  onStr: String(o.id === cur),
                  pick: function () {
                    const fb = Object.assign({}, self.state.fb)
                    fb[d.id] = o.id
                    self.setState(Object.assign({ fb: fb, fbOpen: null, fbQ: '' }, d.reset || {}))
                  },
                }
              }),
          }
        })
        .filter(function (g) {
          return g.items.length > 0
        })
      return {
        label: d.label,
        value: curName,
        open: open,
        openStr: String(open),
        search: !!d.search,
        empty: groups.length === 0,
        groups: groups,
        toggle: function () {
          self.setState({ fbOpen: open ? null : d.id, fbQ: '' })
        },
      }
    })
  }
  fbCommon() {
    const self = this
    return {
      fbQ: this.state.fbQ || '',
      fbOnQ: function (e) {
        self.setState({ fbQ: e.target.value })
      },
      fbClose: function () {
        self.setState({ fbOpen: null, fbQ: '' })
      },
    }
  }
  fbOpts(o) {
    return Object.keys(o).map(function (k) {
      return { id: k, name: o[k].name, sub: o[k].sub || '' }
    })
  }
  renderVals() {
    const self = this,
      s = this.state
    const M = mesDe(s.fb.mon),
      A = alcanceDe(s.fb.scope)
    const selD = s.sel[M.id] || M.diaInicial
    const cells = M.cells.map(function (c) {
      return Object.assign({}, c, {
        s: conAlcance(c.s, A),
        onStr: String(c.d === selD),
        pick: function () {
          const o = Object.assign({}, self.state.sel)
          o[M.id] = c.d
          self.setState({ sel: o })
        },
      })
    })
    const d0 = M.dias[String(selD)] || M.dias[String(M.diaInicial)]
    const day = Object.assign({}, d0, {
      steps: d0.steps.map(function (p) {
        return Object.assign({}, p, { d: conAlcance(p.d, A) })
      }),
      open: d0.open.filter(function (o) {
        return !o.fam || !A.famId || o.fam === A.famId
      }),
    })
    day.clean = day.open.length === 0
    // Lo hecho en la sesión (respuestas en Tickets o Cierre de hoy, decisiones en Cierre de hoy) se ve en el día
    // del corte y deja de contar como ticket hacia tu equipo: la misma cifra del menú, Main y Operación.
    const resp = (this.props && this.props.respuestas) || {},
      dec = (this.props && this.props.decisiones) || {},
      ahora = (this.props && this.props.ahora) || Date.now()
    if (M.actual && selD === M.diaInicial) {
      day.open = day.open.map(function (o) {
        const m = /INC-\d{8}-\d{4}/.exec(o.t)
        const r = m ? resp[m[0]] : undefined
        if (r) return Object.assign({}, o, { tag: 'Respondida', cls: '', d: 'Tú respondiste ' + haceCuanto(r.en, ahora) + ' · varenne la revisa.' })
        const d = !m && o.fam ? dec[o.fam] : undefined
        if (d) return Object.assign({}, o, { tag: 'Decidido', cls: '', d: textoDecision(d) + ' ' + haceCuanto(d.en, ahora) + ' · el cierre vuelve a En proceso.' })
        return o
      })
      // Decisiones sobre casos que el día no listaba (p. ej. una diferencia de una familia que solo tenía preguntas).
      Object.keys(dec).forEach(function (fam) {
        if (A.famId && fam !== A.famId) return
        if (day.open.some(function (o) { return o.fam === fam && o.tag === 'Decidido' })) return
        const d = dec[fam]
        day.open = day.open.concat([
          { fam: fam, t: nombreFamilia(fam) + ' · ' + d.codigo, d: textoDecision(d) + ' ' + haceCuanto(d.en, ahora) + ' · el cierre vuelve a En proceso.', tag: 'Decidido', cls: '', href: '/cliente/main' },
        ])
      })
      day.clean = day.open.length === 0
    }
    const tks = ticketsHaciaLaFirma(A.famId).filter(function (t) {
      return !resp[t.id]
    })
    const kpis = M.kpis[A.id].map(function (k) {
      if (!M.actual || k.l !== 'Tickets hacia tu equipo') return k
      return Object.assign({}, k, {
        v: String(tks.length),
        s: tks.length === 0 ? 'nada pendiente de tu equipo' : 'esperan tu respuesta · respondes en 1,4 días',
      })
    })
    const tickets = Object.assign({}, CIERRE.tickets, {
      titulo:
        tks.length === 0
          ? 'Ningún ticket espera a tu equipo.'
          : tks.length === 1
            ? '1 ticket espera a tu equipo.'
            : tks.length + ' tickets esperan a tu equipo.',
      filas: tks,
    })
    const slas = M.slas.map(function (r) {
      return Object.assign({}, r, {
        meta: numero(r.meta, 0) + ' %',
        res: numero(r.res, 1) + ' %',
        trLbl:
          'Últimos seis meses: ' +
          r.serie
            .map(function (w) {
              return numero(w, 0) + ' %'
            })
            .join(', '),
      })
    })
    return Object.assign(this.fbCommon(), {
      fb: this.fbBuild([
        {
          id: 'scope',
          label: 'Alcance',
          search: true,
          groups: [
            {
              label: '',
              items: ALCANCES.slice(0, 1).map(function (a) {
                return { id: a.id, name: a.name, sub: a.sub, short: a.name }
              }),
            },
            {
              label: 'Familias',
              items: ALCANCES.slice(1).map(function (a) {
                return { id: a.id, name: a.name, sub: a.sub }
              }),
            },
          ],
        },
        {
          id: 'mon',
          label: 'Período',
          groups: [
            {
              label: '',
              items: MESES.map(function (m) {
                return { id: m.id, name: m.name, sub: m.sub }
              }),
            },
          ],
        },
      ]),
      headline: M.headline,
      meta: M.meta[A.id],
      perName: M.perName,
      kpis: kpis,
      calTitle: M.calTitle,
      cells: cells,
      day: day,
      slaTitle: M.slaTitle,
      slaCols: 'minmax(260px,2.4fr) 64px 110px 120px 80px minmax(220px,2.2fr)',
      slas: slas,
      qTitle: M.qTitle,
      qNote:
        'Origen dice dónde nace la diferencia, no quién la resuelve: varenne las trabaja todas. Las que nacen en el cliente necesitan una respuesta tuya por ticket.',
      causes: M.causes,
      tickets: tickets,
      notaPie: CIERRE.nota,
    })
  }
}

export default Component
