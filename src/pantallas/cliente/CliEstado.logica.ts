// @ts-nocheck
// Origen: CliEstado.dc.html. Las preguntas salen de la cola de Quillay (vistas-cliente-extra) y las solicitudes de
// src/datos/extra/clisolic.json, como en Mis solicitudes. Los plazos por prioridad son dato propio de ejemplo.
import { DCLogic } from '@/comp/dc'
import { preguntasFirma } from '@/datos/vistas-cliente-extra'
import { CORTE } from '@/datos/vistas'
import { fecha } from '@/varenne/formato'
import { SOLICITUDES } from './CliSolic.datos'

class Component extends DCLogic {
  cliTickets() {
    return SOLICITUDES
  }
  cliVals() {
    return preguntasFirma()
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
      { n: 'Josefa Muñoz', r: 'Analista BPO' },
      { n: 'Valentina Soto', r: 'Soporte' },
      { n: 'Martín Rivas', r: 'Jefe de operaciones' },
    ]
  }

  pc(a, b) {
    return b ? (Math.round((a / b) * 1000) / 10).toFixed(1).replace('.', ',') + ' %' : '—'
  }
  renderVals() {
    const self = this,
      META = 95
    const WHAT = {
      Crítico: 'Frena un cierre o una publicación',
      Material: 'Cambia una cifra que ves',
      Menor: 'No cambia cifras ni frena trabajo',
      Informativo: 'Consulta o mejora sin urgencia',
    }
    const OBJ = {
      Crítico: ['1 h', '4 h'],
      Material: ['4 h', '1 día'],
      Menor: ['1 día', '3 días'],
      Informativo: ['1 día', '5 días'],
    }
    const sla = this.cliSla(),
      tk = this.cliTickets(),
      vs = this.cliVals()
    const tr = sla.reduce(function (a, r) {
        return a + r.res
      }, 0),
      tm = sla.reduce(function (a, r) {
        return a + r.met
      }, 0)
    const row = function (sev, o1, o2, res, met, cls, what) {
      const p = res ? (met / res) * 100 : 0
      return {
        sev: sev,
        what: what,
        o1: o1,
        o2: o2,
        res: res,
        met: met,
        cls: cls,
        pct: self.pc(met, res),
        w: Math.round(p),
        sq: p >= META ? 'ok' : 'wait',
        barCls: p >= META ? '' : 'wait',
      }
    }
    const slaRows = sla
      .map(function (r) {
        return row(r.sev, OBJ[r.sev][0], OBJ[r.sev][1], r.res, r.met, '', WHAT[r.sev])
      })
      .concat([row('Total', '', '', tr, tm, 'tot', '')])
    const open = tk.filter(function (t) {
        return t.st < 4
      }),
      wait = tk.filter(function (t) {
        return t.st === 2
      })
    const pv = vs.filter(function (v) {
      return v.paso === 0
    })
    const pend = pv
      .map(function (v) {
        return {
          id: v.codigo,
          title: v.titulo,
          kind: 'Pregunta · ' + v.tipo,
          fam: v.familia,
          when: 'Abierta el ' + v.abierta,
          sq: 'wait',
          href: '/cliente/clivalidar',
        }
      })
      .concat(
        wait.map(function (t) {
          return {
            id: t.id,
            title: t.title,
            kind: 'Solicitud · ' + t.typ,
            fam: t.fam,
            when: 'varenne espera tu respuesta',
            sq: 'wait',
            href: '/cliente/clisolic',
          }
        }),
      )
    const tiles = [
      {
        name: 'Plazos cumplidos',
        sq: (tm / tr) * 100 >= META ? 'ok' : 'wait',
        v: this.pc(tm, tr),
        sub: tm + ' de ' + tr + ' solicitudes resueltas a tiempo · meta ' + META + ' %',
      },
      {
        name: 'Resueltas en 30 días',
        sq: 'none',
        v: String(tr),
        sub: tm + ' dentro del plazo y ' + (tr - tm) + ' fuera',
      },
      {
        name: 'Solicitudes abiertas',
        sq: 'proc',
        v: String(open.length),
        sub: wait.length + ' esperan tu respuesta',
      },
      {
        name: 'Preguntas por responder',
        sq: 'wait',
        v: String(pv.length),
        sub: 'de la cola de Quillay · corte ' + fecha(CORTE),
      },
    ]
    const team = this.cliTeam().map(function (m) {
      return {
        n: m.n,
        r: m.r,
        ini: m.n
          .split(' ')
          .map(function (w) {
            return w.charAt(0)
          })
          .join('')
          .slice(0, 2),
      }
    })
    return { tiles: tiles, slaRows: slaRows, pend: pend, team: team, meta: META + ' %' }
  }
}

export default Component
