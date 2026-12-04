// @ts-nocheck
// Origen: Cartola.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  db() {
    if (this._db) return this._db
    const L = (a) =>
      a.map((x) => ({
        f: '22-09-2026',
        a: x[0],
        cod: x[1],
        d: x[2],
        m: x[3],
        mon: x[4],
        cls: x[5] ? 'hit' : '',
      }))
    const S = (k, s, c) => ({ k, s, c })
    this._db = {
      ct1: {
        prio: 1,
        cli: 'Patrimonial Lima',
        cust: 'Sura',
        acc: 'ACC-1031',
        port: 'Cartera conservadora CLP',
        who: 'Analista 03',
        vence: '10:00',
        why: [
          'Cliente con D+0 a las 10:00',
          'Vence en 20 min',
          'Retiene 13,0 M CLP',
          'Hay propuestas listas para aprobar',
        ],
        stages: [
          S('Recibida', '07:42', 'done'),
          S('Validada', 'QC-03 con alerta', 'warn'),
          S('Homologada', '2 sin equivalencia', 'err'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'CLP',
            dec: 0,
            inf: 1095000,
            esp: 1090000,
            espSrc: 'saldo anterior + movimientos',
            js: [
              {
                id: 'j1',
                tipo: 'Sin equivalencia',
                t: 'Abono X29 como aporte',
                det: 'MOV-003 · varenne sugiere Aporte · certeza 91 %',
                amt: 5000,
                st: 'Propuesta',
                who: 'Tú',
              },
            ],
          },
          {
            k: 'Posiciones · CFIRENTAPRIV-B',
            unit: 'cuotas',
            dec: 0,
            inf: 1250,
            esp: 0,
            espSrc: 'posición anterior + compras',
            js: [
              {
                id: 'j2',
                tipo: 'Activo nuevo',
                t: 'Alta mínima en el maestro',
                det: 'MOV-001 · fondo de inversión privado, CLP',
                amt: 1250,
                st: 'En curso',
                who: 'Analista 05',
              },
            ],
          },
        ],
        vals: [
          {
            id: 'v1',
            t: 'COPEC',
            tipo: 'Precio incoherente',
            eff: '+12,40 % · 2.400 acciones · +2.050.464 CLP de valor de mercado',
            st: 'En curso',
            who: 'Analista 02',
          },
        ],
        file: 'Cartola Sura · movimientos 22-09-2026',
        fileM: 'recibida 07:42 · 412 registros',
        lines: L([
          ['ACC-1031', 'C01', 'ABONO DIVIDENDO SQM-B', '182.400', 'CLP'],
          ['ACC-1031', 'X29', 'ABONO X29 REF 5521-09', '5.000', 'CLP', 1],
          ['ACC-1031', 'C14', 'COMPRA CFIRENTAPRIV-B 1250 CTAS', '−13.015.000', 'CLP', 1],
          ['ACC-1031', 'K11', 'COMISION CUSTODIA SEP', '−3.120', 'CLP'],
        ]),
        hist: [
          ['Cartola leyó el archivo de Sura', '07:42'],
          ['Cuadre detectó diferencia de caja +5.000', '07:44'],
          ['Maestro detectó CFIRENTAPRIV-B', '07:46'],
          ['Analista 05 tomó el alta mínima', '08:20'],
          ['Cuota marcó COPEC como incoherente', '08:05'],
        ],
        esc: {
          checks: [
            'QC-03 · la diferencia de caja es exactamente el monto del X29.',
            'MOV-007 · no hay equivalencia previa para X29 en Sura.',
            'Historial de 30 días: X29 se homologó 2 veces como Aporte y 1 como Ajuste de caja.',
          ],
          hip: 'Es un aporte del cliente; certeza estimada 91 % (dato de ejemplo).',
          ask: 'Confirmar si X29 se homologa como Aporte para Sura y si la equivalencia se reutiliza (MOV-008).',
        },
      },
      ct2: {
        prio: 2,
        cli: 'Advisors del Sur',
        cust: 'DVA',
        acc: 'ACC-1863',
        port: 'Cartera balanceada CLP',
        who: 'Analista 03',
        vence: '11:30',
        why: [
          'Cliente con D+0 a las 12:00',
          'Bloquea 12 portafolios',
          'El archivo de saldos no llegó',
        ],
        stages: [
          S('Recibida', 'saldos sin recibir', 'err'),
          S('Validada', 'QC-03 con alerta', 'warn'),
          S('Homologada', 'al día', 'done'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'CLP',
            dec: 0,
            inf: 3400118,
            esp: 3402118,
            espSrc: 'saldo anterior + movimientos',
            js: [
              {
                id: 'j4',
                tipo: 'Falta movimiento',
                t: 'Comisión de custodia de septiembre',
                det: 'CON-002 · DVA cobra 2.000 CLP el día 22 · certeza 88 %',
                amt: -2000,
                st: 'Propuesta',
                who: 'Tú',
              },
            ],
          },
          {
            k: 'Saldos y posiciones',
            unit: 'registros',
            dec: 0,
            inf: 0,
            esp: 50,
            espSrc: 'posiciones de ayer',
            js: [
              {
                id: 'j5',
                tipo: 'Archivo no recibido',
                t: 'Saldos DVA 22-09 · esperado 08:30',
                det: 'ARC-006 · alerta al custodio enviada 08:35',
                amt: -50,
                st: 'Pendiente',
                who: 'Tú',
              },
            ],
          },
        ],
        vals: [],
        file: 'Cartola DVA · movimientos 22-09-2026',
        fileM: 'recibida 07:55 · 188 registros',
        lines: L([
          ['ACC-1863', 'AB', 'ABONO TRANSFERENCIA', '120.000', 'CLP'],
          ['ACC-1863', 'CO', 'COMPRA BCI', '−98.400', 'CLP'],
        ]),
        hist: [
          ['Cartola leyó movimientos de DVA', '07:55'],
          ['Saldos DVA marcados como atrasados', '08:31'],
          ['Alerta enviada a DVA', '08:35'],
        ],
        esc: {
          checks: [
            'ARC-001 · 2 de 3 archivos de DVA recibidos.',
            'No hay correo ni carga manual registrada.',
          ],
          hip: 'Retraso del custodio; no hay error de lectura (ARC-007).',
          ask: 'Autorizar contacto directo con DVA o definir si se libera con el saldo de ayer.',
        },
      },
      ct3: {
        prio: 3,
        cli: 'Gestión Austral',
        cust: 'Sura',
        acc: 'ACC-6050',
        port: 'Cartera renta fija CLP',
        who: 'Analista 03',
        vence: '10:30',
        why: [
          'D+0 a las 12:00',
          'Dos justificaciones explican la diferencia',
          'Una espera decisión de Head',
        ],
        stages: [
          S('Recibida', '07:42', 'done'),
          S('Validada', 'QC-03 con alerta', 'warn'),
          S('Homologada', 'X29 escalado', 'warn'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'CLP',
            dec: 0,
            inf: 639250,
            esp: 640000,
            espSrc: 'saldo anterior + movimientos',
            js: [
              {
                id: 'j6',
                tipo: 'Sin equivalencia',
                t: 'Cargo X29 como ajuste de caja',
                det: 'MOV-003 · escalado a Head del BPO a las 09:05',
                amt: -1200,
                st: 'Escalada',
                who: 'Head del BPO',
              },
              {
                id: 'j7',
                tipo: 'Falta movimiento',
                t: 'Interés de caja de septiembre',
                det: 'CON-002 · Sura abona intereses el día 22 · certeza 72 %',
                amt: 450,
                st: 'Propuesta',
                who: 'Tú',
              },
            ],
          },
        ],
        vals: [],
        file: 'Cartola Sura · movimientos 22-09-2026',
        fileM: 'recibida 07:42',
        lines: L([
          ['ACC-6050', 'X29', 'CARGO X29 REF 5530-09', '−1.200', 'CLP', 1],
          ['ACC-6050', 'V02', 'VENTA BTU-0150', '85.200', 'CLP'],
        ]),
        hist: [
          ['Cuadre detectó diferencia de caja −750', '07:50'],
          ['Escalado a Head del BPO', '09:05'],
        ],
        esc: {
          checks: [
            'QC-03 · diferencia de −750 CLP.',
            'X29 explica −1.200; el interés de caja explica +450.',
          ],
          hip: 'Ajuste de caja más interés no informado.',
          ask: 'Decidir el tratamiento de X29.',
        },
      },
      ct4: {
        prio: 4,
        cli: 'Capital Regata MFO',
        cust: 'Ameris',
        acc: 'ACC-7615',
        port: 'Cartera global EUR',
        who: 'Analista 03',
        vence: '12:00',
        why: ['D+0 a las 12:00', 'Diferencia sin causa propuesta', 'Precio desfasado de 3 días'],
        stages: [
          S('Recibida', '07:38', 'done'),
          S('Validada', 'QC-03 con alerta', 'warn'),
          S('Homologada', 'al día', 'done'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'EUR',
            dec: 2,
            inf: 12180.55,
            esp: 12400,
            espSrc: 'saldo anterior + movimientos',
            js: [],
          },
        ],
        vals: [
          {
            id: 'v2',
            t: 'FIPASEATTLE',
            tipo: 'Precio desfasado',
            eff: 'último precio del 17-09 · 3 días hábiles · política de vigencia pendiente (PRE-004)',
            st: 'Pendiente',
            who: 'Tú',
          },
        ],
        file: 'Cartola Ameris · 22-09-2026',
        fileM: 'recibida 07:38 · 214 registros',
        lines: L([
          ['ACC-7615', 'RT', 'RETIRO PROGRAMADO', '−1.500,00', 'EUR'],
          ['ACC-7615', 'DV', 'DIVIDENDO NESTLE', '280,55', 'EUR'],
        ]),
        hist: [['Cuadre detectó diferencia de caja −219,45 EUR', '08:02']],
        esc: {
          checks: [
            'QC-03 · diferencia de −219,45 EUR.',
            'Sin movimientos sin homologar en la cuenta.',
            'FIPASEATTLE sin precio desde el 17-09.',
          ],
          hip: 'Sin hipótesis con certeza suficiente.',
          ask: 'Indicar cómo tratar la diferencia y qué precio usar para FIPASEATTLE.',
        },
      },
      ct5: {
        prio: 5,
        cli: 'Gestión Austral',
        cust: 'Sura',
        acc: '77001122%:90:EUR',
        port: 'sin portafolio asociado',
        who: 'Analista 03',
        vence: '12:00',
        why: ['Portafolio nuevo', 'Hay que avisar al cliente'],
        stages: [
          S('Recibida', '09:12', 'done'),
          S('Validada', 'superada', 'done'),
          S('Homologada', 'root desconocido', 'err'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'EUR',
            dec: 2,
            inf: 3400,
            esp: 0,
            espSrc: 'sin portafolio',
            js: [
              {
                id: 'j10',
                tipo: 'Portafolio nuevo',
                t: 'Alta mínima del root y alerta al cliente',
                det: 'MOV-002 · ALT-003',
                amt: 3400,
                st: 'Pendiente',
                who: 'Tú',
              },
            ],
          },
        ],
        vals: [],
        file: 'Cartola Sura · saldos 22-09-2026',
        fileM: 'recibida 09:12',
        lines: L([['77001122', '90', 'ABONO EUR', '3.400,00', 'EUR', 1]]),
        hist: [['Maestro detectó el root', '09:14']],
        esc: {
          checks: ['MOV-007 · sin coincidencia previa.'],
          hip: 'Cuenta nueva del cliente en EUR.',
          ask: 'Confirmar a qué portafolio pertenece.',
        },
      },
      ct6: {
        prio: 6,
        cli: 'Patrimonial Lima',
        cust: 'Sura',
        acc: 'ACC-2210',
        port: 'Cartera crecimiento CLP',
        who: 'Analista 03',
        vence: 'esperando cliente',
        why: ['Falta un dato del cliente'],
        stages: [
          S('Recibida', '07:42', 'done'),
          S('Validada', 'superada', 'done'),
          S('Homologada', 'al día', 'done'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'CLP',
            dec: 0,
            inf: 250000,
            esp: 0,
            espSrc: 'sin fecha valor',
            js: [
              {
                id: 'j11',
                tipo: 'Falta dato del cliente',
                t: 'Fecha valor del aporte',
                det: 'ALT-006 · pregunta enviada 08:12',
                amt: 250000,
                st: 'Esperando cliente',
                who: 'Cliente',
              },
            ],
          },
        ],
        vals: [],
        file: 'Cartola Sura · movimientos 22-09-2026',
        fileM: 'recibida 07:42',
        lines: L([['ACC-2210', 'AB', 'ABONO TRANSFERENCIA', '250.000', 'CLP', 1]]),
        hist: [['Pregunta enviada al cliente', '08:12']],
        esc: {
          checks: ['El cliente no respondió desde las 08:12.'],
          hip: 'Usar la fecha de la transferencia.',
          ask: 'Autorizar usar la fecha de la transferencia.',
        },
      },
      ct7: {
        prio: 7,
        cli: 'AGF Cordillera',
        cust: 'BTG Pactual',
        acc: 'ACC-8012',
        port: 'Fondo mixto USD',
        who: 'Analista 01',
        vence: '12:00',
        why: ['Duplicado escalado'],
        stages: [
          S('Recibida', '07:35', 'done'),
          S('Validada', 'QC-07 duplicado', 'warn'),
          S('Homologada', 'al día', 'done'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'USD',
            dec: 2,
            inf: 96420.2,
            esp: 48210.1,
            espSrc: 'saldo anterior + movimientos',
            js: [
              {
                id: 'j12',
                tipo: 'Duplicado',
                t: 'Ignorar segunda línea de 88120-44',
                det: 'QC-07 · mismo ID y monto · escalado 08:30',
                amt: 48210.1,
                st: 'Escalada',
                who: 'Head del BPO',
              },
            ],
          },
        ],
        vals: [],
        file: 'Cartola BTG Pactual · 22-09-2026',
        fileM: 'recibida 07:35',
        lines: L([
          ['ACC-8012', 'TR', 'ABONO 88120-44', '48.210,10', 'USD', 1],
          ['ACC-8012', 'TR', 'ABONO 88120-44', '48.210,10', 'USD', 1],
        ]),
        hist: [
          ['Cuadre detectó el duplicado', '07:52'],
          ['Escalado a Head del BPO', '08:30'],
        ],
        esc: {
          checks: ['QC-07 · mismo ID del custodio.'],
          hip: 'Duplicado del custodio.',
          ask: 'Ignorar la segunda línea.',
        },
      },
      ct8: {
        prio: 0,
        cli: 'Capital Regata MFO',
        cust: 'Ameris',
        acc: 'ACC-1044',
        port: 'Cartera dólar USD',
        who: 'Analista 03',
        vence: 'liberada 08:47',
        why: ['Liberada'],
        stages: [
          S('Recibida', '07:38', 'done'),
          S('Validada', 'superada', 'done'),
          S('Homologada', 'al día', 'done'),
        ],
        secs: [
          {
            k: 'Caja',
            unit: 'USD',
            dec: 2,
            inf: 9900.4,
            esp: 9880.4,
            espSrc: 'saldo anterior + movimientos',
            js: [
              {
                id: 'j13',
                tipo: 'Falta movimiento',
                t: 'Interés de caja',
                det: 'CON-002 · aprobado por Analista 03',
                amt: 20,
                st: 'Aplicada',
                who: 'Analista 03',
              },
            ],
          },
        ],
        vals: [],
        file: 'Cartola Ameris · 22-09-2026',
        fileM: 'recibida 07:38',
        lines: L([['ACC-1044', 'IN', 'INTERES CAJA', '20,00', 'USD', 1]]),
        hist: [
          ['Justificación aprobada', '08:45'],
          ['Cartola liberada', '08:47'],
        ],
        esc: { checks: [], hip: '—', ask: '' },
      },
    }
    return this._db
  }
  renderVals() {
    const role = this.props.role || 'analista'
    const cid = this.props.cid || 'ct1'
    const st = Object.assign(
      {
        ap: {},
        add: {},
        rel: { ct8: true },
        tab: 'res',
        mode: 'main',
        type: 'Falta movimiento',
        prio: 'd0',
        sent: {},
      },
      this.state || {},
    )
    const c0 = this.db()[cid] || this.db().ct1
    const fmt = (n, dec, sign) => {
      const s = Math.abs(n).toLocaleString('es-CL', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      })
      return (n < 0 ? '−' : sign && n > 0 ? '+' : '') + s
    }
    const isRel = !!st.rel[cid]
    const stOf = (j) =>
      st.ap[j.id]
        ? 'Aplicada'
        : (st.rej || {})[j.id]
          ? 'Devuelta'
          : st.sent[j.id]
            ? 'Escalada'
            : j.st
    const SC = {
      Devuelta: 'warn',
      Aplicada: 'ok',
      Propuesta: 'run',
      'En curso': 'run',
      Escalada: 'warn',
      Pendiente: 'err',
      'Esperando cliente': 'mut',
    }
    const canAct = (j, s) =>
      (s === 'Propuesta' && (j.who === 'Tú' || role === 'head')) ||
      (s === 'Escalada' && role === 'head') ||
      (s === 'En curso' && role === 'head')
    const actL = (s) => (s === 'Escalada' ? 'Revisar y decidir' : 'Revisar y aprobar')
    const secs = c0.secs.map((s, si) => {
      const diff = Math.round((s.inf - s.esp) * 100) / 100
      const added = (st.add[cid] || []).filter((a) => a.si === si)
      const all = s.js.concat(added)
      let run = diff,
        app = diff
      const js = all.map((j) => {
        const sj = stOf(j)
        run = Math.round((run - j.amt) * 100) / 100
        if (sj === 'Aplicada') app = Math.round((app - j.amt) * 100) / 100
        return {
          ...j,
          stL:
            sj === 'Propuesta'
              ? 'Propuesta · ' + j.who
              : sj + (j.who && sj !== 'Aplicada' && sj !== 'Propuesta' ? ' · ' + j.who : ''),
          sc: SC[sj] || 'mut',
          amtF: fmt(j.amt, s.dec, true),
          runF: fmt(run, s.dec, true),
          can: !isRel && canAct(j, sj),
          actL: actL(sj),
          act: () => this.setState({ mode: 'rev', rev: j.id, work: j.id }),
          si: si,
        }
      })
      const ok = app === 0
      return {
        ...s,
        si,
        infF: fmt(s.inf, s.dec) + ' ' + s.unit,
        espF: fmt(s.esp, s.dec) + ' ' + s.unit,
        diffF: fmt(diff, s.dec, true),
        js,
        empty: js.length === 0,
        appN: app,
        appF: fmt(app, s.dec, true) + ' ' + s.unit,
        resLbl: 'Queda sin explicar con lo aplicado',
        resCls: ok ? 'res-ok' : 'res-bad',
        resSc: ok ? 'ok' : 'warn',
        resSt: ok ? 'Cuadra' : run === 0 ? 'Cuadra si se aprueba lo propuesto' : 'No cuadra',
        note: ok
          ? 'Las justificaciones aplicadas explican toda la diferencia.'
          : run === 0
            ? 'Lo propuesto y en curso explica toda la diferencia; falta aprobarlo.'
            : 'Aun aprobando todo lo propuesto queda ' +
              fmt(run, s.dec, true) +
              ' ' +
              s.unit +
              ' sin explicar: agrega una justificación o escala.',
      }
    })
    const vals = c0.vals.map((v) => {
      const sv = st.ap[v.id] ? 'Aplicada' : v.st
      return {
        ...v,
        stL: sv === 'Aplicada' ? 'Liberado' : sv,
        sc: SC[sv] || 'mut',
        can: !isRel && sv !== 'Aplicada' && (v.who === 'Tú' || role === 'head'),
        actL: v.tipo === 'Precio desfasado' ? 'Usar último precio' : 'Liberar precio',
        act: () => this.setState({ ap: Object.assign({}, st.ap, { [v.id]: true }) }),
      }
    })
    const cuadra = secs.every((s) => s.appN === 0)
    const valOk = vals.every((v) => v.sc === 'ok')
    const liberable = cuadra && valOk && !isRel
    let wk =
      st.mode === 'rev'
        ? st.rev
        : st.work ||
          (st.mode === 'add' ? 'dif-' + (secs.find((s) => s.appN !== 0) || secs[0]).si : '')
    const todo = []
    secs.forEach((s) =>
      s.js.forEach((j) =>
        todo.push({
          key: j.id,
          kind: j.can ? 'rev' : 'sel',
          t: j.t,
          tipo: j.tipo,
          st: j.stL.split(' · ')[0],
          who: j.who,
          sc: j.sc,
          ic: j.sc === 'ok' ? 'var(--ok)' : 'var(--line-2)',
        }),
      ),
    )
    vals.forEach((v) =>
      todo.push({
        key: v.id,
        kind: 'sel',
        t: v.t,
        tipo: v.tipo,
        st: v.stL,
        who: v.who,
        sc: v.sc,
        ic: v.sc === 'ok' ? 'var(--ok)' : 'var(--line-2)',
      }),
    )
    secs.forEach((s) => {
      if (s.empty && s.appN !== 0)
        todo.push({
          key: 'dif-' + s.si,
          kind: 'add',
          t: 'Diferencia de ' + s.k.toLowerCase() + ' sin justificar',
          tipo: 'Saldo no cuadra',
          st: 'Pendiente',
          who: c0.who === 'Analista 03' && role === 'analista' ? 'Tú' : c0.who,
          sc: 'err',
          ic: 'var(--line-2)',
        })
    })
    const pendN = todo.filter((t) => t.sc !== 'ok').length
    if (st.mode === 'add' && !todo.some((t) => t.key === wk)) {
      const sA = secs.find((x) => x.appN !== 0) || secs[0]
      const f =
        todo.find((t) => t.sc !== 'ok' && sA.js.some((j) => j.id === t.key)) ||
        todo.find((t) => t.sc !== 'ok')
      wk = f ? f.key : ''
    }
    todo.forEach((t) => {
      const on = !!wk && t.key === wk
      t.on = on
      t.cls = on ? 'sel' : ''
      t.cur = on ? 'true' : 'false'
      t.tip =
        t.kind === 'rev'
          ? 'Revisar antes de aprobar'
          : t.kind === 'add'
            ? 'Agregar una justificación'
            : 'Marcar como el caso en que trabajas'
      t.pick = () => {
        if (t.kind === 'rev') this.setState({ mode: 'rev', rev: t.key, work: t.key })
        else if (t.kind === 'add') this.setState({ mode: 'add', work: t.key })
        else this.setState({ work: t.key })
      }
    })
    secs.forEach((s) =>
      s.js.forEach((j) => {
        j.selCls = wk && j.id === wk ? 'sel' : ''
      }),
    )
    const stg = c0.stages
      .concat([
        {
          k: 'Cuadrada',
          s: cuadra ? 'diferencia 0' : 'queda ' + (secs.find((s) => s.appN !== 0) || secs[0]).appF,
          c: cuadra ? 'done' : 'warn',
        },
        {
          k: 'Valorizada',
          s:
            vals.length === 0
              ? 'precios al día'
              : valOk
                ? 'precios liberados'
                : vals.filter((v) => v.sc !== 'ok').length + ' precio con alerta',
          c: valOk ? 'done' : 'run',
        },
        {
          k: 'Liberada',
          s: isRel
            ? cid === 'ct8'
              ? '08:47'
              : '09:42'
            : liberable
              ? 'lista para liberar'
              : 'meta ' + c0.vence,
          c: isRel ? 'done' : liberable ? 'run' : 'todo',
        },
      ])
      .map((s) => ({ ...s, cls: s.c }))
    const rq = []
    secs.forEach((s) =>
      s.js.forEach((j) => {
        if (j.can) rq.push(j)
      }),
    )
    const nP =
      rq.filter((j) => j.actL === 'Revisar y aprobar').length + vals.filter((v) => v.can).length
    const nD = rq.filter((j) => j.actL === 'Revisar y decidir').length
    let primaryL,
      primary,
      primaryOff = false
    if (isRel) {
      primaryL = 'Cartola liberada'
      primaryOff = true
      primary = () => {}
    } else if (liberable) {
      primaryL = 'Liberar cartola'
      primary = () => this.setState({ rel: Object.assign({}, st.rel, { [cid]: true }) })
    } else if (rq.length > 0) {
      primaryL =
        (role === 'head' && nD ? 'Revisar y decidir · ' : 'Revisar propuestas · ') + rq.length
      primary = () => this.setState({ mode: 'rev', rev: rq[0].id })
    } else if (nP > 0) {
      primaryL = 'Liberar precios · ' + nP
      primary = () => {
        const ap = Object.assign({}, st.ap)
        vals.forEach((v) => {
          if (v.can) ap[v.id] = true
        })
        this.setState({ ap })
      }
    } else {
      primaryL = 'Liberar cartola'
      primaryOff = true
      primary = () => {}
    }
    const T = [
      ['res', 'Resumen', String(pendN)],
      ['file', 'Archivo original', String(c0.lines.length)],
      ['hist', 'Historial', String(c0.hist.length)],
    ]
    const TY = [
      'Falta movimiento',
      'Precio desfasado',
      'Diferencia de redondeo',
      'Comisión no informada',
      'Ajuste del custodio',
      'Otro',
    ]
    const P = [
      ['d0', 'Bloquea D+0'],
      ['hoy', 'Hoy'],
      ['sem', 'Esta semana'],
    ]
    const s0 = secs.find((s) => s.appN !== 0) || secs[0]
    const pend = todo
      .filter((t) => t.sc !== 'ok')
      .map((t) => t.t.toLowerCase())
      .join('; ')
    const stLbl = isRel
      ? 'Liberada'
      : liberable
        ? 'Lista para liberar'
        : pendN
          ? pendN + ' por resolver'
          : 'Al día'
    const title = isRel
      ? 'La cartola ' + c0.acc + ' está liberada.'
      : liberable
        ? 'La cartola ' + c0.acc + ' cuadra y está lista para liberar.'
        : 'La cartola ' +
          c0.acc +
          ' no se puede liberar: ' +
          (pendN === 1 ? 'falta 1 justificación.' : 'faltan ' + pendN + ' justificaciones.')
    const inMain = st.mode === 'main'
    /* revisión de una justificación antes de aprobarla (cuatro ojos) */
    let rv = {
      pos: '',
      by: '',
      t: '',
      det: '',
      stL: '',
      sc: 'mut',
      kv: [],
      sec: '',
      eff: [],
      lines: [],
      noLines: true,
      hist: [],
      can: false,
      okL: 'Aprobar',
      hasNext: false,
      ok: () => {},
      okNext: () => {},
      back: () => {},
    }
    if (st.mode === 'rev') {
      let jj = null,
        ss = null
      secs.forEach((s) =>
        s.js.forEach((j) => {
          if (j.id === st.rev) {
            jj = j
            ss = s
          }
        }),
      )
      if (jj) {
        const k = rq.findIndex((j) => j.id === jj.id),
          nx = rq.filter((j) => j.id !== jj.id)[0]
        const by = jj.who === 'Tú' ? 'varenne (propuesta automática)' : jj.who
        const after = Math.round((ss.appN - jj.amt) * 100) / 100
        const ap = (extra) => Object.assign({}, st.ap, extra)
        rv = {
          pos: k >= 0 ? k + 1 + ' de ' + rq.length : 'ya resuelta',
          by,
          t: jj.t,
          det: jj.det,
          stL: jj.stL,
          sc: jj.sc,
          kv: [
            { k: 'Tipo', v: jj.tipo },
            { k: 'Monto', v: jj.amtF + ' ' + ss.unit },
            { k: 'Sección', v: ss.k },
            { k: 'Responsable', v: jj.who },
          ],
          sec: ss.k,
          eff: [
            { k: 'Diferencia a explicar', v: ss.diffF + ' ' + ss.unit, cls: '' },
            { k: 'Queda hoy con lo aplicado', v: ss.appF, cls: '' },
            { k: 'Esta justificación', v: jj.amtF + ' ' + ss.unit, cls: '' },
            {
              k: jj.can ? 'Queda si la apruebas' : 'Queda',
              v: jj.can ? fmt(after, ss.dec, true) + ' ' + ss.unit : ss.appF,
              cls: (jj.can ? after : ss.appN) === 0 ? 'res-ok' : 'res-bad',
            },
          ],
          lines: c0.lines.filter((p) => p.cls === 'hit'),
          noLines: !c0.lines.some((p) => p.cls === 'hit'),
          hist: c0.hist.map((h) => ({ t: h[0], at: h[1] })),
          can: jj.can,
          okL: jj.actL === 'Revisar y decidir' ? 'Decidir y aprobar' : 'Aprobar',
          hasNext: jj.can && !!nx,
          ok: () => this.setState({ ap: ap({ [jj.id]: true }), mode: 'main', tab: 'res' }),
          okNext: () => {
            if (nx) this.setState({ ap: ap({ [jj.id]: true }), rev: nx.id, work: nx.id })
          },
          back: () =>
            this.setState({
              rej: Object.assign({}, st.rej || {}, { [jj.id]: true }),
              mode: 'main',
              tab: 'res',
            }),
        }
      }
    }
    return {
      c: { ...c0, pCls: c0.prio === 1 ? 'p1' : '', prio: c0.prio || '—' },
      title,
      stLbl,
      stChip: isRel || liberable ? 'chip-ok' : c0.prio <= 2 ? 'chip-err' : 'chip-warn',
      stages: stg,
      secs,
      secs0: s0,
      vals,
      todo,
      pendN,
      totN: todo.length,
      released: isRel && inMain && st.tab === 'res',
      showLib: liberable && inMain,
      hist: c0.hist
        .map((h) => ({ t: h[0], at: h[1] }))
        .concat(
          Object.keys(st.ap)
            .filter((k) => secs.some((s) => s.js.some((j) => j.id === k)))
            .map((k) => ({
              t: 'Justificación aprobada por ' + (role === 'head' ? 'Head del BPO' : 'ti'),
              at: '09:41',
            })),
        ),
      tabs: T.map((t) => ({
        lbl: t[1],
        n: t[2],
        on: st.tab === t[0],
        pick: () => this.setState({ tab: t[0], mode: 'main' }),
      })),
      tRes: inMain && st.tab === 'res',
      tFile: inMain && st.tab === 'file',
      tHist: inMain && st.tab === 'hist',
      tAdd: st.mode === 'add',
      tEsc: st.mode === 'esc',
      tRev: st.mode === 'rev',
      tWork: st.mode === 'add' || st.mode === 'rev',
      rv,
      inMain,
      inSub: !inMain,
      types: TY.map((t) => ({ lbl: t, on: st.type === t, pick: () => this.setState({ type: t }) })),
      prios: P.map((p) => ({
        lbl: p[1],
        on: st.prio === p[0],
        pick: () => this.setState({ prio: p[0] }),
      })),
      esc: {
        ...c0.esc,
        que:
          c0.cust +
          ' · ' +
          c0.acc +
          ' (' +
          c0.cli +
          '). ' +
          title +
          ' Pendiente: ' +
          (pend || 'nada') +
          '.',
      },
      isAn: role !== 'head',
      isHead: role === 'head',
      footNote:
        role === 'head'
          ? 'Lo que decides queda en el historial de la cartola.'
          : 'varenne prepara; la decisión es tuya.',
      primaryL,
      primary,
      primaryOff,
      goAdd: () => this.setState({ mode: 'add' }),
      goEsc: () => this.setState({ mode: 'esc' }),
      backMain: () => this.setState({ mode: 'main' }),
      addJ: () => {
        const a = Object.assign({}, st.add)
        const l = (a[cid] || []).slice()
        l.push({
          id: cid + '-n' + l.length,
          si: s0.si,
          tipo: st.type,
          t: st.type + ' · agregada por ' + (role === 'head' ? 'Head del BPO' : 'ti'),
          det: 'con evidencia adjunta',
          amt: s0.appN,
          st: 'Aplicada',
          who: role === 'head' ? 'Head del BPO' : 'Tú',
        })
        a[cid] = l
        this.setState({ add: a, mode: 'main', tab: 'res' })
      },
      sendEsc: () => {
        const s = Object.assign({}, st.sent)
        secs.forEach((x) =>
          x.js.forEach((j) => {
            if (j.sc === 'run' || j.sc === 'err') s[j.id] = true
          }),
        )
        this.setState({ sent: s, mode: 'main' })
      },
      unrelease: () => {
        const r = Object.assign({}, st.rel)
        delete r[cid]
        this.setState({ rel: r })
      },
      full: !!this.props.full,
      notFull: !this.props.full,
      fullLbl: this.props.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => {
        if (this.props.onToggleFull) this.props.onToggleFull()
      },
      close: () => {
        if (this.props.onClose) this.props.onClose()
      },
      hasNext: !!this.props.onNext,
      nextLbl: this.props.nextLbl || 'Siguiente caso',
      nextTip: this.props.nextTip || '',
      goNext: () => {
        this.setState({ mode: 'main', tab: 'res', work: '' })
        if (this.props.onNext) this.props.onNext()
      },
      addNext: () => {
        const a = Object.assign({}, st.add)
        const l = (a[cid] || []).slice()
        l.push({
          id: cid + '-n' + l.length,
          si: s0.si,
          tipo: st.type,
          t: st.type + ' · agregada por ' + (role === 'head' ? 'Head del BPO' : 'ti'),
          det: 'con evidencia adjunta',
          amt: s0.appN,
          st: 'Aplicada',
          who: role === 'head' ? 'Head del BPO' : 'Tú',
        })
        a[cid] = l
        this.setState({ add: a, mode: 'main', tab: 'res' })
        if (this.props.onNext) this.props.onNext()
      },
    }
  }
}

export default Component
