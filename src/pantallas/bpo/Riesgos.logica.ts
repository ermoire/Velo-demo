// @ts-nocheck
// Origen: Riesgos.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      { tab: 'all', sel: 'i1', full: false, per: 'sem', open: false },
      this.state || {},
    )
    const B = (arr, max, bad) =>
      arr.map((x) => ({
        d: x[0],
        v: x[1],
        w: Math.round((x[2] / max) * 100) + '%',
        c: x[2] >= bad ? 'w' : '',
      }))
    const I = [
      {
        id: 'i1',
        lvl: 'alto',
        chip: 'chip-err',
        sev: 'Riesgo alto',
        area: 'Recepción',
        owner: 'Head del BPO',
        since: '16-09',
        t: 'Sura entregó saldos con retraso en 4 de los últimos 5 días hábiles; el 21 llegó después del corte.',
        e: 'Retraso medio de 62 min sobre la hora límite de las 07:45. El 21 llegó a las 09:48, después del corte de las 09:30: el incumplimiento queda registrado aunque el archivo se procesó sin errores. Cada atraso deja sin saldo esperado a 18 portafolios de 3 clientes.',
        m: '18 portafolios · 3 clientes · fuente: control de recepción esperada (MEJ-001)',
        bars: B(
          [
            ['15-09 · en plazo', '0 min', 0],
            ['16-09 · con retraso', '38 min', 38],
            ['17-09 · con retraso', '61 min', 61],
            ['21-09 · después del corte', '123 min', 123],
            ['22-09 · con retraso', '87 min', 87],
          ],
          125,
          30,
        ),
        chartLbl: 'Minutos de atraso de Sura por día',
        src: 'Minutos de atraso sobre la hora límite · días hábiles de Chile (18 y 19 feriados) · datos de ejemplo',
        ba: [
          { k: 'Atraso medio', v: '62 min' },
          { k: 'Después del corte', v: '1 día' },
          { k: 'Portafolios', v: '18' },
        ],
        rec: 'Acordar con Sura una hora de entrega y medirla. Mientras tanto, avisar al cliente desde las 08:00 cuando falte el archivo (ALT-001).',
        recs: [
          {
            r: 'Saldos Sura 22-09',
            c: 'Gestión Austral',
            f: '22-09-2026',
            d: 'recibido 09:12 · límite 07:45 · con retraso',
          },
          {
            r: 'Saldos Sura 21-09',
            c: 'Patrimonial Lima',
            f: '21-09-2026',
            d: 'recibido 09:48 · corte 09:30 · después del corte',
          },
          {
            r: 'Saldos Sura 17-09',
            c: 'Patrimonial Lima',
            f: '17-09-2026',
            d: 'recibido 08:46 · con retraso',
          },
          {
            r: 'Saldos Sura 16-09',
            c: 'Gestión Austral',
            f: '16-09-2026',
            d: 'recibido 08:23 · con retraso',
          },
        ],
      },
      {
        id: 'i2',
        lvl: 'alto',
        chip: 'chip-err',
        sev: 'Riesgo alto',
        area: 'Equivalencias',
        owner: 'Analista 05',
        since: '15-09',
        t: 'El código X29 de Sura tiene dos tratamientos distintos en el mes.',
        e: 'Concentra 23 de 61 casos de equivalencias (38 %). Se homologó 14 veces como Aporte y 9 como Ajuste de caja: dos portafolios con el mismo hecho pueden quedar registrados distinto.',
        m: '23 casos · 4 portafolios · fuente: historial de equivalencias (MOV-003, MOV-005)',
        bars: B(
          [
            ['Aporte', '14', 14],
            ['Ajuste de caja', '9', 9],
          ],
          23,
          99,
        ),
        chartLbl: 'Homologaciones de X29 por tipo',
        src: 'Homologaciones de X29 del 01-09 al 22-09-2026 · datos de ejemplo',
        ba: [
          { k: 'Casos X29', v: '23' },
          { k: 'Del total', v: '38 %' },
          { k: 'Tratamientos', v: '2' },
        ],
        rec: 'Aprobar una equivalencia única para X29 en Sura y reutilizarla (MOV-008, propuesta). Revisar las 9 homologaciones como Ajuste de caja.',
        recs: [
          {
            r: 'ACC-1031 · X29',
            c: 'Patrimonial Lima',
            f: '22-09-2026',
            d: 'abierto · sugerido Aporte',
          },
          {
            r: 'ACC-6050 · X29',
            c: 'Gestión Austral',
            f: '22-09-2026',
            d: 'escalado a Head del BPO',
          },
          {
            r: 'ACC-6050 · X29',
            c: 'Gestión Austral',
            f: '11-09-2026',
            d: 'homologado Ajuste de caja',
          },
          { r: 'ACC-1031 · X29', c: 'Patrimonial Lima', f: '04-09-2026', d: 'homologado Aporte' },
        ],
      },
      {
        id: 'i3',
        lvl: 'alto',
        chip: 'chip-err',
        sev: 'Riesgo alto',
        area: 'Equipo',
        owner: 'Head del BPO',
        since: '22-09',
        t: 'Analista 03 concentra el 52 % de los casos abiertos de hoy.',
        e: '12 de 23 casos, y 4 de los 6 que vencen antes de las 10:30. Su tiempo medio es de 41 min; el del equipo, 24 min.',
        m: '4 clientes · 36 portafolios · fuente: cola de casos 22-09-2026 09:40',
        bars: B(
          [
            ['Analista 03', '12', 12],
            ['Analista 05', '5', 5],
            ['Analista 02', '3', 3],
            ['Analista 01', '2', 2],
            ['Analista 04', '1', 1],
          ],
          12,
          10,
        ),
        chartLbl: 'Casos abiertos por analista',
        src: 'Casos abiertos por analista a las 09:40 · datos de ejemplo',
        ba: [
          { k: 'Casos abiertos', v: '12 de 23' },
          { k: 'Vencen 10:30', v: '4 de 6' },
          { k: 'Tiempo medio', v: '41 min' },
        ],
        rec: 'Reasignar Capital Regata MFO a Analista 04 hasta el viernes y revisar la cartera el lunes.',
        recs: [
          { r: 'Patrimonial Lima', c: 'Analista 03', f: '22-09-2026', d: '5 casos abiertos' },
          { r: 'Advisors del Sur', c: 'Analista 03', f: '22-09-2026', d: '3 casos abiertos' },
          { r: 'Gestión Austral', c: 'Analista 03', f: '22-09-2026', d: '3 casos abiertos' },
          { r: 'Capital Regata MFO', c: 'Analista 03', f: '22-09-2026', d: '1 caso abierto' },
        ],
      },
      {
        id: 'i4',
        lvl: 'medio',
        chip: 'chip-warn',
        sev: 'Riesgo medio',
        area: 'Gobierno de reglas',
        owner: 'Comité de reglas',
        since: '15-09',
        t: 'Cuatro reglas se aplican a mano sin definición aprobada.',
        e: 'SAL-004 saldo esperado, SAL-007 corte del D+0, PRE-004 vigencia de precio y MOV-006 umbral de IA siguen pendientes en el SDD v0.3. Cada analista decide con su propio criterio.',
        m: '112 decisiones manuales en la semana · fuente: catálogo de reglas SDD v0.3',
        bars: B(
          [
            ['SAL-004', '48', 48],
            ['PRE-004', '31', 31],
            ['SAL-007', '21', 21],
            ['MOV-006', '12', 12],
          ],
          48,
          999,
        ),
        chartLbl: 'Decisiones manuales por regla pendiente',
        src: 'Decisiones manuales por regla del 16-09 al 22-09-2026 · datos de ejemplo',
        ba: [
          { k: 'Reglas', v: '4' },
          { k: 'Decisiones', v: '112' },
          { k: 'Analistas', v: '5' },
        ],
        rec: 'Llevar las 4 reglas al comité con una propuesta de definición para cada una, empezando por SAL-004.',
        recs: [
          {
            r: 'SAL-004',
            c: 'Saldos y posiciones',
            f: 'PENDIENTE',
            d: 'fórmula y fuentes por definir',
          },
          {
            r: 'SAL-007',
            c: 'Saldos y posiciones',
            f: 'PENDIENTE',
            d: 'hora de corte por definir',
          },
          { r: 'PRE-004', c: 'Precios', f: 'PENDIENTE', d: 'política de vigencia' },
          { r: 'MOV-006', c: 'Equivalencias', f: 'PENDIENTE', d: 'sin aprobación automática' },
        ],
      },
      {
        id: 'i5',
        lvl: 'medio',
        chip: 'chip-warn',
        sev: 'Riesgo medio',
        area: 'Uso de IA',
        owner: 'Head del BPO',
        since: '21-09',
        t: 'El 31 % de las sugerencias de IA se aprueba en menos de 10 segundos.',
        e: '47 de 152 aprobaciones de la semana se hicieron sin abrir la evidencia. La sugerencia propone; si nadie revisa, la decisión deja de ser humana en la práctica.',
        m: '47 aprobaciones · fuente: historial de decisiones (MOV-005)',
        bars: B(
          [
            ['< 10 s', '47', 47],
            ['10 a 60 s', '68', 68],
            ['> 60 s', '37', 37],
          ],
          68,
          999,
        ),
        chartLbl: 'Aprobaciones de IA por tiempo de revisión',
        src: 'Tiempo entre abrir el caso y aprobar la sugerencia · datos de ejemplo',
        ba: [
          { k: 'Aprobaciones', v: '152' },
          { k: 'En < 10 s', v: '31 %' },
          { k: 'Sin evidencia', v: '47' },
        ],
        rec: 'Pedir que se abra la evidencia antes de aprobar cuando la certeza sea menor a 95 % (propuesta, depende de MOV-006).',
        recs: [
          { r: 'ACC-1044 · QC-03', c: 'Capital Regata MFO', f: '22-09-2026', d: 'aprobado en 4 s' },
          {
            r: 'ACC-5120 · MOV-003',
            c: 'Family Office Andes',
            f: '21-09-2026',
            d: 'aprobado en 6 s',
          },
          { r: 'ACC-8012 · QC-03', c: 'AGF Cordillera', f: '17-09-2026', d: 'aprobado en 3 s' },
        ],
      },
      {
        id: 'i6',
        lvl: 'bajo',
        chip: '',
        sev: 'Riesgo bajo',
        area: 'Precios',
        owner: 'Analista 02',
        since: '16-09',
        t: 'Dos activos difieren entre fuente y custodio solo por decimales.',
        e: 'CFIPEIIA-E y FIPASEATTLE repiten la diferencia en 5 de los últimos 10 días. No cambian el valor de mercado más de 1 unidad (QC-01).',
        m: '2 activos · 14 portafolios · fuente: precios (PRE-006)',
        bars: B(
          [
            ['CFIPEIIA-E', '5 días', 5],
            ['FIPASEATTLE', '5 días', 5],
          ],
          10,
          999,
        ),
        chartLbl: 'Días con diferencia por activo',
        src: 'Días con diferencia en los últimos 10 hábiles · datos de ejemplo',
        ba: [
          { k: 'Activos', v: '2' },
          { k: 'Portafolios', v: '14' },
          { k: 'Diferencia', v: '< 1 unidad' },
        ],
        rec: 'Definir la convención de decimales por fuente y documentarla junto a PRE-007.',
        recs: [
          { r: 'CFIPEIIA-E', c: 'Precios comunes', f: '22-09-2026', d: '96,1820 frente a 96,18' },
          {
            r: 'FIPASEATTLE',
            c: 'Precios comunes',
            f: '22-09-2026',
            d: '0,000024 frente a 0,00002412',
          },
        ],
      },
    ]
    const T = [
      ['all', 'Todos'],
      ['alto', 'Alto'],
      ['medio', 'Medio'],
      ['bajo', 'Bajo'],
    ]
    const tabs = T.map((t) => ({
      lbl: t[1],
      n: t[0] === 'all' ? I.length : I.filter((i) => i.lvl === t[0]).length,
      on: st.tab === t[0],
      pick: () => {
        const f = I.filter((i) => t[0] === 'all' || i.lvl === t[0])
        this.setState({ tab: t[0], sel: f[0].id })
      },
    }))
    const list = I.filter((i) => st.tab === 'all' || i.lvl === st.tab)
    const s = I.find((i) => i.id === st.sel) || list[0]
    const rows = list.map((i) => ({
      ...i,
      on: st.open && i.id === s.id,
      pick: () => this.setState({ sel: i.id, open: true }),
    }))
    const P = [
      ['hoy', 'Hoy'],
      ['sem', 'Semana'],
      ['mes', 'Mes'],
    ]
    const pers = P.map((p) => ({
      lbl: p[1],
      on: st.per === p[0],
      pick: () => this.setState({ per: p[0] }),
    }))
    const L = { g: 'Mismo día', l: 'Procesado', y: 'En proceso', r: 'Sin procesar' }
    const SQ = { g: 'ok', l: 'ok2', y: 'proc', r: 'err' }
    const DD = ['08', '09', '10', '11', '14', '15', '16', '17', '21', '22']
    const G = (n, s, str) => ({
      n,
      s,
      lbl: n + ': ' + s,
      d: str.split('').map((c, k) => ({ c: SQ[c], t: DD[k] + ' sep · ' + L[c] })),
    })
    const W = (k, v, c, s) => ({ k, v, c, s })
    const wf = [
      {
        t: 'Movimientos',
        x: [
          W('Llegada de archivos', '100 %', 'ok', 'a tiempo'),
          W('Coherencia', '80 %', 'warn', 'QC-03 en 4 días'),
          W('Equivalencias', '60 %', 'err', 'X29 en 3 días'),
          W('Excepciones', '80 %', 'warn', '41 abiertas'),
          W('Habilitados', '99,4 %', 'ok', 'registros'),
          W('', '', '', ''),
        ],
      },
      {
        t: 'Saldos y posiciones',
        x: [
          W('Archivo recibido', '20 %', 'err', 'Sura tarde 4 de 5'),
          W('Validado y cargado', '96 %', 'ok', 'registros'),
          W('Homologados', '98 %', 'ok', '1 root nuevo'),
          W('Saldo esperado', '80 %', 'warn', 'SAL-004 pendiente'),
          W('Liberado', '90 %', 'warn', 'registros'),
          W('Mismo día D+0', '84 %', 'warn', '−6 pp'),
        ],
      },
      {
        t: 'Precios',
        x: [
          W('Fuente recibida', '100 %', 'ok', 'a tiempo'),
          W('Validado', '80 %', 'warn', 'QC-04 en 4 días'),
          W('Cargado', '100 %', 'ok', ''),
          W('Con fuente', '99,9 %', 'ok', '1 activo nuevo'),
          W('Liberado', '99,5 %', 'ok', ''),
          W('Para valorizar', '99,6 %', 'ok', '4 incoherentes'),
        ],
      },
    ]
    wf[0].x[0] = W('Llegada de archivos', '95 %', 'warn', 'Ameris tarde el 21')
    wf[0].x[5] = W('Exportable', 'flujo completo', '', '5 hojas por etapa')
    wf[1].x[0] = W('Archivo recibido', '70 %', 'err', 'Sura tarde 4 de 5 · DVA no llegó el 17')
    wf.push({
      t: 'Conciliación',
      x: [
        W('Cierres finalizados', '3 de 4', 'warn', '17-09 sin saldos de DVA · hoy en curso'),
        W('Cuadradas', '97,6 %', 'ok', 'de las posiciones'),
        W('Justificadas', '2,4 %', 'ok', 'con glosa, regla y evidencia'),
        W('Sin causa sustentada', '3', 'err', 'en el control, fuera de resultados'),
        W('Glosa más frecuente', 'JUS-001', '', 'precio desfasado tras feriados'),
        W('Resultados posibles', '2', '', 'Cuadrado o Justificado'),
      ],
    })
    const SQW = { ok: 'ok', warn: 'wait', err: 'err' }
    const wf2 = wf.map((r) => ({ ...r, x: r.x.map((x) => ({ ...x, sq: SQW[x.c] || 'none' })) }))
    const MK = {
      ok: 'Recibido oportunamente',
      late: 'Recibido con retraso',
      after: 'Recibido después del corte',
      miss: 'No recibido al corte',
      delay: 'Atrasado, todavía antes del corte',
    }
    const RD = ['15', '16', '17', '21', '22']
    const RC = (n, cli, lim, cor, str, p) => {
      const d = str.split(',').map((c, k) => ({ c, t: RD[k] + ' sep · ' + MK[c] }))
      const ok = d.filter((x) => x.c === 'ok').length
      return {
        n,
        cli,
        lim,
        cor,
        d,
        p,
        ok: ok + ' de 5',
        okCls: ok < 4 ? 'neg' : '',
        lbl: n + ': ' + d.map((x) => x.t).join('; '),
      }
    }
    const rec = [
      RC(
        'Fuente de precios',
        'Precios comunes',
        '07:30',
        '08:30',
        'ok,ok,ok,ok,ok',
        'Hoy con advertencias: QC-04 en 2 precios y PRE-006 en 1',
      ),
      RC(
        'BTG Pactual · movimientos',
        'AGF Cordillera',
        '07:45',
        '09:00',
        'ok,ok,ok,ok,ok',
        'Hoy: 1 movimiento duplicado (QC-07)',
      ),
      RC(
        'BTG Pactual · saldos',
        'AGF Cordillera',
        '07:45',
        '09:30',
        'ok,ok,ok,ok,ok',
        'Sin incidencias',
      ),
      RC(
        'Ameris · movimientos',
        'Capital Regata MFO · Family Office Andes',
        '07:45',
        '09:00',
        'ok,ok,ok,late,ok',
        'El 21 llegó tarde y se procesó sin errores',
      ),
      RC(
        'Ameris · saldos',
        'Capital Regata MFO · Family Office Andes',
        '07:45',
        '09:30',
        'ok,ok,ok,ok,ok',
        'El 17 llegó a tiempo pero vacío (0 filas); se procesó la versión 2',
      ),
      RC(
        'Sura · movimientos',
        'Patrimonial Lima · Gestión Austral',
        '07:45',
        '09:00',
        'ok,ok,ok,ok,ok',
        'Hoy: validación abierta por 7 códigos sin equivalencia',
      ),
      RC(
        'Sura · saldos',
        'Patrimonial Lima · Gestión Austral',
        '07:45',
        '09:30',
        'ok,late,late,after,late',
        'Todos se procesaron sin errores; el retraso queda registrado igual',
      ),
      RC(
        'DVA · movimientos',
        'Advisors del Sur',
        '08:00',
        '09:30',
        'ok,ok,ok,ok,ok',
        'El 21 llegó a tiempo y se rechazó (fecha valor vacía); versión 2 a las 08:41',
      ),
      RC(
        'DVA · saldos',
        'Advisors del Sur',
        '08:30',
        '10:30',
        'ok,ok,miss,ok,delay',
        'El 17 no llegó: no se generó ningún saldo para reemplazarlo',
      ),
    ]
    const SP10 = (a, d) => a.map((h, k) => ({ h: h + '%', c: k === a.length - 1 ? 'f' : '' }))
    const kpis = [
      {
        k: 'D+0 cumplido',
        v: '84 %',
        sp: SP10([90, 92, 95, 91, 93, 88, 80, 86, 82, 79]),
        d: '−6 pp',
        dCls: 'neg',
        s: 'frente a la semana anterior',
        lbl: 'Tendencia de 10 días, a la baja',
      },
      {
        k: 'Casos por 100 portafolios',
        v: '44',
        sp: SP10([55, 60, 52, 58, 62, 70, 75, 72, 80, 88]),
        d: '+9',
        dCls: '',
        s: 'frente a la semana anterior',
        lbl: 'Tendencia de 10 días, al alza',
      },
      {
        k: 'Tiempo medio de resolución',
        v: '31 min',
        sp: SP10([50, 48, 55, 52, 60, 58, 66, 70, 68, 76]),
        d: '+7 min',
        dCls: '',
        s: 'frente a la semana anterior',
        lbl: 'Tendencia de 10 días, al alza',
      },
      {
        k: 'Escalados sin respuesta en 2 h',
        v: '3',
        sp: SP10([20, 10, 20, 30, 10, 20, 40, 30, 50, 60]),
        d: '',
        dCls: '',
        s: 'de 9 escalados en la semana',
        lbl: 'Tendencia de 10 días',
      },
    ]
    return {
      wf: wf2,
      rec,
      kpis,
      days: DD,
      tabs,
      rows,
      s,
      pers,
      open: st.open,
      close: () => this.setState({ open: false, full: false }),
      drCls: st.full ? 'full' : '',
      grid: [
        G('Patrimonial Lima', '1 sin procesar', 'gggglgrggy'),
        G('Advisors del Sur', '3 sin procesar', 'gglgrgrrgy'),
        G('Gestión Austral', '2 procesados fuera del día', 'ggggglglgy'),
        G('Capital Regata MFO', 'al día', 'gggggggggy'),
        G('AGF Cordillera', '1 procesado fuera del día', 'ggglgggggy'),
        G('Family Office Andes', 'al día', 'gggggggggy'),
      ],
      full: st.full,
      notFull: !st.full,
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
    }
  }
}

export default Component
