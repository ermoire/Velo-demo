// @ts-nocheck
// Origen: CliEstado.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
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
        title: 'El precio del Fondo privado infraestructura llega con 3 días de atraso',
        fam: 'Familia Altamira',
        typ: 'Dato',
        sev: 'Crítico',
        st: 1,
        asg: 'Josefa Muñoz',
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
            who: 'Josefa Muñoz',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-22 09:12',
            who: 'Josefa Muñoz',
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
        asg: 'Valentina Soto',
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
            who: 'Valentina Soto',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
        ],
      },
      {
        id: 'SUP-0414',
        title: 'El benchmark de perfil Moderado debe usar el IPSA total return',
        fam: 'Familia Beltrán',
        typ: 'Mejora',
        sev: 'Menor',
        st: 2,
        asg: 'Josefa Muñoz',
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
            who: 'Josefa Muñoz',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-18 09:12',
            who: 'Josefa Muñoz',
            kind: 's',
            st: 2,
            txt: 'espera tu respuesta · el plazo queda en pausa',
          },
          {
            ts: '2026-09-18 09:14',
            who: 'Josefa Muñoz',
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
        asg: 'Josefa Muñoz',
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
            who: 'Josefa Muñoz',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-20 15:02',
            who: 'Josefa Muñoz',
            kind: 's',
            st: 2,
            txt: 'espera tu respuesta · el plazo queda en pausa',
          },
          {
            ts: '2026-09-20 15:04',
            who: 'Josefa Muñoz',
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
        asg: 'Josefa Muñoz',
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
            who: 'Josefa Muñoz',
            kind: 's',
            st: 1,
            txt: 'tomó tu solicitud',
          },
          {
            ts: '2026-09-22 09:12',
            who: 'Josefa Muñoz',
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
        asg: 'Josefa Muñoz',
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
          { ts: '2026-09-02 11:30', who: 'Josefa Muñoz', kind: 's', st: 4, txt: 'la resolvió' },
        ],
      },
      {
        id: 'SUP-0402',
        title: 'Avisar por correo cuando varenne cierre el mes',
        fam: 'Todas las familias',
        typ: 'Mejora',
        sev: 'Informativo',
        st: 4,
        asg: 'Valentina Soto',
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
          { ts: '2026-08-26 16:40', who: 'Valentina Soto', kind: 's', st: 4, txt: 'la resolvió' },
        ],
      },
    ]
  }
  cliVals() {
    return [
      {
        id: 'VAL-0207',
        title: 'Aporte del 16 sep que Puerto Valores aún no informa',
        fam: 'Familia Altamira',
        typ: 'Revisar',
        ask: 'Falta en la cartola de Puerto Valores un aporte del 16 sep. ¿Puedes confirmar el monto y la fecha?',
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
        fam: 'Familia Donoso',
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
        fam: 'Familia Cifuentes',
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
        fam: 'Familia Beltrán',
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
        return v.st === 1
      }),
      today = pv.filter(function (v) {
        return v.limit.slice(0, 10) === '2026-09-22'
      })
    const MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const lim = function (iso) {
      const d = Math.round(
        (Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) -
          Date.UTC(2026, 8, 22)) /
          86400000,
      )
      return (
        'Responde antes de ' +
        (d === 0
          ? 'hoy'
          : d === 1
            ? 'mañana'
            : parseInt(iso.slice(8, 10), 10) + ' ' + MN[+iso.slice(5, 7) - 1]) +
        ' ' +
        iso.slice(11, 16)
      )
    }
    const pend = pv
      .map(function (v) {
        return {
          id: v.id,
          title: v.title,
          kind: 'Pregunta · ' + v.typ,
          fam: v.fam,
          when: lim(v.limit),
          sq: v.limit.slice(0, 10) === '2026-09-22' ? 'wait' : 'ok',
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
        name: 'Preguntas por validar',
        sq: 'wait',
        v: String(pv.length),
        sub: today.length + (today.length === 1 ? ' vence hoy' : ' vencen hoy') + ' a las 18:00',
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
