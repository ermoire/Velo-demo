// @ts-nocheck
// Origen: CliEstado.dc.html. Las preguntas salen de la cola de Quillay (vistas-cliente-extra) con su plazo de
// respuesta (datos/operacion), las solicitudes de src/datos/extra/clisolic.json, como en Mis solicitudes, y el
// cumplimiento por prioridad y el equipo de src/datos/extra/cliestado.json (personas de Quillay).
// Lo hecho en la sesión llega por props (claves compartidas de src/comp/sesion.ts): las preguntas respondidas
// (respuestas) salen de «Lo que espera tu respuesta», y las solicitudes creadas, respondidas o reabiertas
// (tickets, seguimiento) cambian «Solicitudes abiertas», igual que en Mis solicitudes.
import { DCLogic } from '@/comp/dc'
import { preguntasFirma } from '@/datos/vistas-cliente-extra'
import { itemOperacion, venceRespuesta } from '@/datos/operacion'
import { DATOS } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import type CLIESTADO from '@/datos/extra/cliestado.json'
import { extraActiva } from '@/datos/firma-activa'
import { OBJETIVOS, SOLICITUDES } from './CliSolic.datos'
import { solicitudesConSesion } from './CliSolic.sesion'

// Extra de la firma activa (cumplimiento por prioridad, meta y equipo).
const estado = await extraActiva<typeof CLIESTADO>('cliestado')

class Component extends DCLogic {
  cliTickets() {
    const p = this.props
    return solicitudesConSesion(SOLICITUDES, p.tickets || {}, p.seguimiento || {}, p.ahora || Date.now())
  }
  cliVals() {
    const resp = this.props.respuestas || {}
    // Una pregunta respondida en la sesión pasa a «Respondida · varenne la revisa» (paso 1), como en CliValidar.
    return preguntasFirma().map(function (v) {
      return resp[v.codigo] && v.paso === 0 ? Object.assign({}, v, { paso: 1 }) : v
    })
  }
  cliSla() {
    return estado.cumplimiento30d
  }
  cliTeam() {
    return estado.equipo
      .map(function (e) {
        const p = DATOS.personas.find(function (x) {
          return x.id === e.persona
        })
        return p ? { n: p.nombre, r: e.rol } : null
      })
      .filter(Boolean)
  }
  /** ISO del plazo de respuesta de una pregunta (o su apertura si no trae plazo). */
  venceIso(v) {
    return itemOperacion(v.codigo)?.vence ?? v.abiertaEn
  }

  pc(a, b) {
    return b ? (Math.round((a / b) * 1000) / 10).toFixed(1).replace('.', ',') + ' %' : '—'
  }
  renderVals() {
    const self = this,
      META = estado.meta
    const WHAT = {
      Crítico: 'Frena un cierre o una publicación',
      Material: 'Cambia una cifra que ves',
      Menor: 'No cambia cifras ni frena trabajo',
      Informativo: 'Consulta o mejora sin urgencia',
    }
    const OBJ = OBJETIVOS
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
      }),
      nuevas = tk.filter(function (t) {
        return !SOLICITUDES.some(function (b) {
          return b.id === t.id
        })
      })
    const pv = vs
      .filter(function (v) {
        return v.paso === 0
      })
      .sort(function (a, b) {
        return self.venceIso(a) < self.venceIso(b)
          ? -1
          : self.venceIso(a) > self.venceIso(b)
            ? 1
            : 0
      })
    const primera = pv.length ? self.venceIso(pv[0]).slice(0, 10) : null
    const pend = pv
      .map(function (v) {
        return {
          id: v.codigo,
          title: v.titulo,
          kind: 'Pregunta · ' + v.tipo,
          fam: v.familia,
          when: 'Responde antes del ' + venceRespuesta(v.codigo),
          sq: self.venceIso(v).slice(0, 10) === primera ? 'wait' : 'ok',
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
        sub:
          wait.length +
          ' esperan tu respuesta' +
          (nuevas.length ? ' · ' + nuevas.length + (nuevas.length === 1 ? ' nueva' : ' nuevas') : ''),
      },
      {
        name: 'Preguntas por validar',
        sq: 'wait',
        v: String(pv.length),
        sub: primera ? 'La primera vence el ' + fecha(primera) : 'Nada por responder',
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
