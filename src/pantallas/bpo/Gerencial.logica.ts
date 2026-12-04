// @ts-nocheck
// Origen: Gerencial.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      {
        view: 'flow',
        type: 'm',
        node: null,
        kpi: null,
        open: false,
        kind: 'node',
        cli: 'pl',
        item: null,
        esc: 'h1',
        ntab: 'cli',
        from: 'node',
        full: false,
        tlv: 'rec',
        day: '2026-09-22',
        file: 'f-dva-s',
        con: 'j1',
        rs: 'all',
        sel: {},
        fCli: 'all',
        fCus: 'all',
        fCcy: 'all',
        fGl: 'all',
      },
      this.state || {},
    )
    const C = [
      {
        id: 'pl',
        n: 'Patrimonial Lima',
        an: 'Analista 03',
        p: 9,
        m: '2 sin equivalencia',
        mc: 'err',
        s: 'Al día',
        sc: 'ok',
        pr: '1 incoherente',
        pc: 'warn',
        e: '2 bloquean',
        ec: 'err',
        d0: '5 de 9',
        chip: 'chip-err',
        st: 'En riesgo',
        risk: true,
      },
      {
        id: 'as',
        n: 'Advisors del Sur',
        an: 'Analista 03',
        p: 12,
        m: '1 alerta',
        mc: 'warn',
        s: 'Saldos DVA sin recibir',
        sc: 'err',
        pr: 'Al día',
        pc: 'ok',
        e: 'Al día',
        ec: 'ok',
        d0: '0 de 12',
        chip: 'chip-err',
        st: 'En riesgo',
        risk: true,
      },
      {
        id: 'ga',
        n: 'Gestión Austral',
        an: 'Analista 03',
        p: 8,
        m: '2 alertas',
        mc: 'warn',
        s: 'Saldos Sura 09:12',
        sc: 'warn',
        pr: 'Al día',
        pc: 'ok',
        e: '1 escalado',
        ec: 'warn',
        d0: '6 de 8',
        chip: 'chip-warn',
        st: 'Atento',
        risk: false,
      },
      {
        id: 'cr',
        n: 'Capital Regata MFO',
        an: 'Analista 03',
        p: 7,
        m: '1 alerta',
        mc: 'warn',
        s: 'Al día',
        sc: 'ok',
        pr: 'Al día',
        pc: 'ok',
        e: 'Al día',
        ec: 'ok',
        d0: '6 de 7',
        chip: 'chip-ok',
        st: 'A tiempo',
        risk: false,
      },
      {
        id: 'ac',
        n: 'AGF Cordillera',
        an: 'Analista 01',
        p: 10,
        m: '1 duplicado',
        mc: 'warn',
        s: 'Al día',
        sc: 'ok',
        pr: 'Al día',
        pc: 'ok',
        e: 'Al día',
        ec: 'ok',
        d0: '9 de 10',
        chip: 'chip-ok',
        st: 'A tiempo',
        risk: false,
      },
      {
        id: 'fa',
        n: 'Family Office Andes',
        an: 'Analista 04',
        p: 6,
        m: 'Al día',
        mc: 'ok',
        s: 'Al día',
        sc: 'ok',
        pr: 'Al día',
        pc: 'ok',
        e: 'Al día',
        ec: 'ok',
        d0: '5 de 6',
        chip: 'chip-ok',
        st: 'A tiempo',
        risk: false,
      },
    ]
    const cN = (id) => (C.find((c) => c.id === id) || { n: 'Precios comunes' }).n
    const H = (a) => a.map((x) => ({ t: x[0], at: x[1] }))
    const IT = [
      {
        id: 'k1',
        nodes: ['m-eq', 'm-exc', 'm-hab'],
        cli: 'pl',
        top: 'ACC-1031 · CLP',
        bottom: 'Sura',
        causa: 'Movimiento X29 sin homologar',
        regla: 'MOV-003',
        imp: '+5.000 CLP',
        vence: '10:00',
        vCls: 'neg',
        who: 'Analista 03',
        expl: 'Sura informó un abono de 5.000 CLP con el código X29, sin equivalencia. La caja de ACC-1031 no cuadra y el portafolio queda retenido para el D+0.',
        ba: [
          { k: 'Caja esperada', v: '1.090.000' },
          { k: 'Caja informada', v: '1.095.000' },
          { k: 'Diferencia', v: '+5.000' },
        ],
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 118 · recibida 07:42',
        hist: H([
          ['Cartola abrió el caso', '07:44'],
          ['Asignado a Analista 03', '07:45'],
          ['varenne sugirió Aporte · certeza 91 %', '07:45'],
        ]),
      },
      {
        id: 'k2',
        nodes: ['m-eq', 'm-exc', 'p-src'],
        cli: 'pl',
        top: 'CFIRENTAPRIV-B',
        bottom: 'Sura',
        causa: 'Instrumento no existe en el maestro',
        regla: 'MOV-001',
        imp: '1.250 cuotas',
        vence: '10:00',
        vCls: 'neg',
        who: 'Analista 03',
        expl: 'Compra de 1.250 cuotas de un instrumento que no está en el maestro común. Requiere alta mínima y alerta al cliente.',
        ba: [
          { k: 'Cuotas', v: '1.250' },
          { k: 'Precio', v: '10.412' },
          { k: 'Monto', v: '13.015.000' },
        ],
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 141',
        hist: H([['Maestro detectó el instrumento', '07:46']]),
      },
      {
        id: 'k3',
        nodes: ['m-eq', 'm-exc'],
        cli: 'ga',
        top: 'ACC-6050 · X29',
        bottom: 'Sura',
        causa: 'Movimiento X29 sin homologar',
        regla: 'MOV-003',
        imp: '−1.200 CLP',
        vence: 'Escalado',
        vCls: '',
        who: 'Head del BPO',
        expl: 'Escalado por Analista 03 a las 09:05. Espera tu decisión sobre la equivalencia de X29.',
        ba: [
          { k: 'Monto', v: '−1.200' },
          { k: 'Portafolios', v: '2' },
          { k: 'Veces en 30 días', v: '3' },
        ],
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 204',
        hist: H([
          ['Cartola abrió el caso', '07:44'],
          ['Escalado a Head del BPO', '09:05'],
        ]),
      },
      {
        id: 'k4',
        nodes: ['m-eq', 's-hom'],
        cli: 'ga',
        top: '77001122%:90:EUR',
        bottom: 'Sura',
        causa: 'Root sin portafolio asociado',
        regla: 'MOV-002',
        imp: '3.400 EUR',
        vence: '12:00',
        vCls: '',
        who: 'Analista 03',
        expl: 'Sura informa un abono en un root externo desconocido. Corresponde alta mínima y alerta al cliente.',
        ba: [
          { k: 'Moneda', v: 'EUR' },
          { k: 'Abono', v: '3.400,00' },
          { k: 'Portafolios', v: '0' },
        ],
        ev: 'Cartola Sura · saldos 22-09-2026',
        evm: 'recibida 09:12',
        hist: H([['Maestro detectó el root', '09:14']]),
      },
      {
        id: 'k5',
        nodes: ['m-qc', 'm-exc', 's-esp'],
        cli: 'ga',
        top: 'ACC-6050 · CLP',
        bottom: 'Sura',
        causa: 'Caja no cuadra',
        regla: 'QC-03',
        imp: '+450 CLP',
        vence: '10:30',
        vCls: '',
        who: 'Analista 03',
        expl: 'Saldo anterior más movimientos da 640.000 CLP; Sura informa 640.450 CLP.',
        ba: [
          { k: 'Esperado', v: '640.000' },
          { k: 'Informado', v: '640.450' },
          { k: 'Diferencia', v: '+450' },
        ],
        ev: 'Cartola Sura · 22-09-2026',
        evm: 'líneas 201 a 204',
        hist: H([['Cuadre abrió el caso', '07:50']]),
      },
      {
        id: 'k6',
        nodes: ['m-qc', 'm-exc'],
        cli: 'as',
        top: 'ACC-1863 · CLP',
        bottom: 'DVA',
        causa: 'Caja no cuadra',
        regla: 'QC-03',
        imp: '−2.000 CLP',
        vence: '11:30',
        vCls: '',
        who: 'Analista 03',
        expl: 'Esperado 3.402.118 CLP; DVA informa 3.400.118 CLP.',
        ba: [
          { k: 'Esperado', v: '3.402.118' },
          { k: 'Informado', v: '3.400.118' },
          { k: 'Diferencia', v: '−2.000' },
        ],
        ev: 'Cartola DVA · movimientos 22-09-2026',
        evm: 'recibida 07:55',
        hist: H([['Cuadre abrió el caso', '07:58']]),
      },
      {
        id: 'k7',
        nodes: ['m-qc', 'm-exc'],
        cli: 'cr',
        top: 'ACC-7615 · EUR',
        bottom: 'Ameris',
        causa: 'Caja no cuadra',
        regla: 'QC-03',
        imp: '−219,45 EUR',
        vence: '12:00',
        vCls: '',
        who: 'Analista 03',
        expl: 'Esperado 12.400,00 EUR; Ameris informa 12.180,55 EUR.',
        ba: [
          { k: 'Esperado', v: '12.400,00' },
          { k: 'Informado', v: '12.180,55' },
          { k: 'Diferencia', v: '−219,45' },
        ],
        ev: 'Cartola Ameris · 22-09-2026',
        evm: 'recibida 07:38',
        hist: H([['Cuadre abrió el caso', '08:02']]),
      },
      {
        id: 'k8',
        nodes: ['m-qc', 'm-exc'],
        cli: 'ac',
        top: 'ID 88120-44',
        bottom: 'BTG Pactual',
        causa: 'Movimiento duplicado',
        regla: 'QC-07',
        imp: '48.210,10 USD',
        vence: 'Escalado',
        vCls: '',
        who: 'Head del BPO',
        expl: 'BTG Pactual informó dos veces el mismo movimiento, con el mismo ID y monto.',
        ba: [
          { k: 'Monto', v: '48.210,10' },
          { k: 'Repeticiones', v: '2' },
          { k: 'Portafolios', v: '1' },
        ],
        ev: 'Cartola BTG Pactual · 22-09-2026',
        evm: 'líneas 33 y 87',
        hist: H([
          ['Cuadre detectó el duplicado', '07:52'],
          ['Escalado a Head del BPO', '08:30'],
        ]),
      },
      {
        id: 'k9',
        nodes: ['s-arch', 's-d0', 'm-exc'],
        cli: 'as',
        top: 'Saldos DVA · 22-09',
        bottom: 'DVA',
        causa: 'Archivo no recibido',
        regla: 'ARC-006',
        imp: '12 portafolios',
        vence: 'Atrasado',
        vCls: 'neg',
        who: 'Analista 03',
        expl: 'El archivo de saldos de DVA se esperaba a las 08:30. Sin él no se puede contrastar el saldo esperado de 12 portafolios.',
        ba: [
          { k: 'Esperado', v: '08:30' },
          { k: 'Atraso', v: '70 min' },
          { k: 'Portafolios', v: '12' },
        ],
        ev: 'Inventario de archivos DVA',
        evm: '2 de 3 recibidos',
        hist: H([['Cartola marcó el archivo como atrasado', '08:31']]),
      },
      {
        id: 'k10',
        nodes: ['s-arch'],
        cli: 'ga',
        top: 'Saldos Sura · 22-09',
        bottom: 'Sura',
        causa: 'Archivo recibido tarde',
        regla: 'ARC-006',
        imp: '8 portafolios',
        vence: 'Recibido 09:12',
        vCls: '',
        who: 'Analista 03',
        expl: 'El archivo llegó a las 09:12; se esperaba a las 07:45. Ya está en validación.',
        ba: [
          { k: 'Esperado', v: '07:45' },
          { k: 'Recibido', v: '09:12' },
          { k: 'Atraso', v: '87 min' },
        ],
        ev: 'Saldos Sura 22-09-2026.xlsx',
        evm: 'recibido 09:12',
        hist: H([
          ['Marcado como atrasado', '07:46'],
          ['Archivo recibido', '09:12'],
        ]),
      },
      {
        id: 'k11',
        nodes: ['p-val', 'p-lib'],
        cli: 'px',
        top: 'COPEC',
        bottom: 'Fuente de precios',
        causa: 'Precio sobre el umbral',
        regla: 'QC-04',
        imp: '+12,40 %',
        vence: '11:00',
        vCls: '',
        who: 'Analista 02',
        expl: 'La fuente informa 7.744,3600 frente a 6.890,0000 del día anterior. Afecta 38 portafolios.',
        ba: [
          { k: 'Anterior', v: '6.890,0000' },
          { k: 'Fuente', v: '7.744,3600' },
          { k: 'Variación', v: '+12,40 %' },
        ],
        ev: 'Fuente de precios · 22-09-2026',
        evm: 'recibida 07:30',
        hist: H([['Cuota marcó el precio', '08:05']]),
      },
      {
        id: 'k12',
        nodes: ['p-val', 'p-lib'],
        cli: 'px',
        top: 'CFIAMDVASC',
        bottom: 'Fuente de precios',
        causa: 'Precio sobre el umbral',
        regla: 'QC-04',
        imp: '−5,21 %',
        vence: '12:00',
        vCls: '',
        who: 'Analista 02',
        expl: 'Fuente 1.012,5531 frente a 1.068,2100 del día anterior.',
        ba: [
          { k: 'Anterior', v: '1.068,2100' },
          { k: 'Fuente', v: '1.012,5531' },
          { k: 'Variación', v: '−5,21 %' },
        ],
        ev: 'Fuente de precios · 22-09-2026',
        evm: 'recibida 07:30',
        hist: H([['Cuota marcó el precio', '08:05']]),
      },
      {
        id: 'k13',
        nodes: ['p-val'],
        cli: 'px',
        top: 'CFIPEIIA-E',
        bottom: 'Fuente y custodio',
        causa: 'Redondeo distinto',
        regla: 'PRE-006',
        imp: '14 portafolios',
        vence: 'Escalado',
        vCls: '',
        who: 'Head del BPO',
        expl: 'La fuente informa 96,1820 y el custodio 96,18.',
        ba: [
          { k: 'Fuente', v: '96,1820' },
          { k: 'Custodio', v: '96,18' },
          { k: 'Portafolios', v: '14' },
        ],
        ev: 'Fuente de precios · 22-09-2026',
        evm: 'recibida 07:30',
        hist: H([['Escalado a Head del BPO', '08:50']]),
      },
    ]
    const D = (a) =>
      a.map((x, i) => ({ id: C[i].id, n: C[i].n, an: C[i].an, v: x[0], c: x[1], st: x[2] }))
    const PX = (v, c, s) => [{ id: 'px', n: 'Precios comunes', an: 'Analista 02', v, c, st: s }]
    const F = {
      m: [
        {
          id: 'm-arch',
          k: 'Llegada de archivos',
          v: '16',
          b: '16',
          cls: 'ok',
          st: 'Completo',
          sub: 'último a las 07:58',
          w: '100%',
          rule: 'ARC-001 a ARC-005 · archivos esperados para movimientos del 22-09-2026',
          cli: D([
            ['4 de 4', 'ok', 'Completo'],
            ['3 de 3', 'ok', 'Completo'],
            ['3 de 3', 'ok', 'Completo'],
            ['2 de 2', 'ok', 'Completo'],
            ['2 de 2', 'ok', 'Completo'],
            ['2 de 2', 'ok', 'Completo'],
          ]),
        },
        {
          id: 'm-qc',
          k: 'Coherencia de datos',
          v: '5',
          b: '7',
          cls: 'warn',
          st: '2 reglas con alerta',
          sub: 'QC-03 · 3 cuentas · QC-07 · 1 duplicado',
          w: '71%',
          rule: 'Reglas QC-01, 02, 03, 04, 06, 07 y 08 · tolerancias del catálogo SDD v0.3',
          cli: D([
            ['7 de 7', 'ok', 'Superadas'],
            ['6 de 7', 'warn', 'QC-03'],
            ['6 de 7', 'warn', 'QC-03'],
            ['6 de 7', 'warn', 'QC-03'],
            ['6 de 7', 'warn', 'QC-07'],
            ['7 de 7', 'ok', 'Superadas'],
          ]),
        },
        {
          id: 'm-eq',
          k: 'Validación de equivalencias',
          v: '3.913',
          b: '3.920',
          cls: 'err',
          st: '7 sin equivalencia',
          sub: 'A · 1 activo · B · 1 root · C · 5 tipos',
          w: '99%',
          rule: 'MOV-001, MOV-002 y MOV-003 · la IA propone y una persona decide (MOV-005)',
          cli: D([
            ['2 sin equivalencia', 'err', 'Bloquea D+0'],
            ['0', 'ok', 'Al día'],
            ['5 sin equivalencia', 'warn', '1 escalado'],
            ['0', 'ok', 'Al día'],
            ['0', 'ok', 'Al día'],
            ['0', 'ok', 'Al día'],
          ]),
        },
        {
          id: 'm-exc',
          k: 'Excepciones y alertas',
          v: '12',
          b: '12',
          cls: 'warn',
          st: '12 abiertas',
          sub: '4 vencen antes de las 10:30',
          w: '100%',
          rule: 'Bandeja con origen, impacto, cliente, custodio, responsable y estado (A.2 · 4)',
          cli: D([
            ['3 abiertas', 'err', '2 bloquean'],
            ['2 abiertas', 'err', '1 atrasada'],
            ['4 abiertas', 'warn', '1 escalada'],
            ['1 abierta', 'warn', 'Por resolver'],
            ['1 abierta', 'warn', 'Escalada'],
            ['0', 'ok', 'Al día'],
          ]),
        },
        {
          id: 'm-hab',
          k: 'Movimientos habilitados',
          v: '3.901',
          b: '3.920',
          cls: 'run',
          st: 'En curso · 99,5 %',
          sub: '19 retenidos por bloqueo',
          w: '99%',
          rule: 'LIB-001 a LIB-003 · alimenta caja, posiciones y valorización',
          cli: D([
            ['810 de 814', 'warn', '4 retenidos'],
            ['702 de 702', 'ok', 'Habilitado'],
            ['596 de 605', 'warn', '9 retenidos'],
            ['540 de 543', 'warn', '3 retenidos'],
            ['812 de 815', 'warn', '3 retenidos'],
            ['441 de 441', 'ok', 'Habilitado'],
          ]),
        },
      ],
      s: [
        {
          id: 's-arch',
          k: 'Archivo recibido',
          v: '14',
          b: '16',
          cls: 'err',
          st: '1 sin recibir · 1 tarde',
          sub: 'DVA esperado 08:30 · Sura 09:12',
          w: '88%',
          rule: 'SAL-001 · aplica ARC-001 a ARC-005 a los archivos de saldos',
          cli: D([
            ['3 de 3', 'ok', 'Completo'],
            ['2 de 3', 'err', 'DVA sin recibir'],
            ['3 de 3', 'warn', 'Sura tarde'],
            ['2 de 2', 'ok', 'Completo'],
            ['3 de 3', 'ok', 'Completo'],
            ['3 de 3', 'ok', 'Completo'],
          ]),
        },
        {
          id: 's-val',
          k: 'Validado y cargado',
          v: '2.310',
          b: '2.360',
          cls: 'warn',
          st: '50 pendientes',
          sub: 'esperan el archivo de DVA',
          w: '98%',
          rule: 'SAL-002 · estado por registro (propuesta)',
          cli: D([
            ['412 de 412', 'ok', 'Cargado'],
            ['0 de 50', 'err', 'Sin archivo'],
            ['388 de 388', 'ok', 'Cargado'],
            ['301 de 301', 'ok', 'Cargado'],
            ['640 de 640', 'ok', 'Cargado'],
            ['569 de 569', 'ok', 'Cargado'],
          ]),
        },
        {
          id: 's-hom',
          k: 'Portafolios homologados',
          v: '51',
          b: '52',
          cls: 'warn',
          st: '1 root sin portafolio',
          sub: '77001122%:90:EUR · Sura',
          w: '98%',
          rule: 'SAL-003 · tratamiento compartido con equivalencias (MOV-002)',
          cli: D([
            ['9 de 9', 'ok', 'Al día'],
            ['12 de 12', 'ok', 'Al día'],
            ['7 de 8', 'warn', '1 root nuevo'],
            ['7 de 7', 'ok', 'Al día'],
            ['10 de 10', 'ok', 'Al día'],
            ['6 de 6', 'ok', 'Al día'],
          ]),
        },
        {
          id: 's-esp',
          k: 'Saldo esperado',
          v: '2.296',
          b: '2.310',
          cls: 'warn',
          st: '14 diferencias',
          sub: 'fórmula SAL-004 pendiente',
          w: '99%',
          rule: 'SAL-004 · contraste entre saldo informado y esperado · fórmula y fuentes PENDIENTES',
          cli: D([
            ['410 de 412', 'warn', '2 diferencias'],
            ['—', '', 'Sin archivo'],
            ['379 de 388', 'warn', '9 diferencias'],
            ['299 de 301', 'warn', '2 diferencias'],
            ['639 de 640', 'warn', '1 diferencia'],
            ['569 de 569', 'ok', 'Cuadra'],
          ]),
        },
        {
          id: 's-lib',
          k: 'Liberado',
          v: '2.180',
          b: '2.360',
          cls: 'run',
          st: 'En curso · 92 %',
          sub: '180 retenidos',
          w: '92%',
          rule: 'SAL-006 y LIB-005 · criterios definitivos PENDIENTES',
          cli: D([
            ['380 de 412', 'warn', '32 retenidos'],
            ['0 de 50', 'err', 'Retenido'],
            ['340 de 388', 'warn', '48 retenidos'],
            ['290 de 301', 'warn', '11 retenidos'],
            ['620 de 640', 'warn', '20 retenidos'],
            ['550 de 569', 'warn', '19 retenidos'],
          ]),
        },
        {
          id: 's-d0',
          k: 'Mismo día (D+0)',
          v: '31',
          b: '52',
          cls: 'err',
          st: '2 clientes en riesgo',
          sub: 'meta 12:00 · corte SAL-007 pendiente',
          w: '60%',
          rule: 'SAL-007 · cumplimiento por portafolio y horario · hora de corte PENDIENTE',
          cli: D([
            ['5 de 9', 'err', 'En riesgo'],
            ['0 de 12', 'err', 'En riesgo'],
            ['6 de 8', 'warn', 'Atento'],
            ['6 de 7', 'ok', 'A tiempo'],
            ['9 de 10', 'ok', 'A tiempo'],
            ['5 de 6', 'ok', 'A tiempo'],
          ]),
        },
      ],
      p: [
        {
          id: 'p-rec',
          k: 'Fuente recibida',
          v: '2',
          b: '2',
          cls: 'ok',
          st: 'Completo',
          sub: 'recibidas a las 07:30',
          w: '100%',
          rule: 'PRE-001 · fuentes esperadas',
          cli: PX('2 de 2', 'ok', 'Completo'),
        },
        {
          id: 'p-val',
          k: 'Validado',
          v: '1.201',
          b: '1.204',
          cls: 'warn',
          st: '3 con alerta',
          sub: 'QC-04 · 2 · PRE-006 · 1',
          w: '99%',
          rule: 'QC-04 · ±10 % configurable por clase · PRE-006 incoherente',
          cli: PX('1.201 de 1.204', 'warn', '3 con alerta'),
        },
        {
          id: 'p-car',
          k: 'Cargado',
          v: '1.204',
          b: '1.204',
          cls: 'ok',
          st: 'Completo',
          sub: 'validado y cargado se muestran por separado',
          w: '100%',
          rule: 'PRE-008 · validado y cargado son estados distintos',
          cli: PX('1.204 de 1.204', 'ok', 'Completo'),
        },
        {
          id: 'p-src',
          k: 'Con fuente de precio',
          v: '1.204',
          b: '1.205',
          cls: 'warn',
          st: '1 activo sin fuente',
          sub: 'CFIRENTAPRIV-B · activo nuevo',
          w: '99%',
          rule: 'PRE-002 · activo que requiere precio sin fuente asignada',
          cli: PX('1.204 de 1.205', 'warn', '1 sin fuente'),
        },
        {
          id: 'p-lib',
          k: 'Liberado',
          v: '1.199',
          b: '1.204',
          cls: 'run',
          st: 'En curso · 99,6 %',
          sub: '5 retenidos',
          w: '99%',
          rule: 'PRE-009 y LIB-006 · requisitos de liberación PENDIENTES',
          cli: PX('1.199 de 1.204', 'warn', '5 retenidos'),
        },
        {
          id: 'p-val2',
          k: 'Precios para valorizar',
          v: '1.199',
          b: '1.205',
          cls: 'warn',
          st: '4 incoherentes · 1 sin precio',
          sub: 'OK · desfasado 0 · null · incoherente',
          w: '99%',
          rule: 'PRE-003 a PRE-006 · OK, desfasado, null e incoherente',
          cli: PX('1.199 OK', 'warn', '4 incoherentes · 1 null'),
        },
      ],
    }
    F.c = []
    const flow = F[st.type]
    const allNodes = F.m.concat(F.s, F.p)
    const nd0 = allNodes.find((n) => n.id === st.node) || flow[0] || F.m[0]
    const openItem = (x) => () =>
      this.setState({ open: true, kind: 'item', item: x.id, from: st.open ? st.kind : 'node' })
    const nodes = flow.map((s, i) => ({
      ...s,
      link: i < flow.length - 1,
      sel: st.open && st.kind === 'node' && st.node === s.id,
      pick: () => this.setState({ open: true, kind: 'node', node: s.id, ntab: 'cli' }),
    }))
    const ndItems = IT.filter((x) => x.nodes.indexOf(nd0.id) >= 0).map((x) => ({
      ...x,
      cliN: cN(x.cli),
      pick: openItem(x),
    }))
    const nd = {
      ...nd0,
      items: ndItems,
      hasItems: ndItems.length > 0,
      noItems: ndItems.length === 0,
      cli: nd0.cli.map((c) => ({
        ...c,
        k: IT.filter((x) => x.cli === c.id && x.nodes.indexOf(nd0.id) >= 0).length,
        pick: () =>
          c.id === 'px'
            ? this.setState({ ntab: 'reg' })
            : this.setState({ kind: 'cli', cli: c.id }),
      })),
    }
    const ntabs = [
      {
        lbl: 'Por cliente',
        n: nd.cli.length,
        on: st.ntab === 'cli',
        pick: () => this.setState({ ntab: 'cli' }),
      },
      {
        lbl: 'Registros',
        n: ndItems.length,
        on: st.ntab === 'reg',
        pick: () => this.setState({ ntab: 'reg' }),
      },
    ]
    const cli = C.find((c) => c.id === st.cli) || C[0]
    const ix = C.indexOf(cli)
    const cell = (n) => {
      const r = n.cli[ix] || n.cli[0]
      return { v: r.v, c: r.c }
    }
    const clItems = IT.filter((x) => x.cli === cli.id).map((x) => ({ ...x, pick: openItem(x) }))
    const cl = {
      nItems: clItems.length,
      items: clItems,
      flow: [
        {
          t: 'Movimientos',
          x: [cell(F.m[0]), cell(F.m[1]), cell(F.m[2]), { v: 'No aplica', c: '' }, cell(F.m[4])],
        },
        {
          t: 'Saldos y posiciones',
          x: [cell(F.s[0]), cell(F.s[1]), cell(F.s[2]), cell(F.s[3]), cell(F.s[4])],
        },
        {
          t: 'Precios (comunes)',
          x: [
            { v: '2 de 2', c: 'ok' },
            { v: '3 con alerta', c: 'warn' },
            { v: 'No aplica', c: '' },
            { v: 'No aplica', c: '' },
            { v: '1.199 de 1.204', c: 'warn' },
          ],
        },
      ],
    }
    const it = IT.find((x) => x.id === st.item) || IT[0]
    const E = [
      {
        id: 'h1',
        top: 'ACC-6050 · código X29',
        bottom: 'Gestión Austral · Sura · de Analista 03',
        ask: 'homologar X29 como Aporte y reutilizar la equivalencia',
        chip: 'chip-err',
        prio: 'Bloquea D+0',
        ago: 'hace 35 min',
        from: 'Analista 03 a las 09:05',
        title: 'Analista 03 pide decidir la equivalencia del código X29 de Sura.',
        que: 'Sura informó un cargo de 1.200 CLP con código X29 en ACC-6050. X29 no tiene equivalencia y retiene 2 portafolios de Gestión Austral. Es la tercera vez este mes.',
        ba: [
          { k: 'Monto', v: '−1.200 CLP' },
          { k: 'Portafolios', v: '2' },
          { k: 'Veces en 30 días', v: '3' },
        ],
        checks: [
          'QC-03 · la diferencia de caja es el monto del X29.',
          'MOV-007 · no hay equivalencia previa aprobada.',
          'Historial: 2 homologaciones como Aporte y 1 como Ajuste de caja.',
        ],
        hip: 'Aporte del cliente; certeza estimada 91 % (dato de ejemplo).',
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 204 · recibida 07:42',
        primary: 'Aprobar como aporte y reutilizar',
      },
      {
        id: 'h2',
        top: 'CFIPEIIA-E · precio',
        bottom: 'Precios comunes · de Analista 02',
        ask: 'aceptar el precio de la fuente para valorizar',
        chip: 'chip-warn',
        prio: 'Hoy',
        ago: 'hace 50 min',
        from: 'Analista 02 a las 08:50',
        title: 'Analista 02 pide decidir el precio de CFIPEIIA-E.',
        que: 'La fuente informa 96,1820 y el custodio 96,18. La diferencia es de redondeo y afecta 14 portafolios.',
        ba: [
          { k: 'Fuente', v: '96,1820' },
          { k: 'Custodio', v: '96,18' },
          { k: 'Portafolios', v: '14' },
        ],
        checks: [
          'PRE-006 · el precio incumple el control por decimales.',
          'QC-01 · el valor de mercado difiere menos de 1 unidad.',
        ],
        hip: 'Usar el precio de la fuente; la diferencia es de presentación.',
        ev: 'Fuente de precios · 22-09-2026',
        evm: 'recibida 07:30',
        primary: 'Aprobar precio de la fuente',
      },
      {
        id: 'h3',
        top: 'ID 88120-44 · BTG Pactual',
        bottom: 'AGF Cordillera · de Analista 01',
        ask: 'ignorar el movimiento duplicado',
        chip: 'chip-warn',
        prio: 'Hoy',
        ago: 'hace 1 h 10 min',
        from: 'Analista 01 a las 08:30',
        title: 'Analista 01 pide ignorar un movimiento duplicado de BTG Pactual.',
        que: 'BTG Pactual informó dos veces el movimiento 88120-44 con el mismo ID y monto.',
        ba: [
          { k: 'Monto', v: '48.210,10 USD' },
          { k: 'Repeticiones', v: '2' },
          { k: 'Portafolios', v: '1' },
        ],
        checks: [
          'QC-07 · mismo ID del custodio y mismo monto.',
          'ARC-008 · el archivo no es un reproceso declarado.',
        ],
        hip: 'Duplicado del custodio; se ignora la segunda línea.',
        ev: 'Cartola BTG Pactual · 22-09-2026',
        evm: 'líneas 33 y 87',
        primary: 'Ignorar duplicado',
      },
    ]
    const es = E.find((e) => e.id === st.esc) || E[0]
    const escs = E.map((e) => ({
      ...e,
      selCls: st.open && st.kind === 'esc' && st.esc === e.id ? 'sel' : '',
      pick: () => this.setState({ open: true, kind: 'esc', esc: e.id }),
    }))
    const K = [
      {
        id: 'files',
        k: 'Archivos recibidos',
        v: '44',
        u: 'de 46',
        s: 'DVA saldos sin recibir · Sura saldos tarde',
        go: { view: 'flow', type: 's', node: 's-arch' },
      },
      {
        id: 'recs',
        k: 'Registros cargados',
        v: '7.428',
        u: '',
        s: 'movimientos, saldos y precios',
        go: null,
      },
      {
        id: 'alerts',
        k: 'Alertas',
        v: '11',
        u: '',
        s: '4 vencen antes de las 10:30',
        go: { view: 'flow', type: 'm', node: 'm-exc' },
      },
      {
        id: 'blk',
        k: 'Bloqueados',
        v: '7',
        u: '',
        s: 'sin equivalencia · retienen 19 movimientos',
        go: { view: 'flow', type: 'm', node: 'm-eq' },
      },
      {
        id: 'd0',
        k: 'D+0 liberado',
        v: '31',
        u: 'de 52',
        s: '2 clientes en riesgo · meta 12:00',
        go: { view: 'cli' },
      },
    ]
    const kpis = K.map((k) => ({
      ...k,
      on: st.kpi === k.id,
      pick: () => {
        if (!k.go) return
        const g = k.go
        this.setState(
          g.node
            ? {
                kpi: k.id,
                view: g.view,
                type: g.type,
                open: true,
                kind: 'node',
                node: g.node,
                ntab: 'reg',
              }
            : { kpi: k.id, view: g.view },
        )
      },
    }))
    const V = [
      ['flow', 'Flujo'],
      ['cli', 'Por cliente'],
      ['cart', 'Por cartola'],
      ['cust', 'Por custodio'],
    ]
    const CT = [
      {
        id: 'ct1',
        p: 1,
        acc: 'ACC-1031',
        cust: 'Sura',
        cli: 'Patrimonial Lima',
        port: 'Cartera conservadora',
        pipe: ['ok', 'warn', 'err', 'warn', 'run', ''],
        j: '1 propuesta · 2 en curso',
        q: '+5.000 CLP',
        v: '10:00',
        vCls: 'neg',
        who: 'Analista 03',
      },
      {
        id: 'ct2',
        p: 2,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: 'saldos sin recibir · 1 propuesta',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Analista 03',
      },
      {
        id: 'ct3',
        p: 3,
        acc: 'ACC-6050',
        cust: 'Sura',
        cli: 'Gestión Austral',
        port: 'Cartera renta fija',
        pipe: ['ok', 'warn', 'warn', 'warn', 'ok', ''],
        j: 'X29 escalado a ti · 1 propuesta',
        q: '−750 CLP',
        v: '10:30',
        vCls: '',
        who: 'Analista 03',
      },
      {
        id: 'ct4',
        p: 4,
        acc: 'ACC-7615',
        cust: 'Ameris',
        cli: 'Capital Regata MFO',
        port: 'Cartera global',
        pipe: ['ok', 'warn', 'ok', 'err', 'warn', ''],
        j: 'sin causa · precio desfasado',
        q: '−219,45 EUR',
        v: '12:00',
        vCls: '',
        who: 'Analista 03',
      },
      {
        id: 'ct5',
        p: 5,
        acc: '77001122%:90:EUR',
        cust: 'Sura',
        cli: 'Gestión Austral',
        port: 'sin portafolio',
        pipe: ['ok', 'ok', 'err', 'warn', 'ok', ''],
        j: 'portafolio nuevo',
        q: '+3.400,00 EUR',
        v: '12:00',
        vCls: '',
        who: 'Analista 03',
      },
      {
        id: 'ct6',
        p: 6,
        acc: 'ACC-2210',
        cust: 'Sura',
        cli: 'Patrimonial Lima',
        port: 'Cartera crecimiento',
        pipe: ['ok', 'ok', 'ok', 'warn', 'ok', ''],
        j: 'esperando al cliente',
        q: '+250.000 CLP',
        v: 'sin plazo',
        vCls: '',
        who: 'Cliente',
      },
      {
        id: 'ct7',
        p: 7,
        acc: 'ACC-8012',
        cust: 'BTG Pactual',
        cli: 'AGF Cordillera',
        port: 'Fondo mixto',
        pipe: ['ok', 'warn', 'ok', 'warn', 'ok', ''],
        j: 'duplicado escalado a ti',
        q: '+48.210,10 USD',
        v: '12:00',
        vCls: '',
        who: 'Analista 01',
      },
      {
        id: 'ct8',
        p: '—',
        acc: 'ACC-1044',
        cust: 'Ameris',
        cli: 'Capital Regata MFO',
        port: 'Cartera dólar',
        pipe: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
        j: 'liberada 08:47',
        q: '0,00 USD',
        v: '08:47',
        vCls: '',
        who: 'Analista 03',
      },
    ]
    const openCart = (id) => () => this.setState({ open: true, kind: 'cart', cart: id })
    const cartRows = CT.map((r) => ({
      ...r,
      pCls: r.p === 1 ? 'p1' : '',
      selCls: st.open && st.kind === 'cart' && st.cart === r.id ? 'sel' : '',
      pick: openCart(r.id),
    }))
    const itemCart = {
      k1: 'ct1',
      k2: 'ct1',
      k3: 'ct3',
      k4: 'ct5',
      k5: 'ct3',
      k6: 'ct2',
      k7: 'ct4',
      k8: 'ct7',
      k9: 'ct2',
      k10: 'ct3',
      k11: 'ct1',
      k12: 'ct1',
      k13: 'ct1',
    }
    const escCart = { h1: 'ct3', h2: 'ct1', h3: 'ct7' }
    const jt = [
      ['Sin equivalencia', 7, 2, 1, 0],
      ['Falta movimiento', 4, 3, 0, 1],
      ['Activo o portafolio nuevo', 3, 0, 1, 2],
      ['Precio incoherente', 4, 0, 2, 2],
      ['Precio desfasado', 2, 0, 0, 2],
      ['Saldo sin justificar', 3, 0, 0, 3],
      ['Archivo no recibido', 2, 0, 1, 1],
      ['Duplicado', 1, 0, 1, 0],
      ['Falta dato del cliente', 2, 0, 2, 0],
    ].map((x) => ({ t: x[0], n: x[1], p: x[2], c: x[3], x: x[4], xCls: x[4] ? 'neg' : '' }))
    const hAfter = [
      {
        n: 2,
        t: 'Autoriza el contacto con DVA por los saldos.',
        s: 'Advisors del Sur · 12 cartolas esperan',
        go: openCart('ct2'),
      },
      {
        n: 3,
        t: 'Reasigna Capital Regata MFO a Analista 04.',
        s: 'Analista 03 tiene 12 de 23 casos',
        go: () => this.setState({ open: false }),
      },
      {
        n: 4,
        t: 'Decide el duplicado de BTG Pactual.',
        s: 'AGF Cordillera · escalado hace 1 h 10 min',
        go: () => this.setState({ open: true, kind: 'esc', esc: 'h3' }),
      },
    ]
    const views = V.map((v) => ({
      lbl: v[1],
      on: st.view === v[0],
      pick: () => this.setState({ view: v[0] }),
    }))
    const TY = [
      ['m', 'Movimientos'],
      ['s', 'Saldos y posiciones'],
      ['p', 'Precios'],
      ['c', 'Conciliación'],
    ]
    const types = TY.map((t) => ({
      lbl: t[1],
      on: st.type === t[0],
      pick: () => this.setState({ type: t[0] }),
    }))
    const clis = (st.kpi === 'd0' ? C.filter((c) => c.risk) : C).map((c) => ({
      ...c,
      selCls: st.open && st.kind === 'cli' && st.cli === c.id ? 'sel' : '',
      pick: () => this.setState({ open: true, kind: 'cli', cli: c.id }),
    }))
    const X = (a) => a.map((y) => ({ t: y[0], chip: y[1] }))
    const cust = [
      {
        c: 'Sura',
        t: 'Movimientos',
        x: X([
          ['07:42', 'chip-ok'],
          ['2 alertas', 'chip-warn'],
          ['5 bloqueados', 'chip-err'],
          ['No aplica', ''],
          ['En curso', 'chip-info'],
        ]),
      },
      {
        c: 'Sura',
        t: 'Saldos y posiciones',
        x: X([
          ['09:12 · tarde', 'chip-warn'],
          ['Superada', 'chip-ok'],
          ['Cargado', 'chip-ok'],
          ['11 diferencias', 'chip-warn'],
          ['En curso', 'chip-info'],
        ]),
      },
      {
        c: 'Ameris',
        t: 'Movimientos',
        x: X([
          ['07:38', 'chip-ok'],
          ['1 alerta', 'chip-warn'],
          ['Cargado', 'chip-ok'],
          ['No aplica', ''],
          ['Liberado', 'chip-ok'],
        ]),
      },
      {
        c: 'Ameris',
        t: 'Saldos y posiciones',
        x: X([
          ['07:41', 'chip-ok'],
          ['Superada', 'chip-ok'],
          ['Cargado', 'chip-ok'],
          ['2 diferencias', 'chip-warn'],
          ['En curso', 'chip-info'],
        ]),
      },
      {
        c: 'BTG Pactual',
        t: 'Movimientos',
        x: X([
          ['07:35', 'chip-ok'],
          ['1 duplicado', 'chip-warn'],
          ['Cargado', 'chip-ok'],
          ['No aplica', ''],
          ['Liberado', 'chip-ok'],
        ]),
      },
      {
        c: 'BTG Pactual',
        t: 'Saldos y posiciones',
        x: X([
          ['07:40', 'chip-ok'],
          ['Superada', 'chip-ok'],
          ['Cargado', 'chip-ok'],
          ['1 diferencia', 'chip-warn'],
          ['En curso', 'chip-info'],
        ]),
      },
      {
        c: 'DVA',
        t: 'Movimientos',
        x: X([
          ['07:55', 'chip-ok'],
          ['1 alerta', 'chip-warn'],
          ['Cargado', 'chip-ok'],
          ['No aplica', ''],
          ['Liberado', 'chip-ok'],
        ]),
      },
      {
        c: 'DVA',
        t: 'Saldos y posiciones',
        x: X([
          ['Sin recibir', 'chip-err'],
          ['Pendiente', ''],
          ['Pendiente', ''],
          ['Pendiente', ''],
          ['Retenido', 'chip-err'],
        ]),
      },
    ]
    /* ===== filtros de la página: viajan a la línea de tiempo, al motor, a la conciliación y a la exportación ===== */
    const fCli = st.fCli || 'all',
      fCus = st.fCus || 'all',
      fCcy = st.fCcy || 'all',
      fGl = st.fGl || 'all'
    const hasF = fCli !== 'all' || fCus !== 'all' || fCcy !== 'all' || fGl !== 'all'
    const val = (e) => (e && e.target ? e.target.value : e)
    const fNote = hasF
      ? 'Filtros activos: ' +
        [
          fCli !== 'all' ? fCli : '',
          fCus !== 'all' ? fCus : '',
          fCcy !== 'all' ? fCcy : '',
          fGl !== 'all' ? fGl : '',
        ]
          .filter(Boolean)
          .join(' · ') +
        '. Se conservan al abrir y cerrar paneles y viajan a la exportación.'
      : 'Los filtros se conservan al abrir y cerrar los paneles y viajan a la exportación.'
    const sqOf = (c) => ({ ok: 'ok', warn: 'wait', err: 'err', run: 'proc' })[c] || 'none'
    const barOf = (c) => ({ ok: 'o', warn: 'w', err: 'e', run: 'f' })[c] || ''
    const stamp = () => {
      const d = new Date(),
        p = (n) => (n < 10 ? '0' : '') + n
      return (
        p(d.getDate()) +
        '/' +
        p(d.getMonth() + 1) +
        '/' +
        d.getFullYear() +
        ' ' +
        p(d.getHours()) +
        ':' +
        p(d.getMinutes())
      )
    }

    /* ===== MEJ-001 · recepción esperada y ejecución real, controles independientes ===== */
    const mm = (t) => {
      const p = t.split(':')
      return +p[0] * 60 + +p[1]
    }
    const hm = (m) => {
      const h = Math.floor(m / 60),
        n = m % 60
      return (h < 10 ? '0' : '') + h + ':' + (n < 10 ? '0' : '') + n
    }
    const T0 = 360,
      SPAN = 360
    const xp = (m) => Math.max(0, Math.min(100, ((m - T0) / SPAN) * 100)).toFixed(2)
    const wp = (a, b) =>
      Math.max(0, ((Math.min(b, T0 + SPAN) - Math.max(a, T0)) / SPAN) * 100).toFixed(2)
    const CFG = [
      {
        id: 'f-px',
        name: 'Fuente de precios',
        cli: 'Precios comunes',
        clis: [],
        cus: 'Fuente de precios',
        type: 'Precios',
        ft: 'p',
        ini: '07:00',
        lim: '07:30',
        cor: '08:30',
        fmt: 'CSV · SFTP',
        node: 'p-rec',
      },
      {
        id: 'f-btg-m',
        name: 'BTG Pactual · movimientos',
        cli: 'AGF Cordillera',
        clis: ['AGF Cordillera'],
        cus: 'BTG Pactual',
        type: 'Movimientos',
        ft: 'm',
        ini: '07:00',
        lim: '07:45',
        cor: '09:00',
        fmt: 'XLSX · SFTP',
        node: 'm-arch',
      },
      {
        id: 'f-btg-s',
        name: 'BTG Pactual · saldos',
        cli: 'AGF Cordillera',
        clis: ['AGF Cordillera'],
        cus: 'BTG Pactual',
        type: 'Saldos y posiciones',
        ft: 's',
        ini: '07:00',
        lim: '07:45',
        cor: '09:30',
        fmt: 'XLSX · SFTP',
        node: 's-arch',
      },
      {
        id: 'f-am-m',
        name: 'Ameris · movimientos',
        cli: 'Capital Regata MFO · Family Office Andes',
        clis: ['Capital Regata MFO', 'Family Office Andes'],
        cus: 'Ameris',
        type: 'Movimientos',
        ft: 'm',
        ini: '07:00',
        lim: '07:45',
        cor: '09:00',
        fmt: 'CSV · API',
        node: 'm-arch',
      },
      {
        id: 'f-am-s',
        name: 'Ameris · saldos',
        cli: 'Capital Regata MFO · Family Office Andes',
        clis: ['Capital Regata MFO', 'Family Office Andes'],
        cus: 'Ameris',
        type: 'Saldos y posiciones',
        ft: 's',
        ini: '07:00',
        lim: '07:45',
        cor: '09:30',
        fmt: 'CSV · API',
        node: 's-arch',
      },
      {
        id: 'f-sura-m',
        name: 'Sura · movimientos',
        cli: 'Patrimonial Lima · Gestión Austral',
        clis: ['Patrimonial Lima', 'Gestión Austral'],
        cus: 'Sura',
        type: 'Movimientos',
        ft: 'm',
        ini: '07:00',
        lim: '07:45',
        cor: '09:00',
        fmt: 'XLSX · correo',
        node: 'm-eq',
      },
      {
        id: 'f-sura-s',
        name: 'Sura · saldos',
        cli: 'Patrimonial Lima · Gestión Austral',
        clis: ['Patrimonial Lima', 'Gestión Austral'],
        cus: 'Sura',
        type: 'Saldos y posiciones',
        ft: 's',
        ini: '07:15',
        lim: '07:45',
        cor: '09:30',
        fmt: 'XLSX · correo',
        node: 's-arch',
      },
      {
        id: 'f-dva-m',
        name: 'DVA · movimientos',
        cli: 'Advisors del Sur',
        clis: ['Advisors del Sur'],
        cus: 'DVA',
        type: 'Movimientos',
        ft: 'm',
        ini: '07:30',
        lim: '08:00',
        cor: '09:30',
        fmt: 'TXT · SFTP',
        node: 'm-arch',
      },
      {
        id: 'f-dva-s',
        name: 'DVA · saldos',
        cli: 'Advisors del Sur',
        clis: ['Advisors del Sur'],
        cus: 'DVA',
        type: 'Saldos y posiciones',
        ft: 's',
        ini: '08:00',
        lim: '08:30',
        cor: '10:30',
        fmt: 'TXT · SFTP',
        node: 's-arch',
      },
    ]
    const OK = (arr, rows, q, r, v) => ({ arr, rows, p: [q, r, v, 'ok', 'Validaciones superadas'] })
    const DAYS = ['2026-09-17', '2026-09-21', '2026-09-22']
    const DAY = {
      '2026-09-22': {
        lbl: 'mar 22 sep',
        long: 'martes 22 sep 2026',
        now: '09:40',
        f: {
          'f-px': {
            arr: '07:30',
            rows: 1204,
            p: [1, 4, 31, 'warn', 'QC-04 · 2 precios sobre el umbral · PRE-006 · 1 redondeo'],
          },
          'f-btg-m': {
            arr: '07:35',
            rows: 815,
            p: [1, 6, 16, 'warn', 'QC-07 · movimiento 88120-44 informado dos veces'],
          },
          'f-btg-s': OK('07:40', 640, 1, 3, 9),
          'f-am-m': OK('07:38', 543, 1, 4, 9),
          'f-am-s': OK('07:41', 301, 1, 3, 8),
          'f-sura-m': {
            arr: '07:42',
            rows: 1419,
            p: [2, 8, 0, 'run', '7 códigos sin equivalencia · validación abierta desde las 07:52'],
          },
          'f-sura-s': {
            arr: '09:12',
            rows: 388,
            p: [1, 3, 0, 'run', 'En validación desde las 09:16'],
          },
          'f-dva-m': {
            arr: '07:55',
            rows: 702,
            p: [1, 4, 10, 'warn', 'QC-03 · la caja de ACC-1863 no cuadra (−2.000 CLP)'],
          },
          'f-dva-s': { arr: null },
        },
      },
      '2026-09-21': {
        lbl: 'lun 21 sep',
        long: 'lunes 21 sep 2026',
        now: null,
        f: {
          'f-px': OK('07:28', 1203, 1, 4, 22),
          'f-btg-m': OK('07:33', 811, 1, 5, 12),
          'f-btg-s': OK('07:39', 640, 1, 3, 8),
          'f-am-m': {
            arr: '08:05',
            rows: 538,
            p: [1, 4, 9, 'ok', 'Llegó con retraso y se procesó sin errores'],
          },
          'f-am-s': OK('07:44', 301, 1, 3, 8),
          'f-sura-m': OK('07:40', 1388, 2, 8, 14),
          'f-sura-s': {
            arr: '09:48',
            rows: 386,
            p: [
              1,
              3,
              10,
              'ok',
              'Llegó después del corte y se procesó sin errores; el incumplimiento queda registrado',
            ],
          },
          'f-dva-m': {
            arr: '07:52',
            rows: 698,
            ver: 2,
            p: [1, 2, 0, 'err', 'Rechazado: la columna «fecha valor» viene vacía en las 698 filas'],
            retry: {
              at: '08:41',
              p: [1, 4, 9, 'ok', 'Versión 2 corregida por DVA · validaciones superadas'],
            },
          },
          'f-dva-s': OK('08:22', 50, 1, 2, 4),
        },
      },
      '2026-09-17': {
        lbl: 'jue 17 sep',
        long: 'jueves 17 sep 2026',
        now: null,
        f: {
          'f-px': OK('07:26', 1201, 1, 4, 20),
          'f-btg-m': OK('07:31', 790, 1, 5, 11),
          'f-btg-s': OK('07:37', 638, 1, 3, 8),
          'f-am-m': OK('07:36', 529, 1, 4, 8),
          'f-am-s': {
            arr: '07:43',
            rows: 0,
            ver: 2,
            p: [
              1,
              1,
              0,
              'err',
              'Archivo recibido vacío: 0 filas. No es lo mismo que no recibido; se pidió el reenvío a Ameris',
            ],
            retry: {
              at: '08:15',
              p: [1, 3, 8, 'ok', 'Versión 2 con 301 filas · validaciones superadas'],
            },
          },
          'f-sura-m': OK('07:41', 1402, 2, 8, 13),
          'f-sura-s': {
            arr: '08:46',
            rows: 386,
            p: [1, 3, 9, 'ok', 'Llegó 61 min después del límite y se procesó sin errores'],
          },
          'f-dva-m': OK('07:58', 690, 1, 4, 9),
          'f-dva-s': { arr: null },
        },
      },
    }
    const REC = {
      ok: ['Recibido oportunamente', 'c-ok', 'ok'],
      late: ['Recibido con retraso', 'c-wait', 'late'],
      after: ['Recibido después del corte', 'c-err', 'after'],
      pend: ['Pendiente de ventana', 'c-pend', 'pend'],
      win: ['En ventana de recepción', 'c-proc', 'win'],
      delay: ['Atrasado', 'c-wait', 'delay'],
      miss: ['No recibido al corte', 'c-err', 'miss'],
    }
    const PRC = {
      ok: ['Finalizado', 'c-ok', 'ok', '✓'],
      warn: ['Con advertencias', 'c-wait', 'warn', '!'],
      err: ['Con error o rechazado', 'c-err', 'err', '×'],
      run: ['En curso', 'c-proc', 'run', '·'],
      none: ['Sin ejecución', 'c-none', '', ''],
    }
    const dayIso = DAYS.indexOf(st.day) >= 0 ? st.day : '2026-09-22'
    const D0 = DAY[dayIso],
      isToday = !!D0.now,
      nowM = isToday ? mm(D0.now) : null
    const recOf = (f, x) => {
      const ini = mm(f.ini),
        lim = mm(f.lim),
        cor = mm(f.cor)
      if (x.arr) {
        const a = mm(x.arr)
        return a <= lim ? 'ok' : a <= cor ? 'late' : 'after'
      }
      if (nowM == null) return 'miss'
      return nowM < ini ? 'pend' : nowM <= lim ? 'win' : nowM <= cor ? 'delay' : 'miss'
    }
    const recDet = (f, x, rs) => {
      const lim = mm(f.lim),
        cor = mm(f.cor)
      if (x.arr) {
        const a = mm(x.arr)
        return a <= lim
          ? lim - a + ' min antes del límite'
          : a <= cor
            ? a - lim + ' min después del límite'
            : a - cor + ' min después del corte'
      }
      if (rs === 'miss')
        return 'No llegó antes del corte de las ' + f.cor + '; no se generó ninguna cifra'
      if (rs === 'delay') return 'Atrasado ' + (nowM - lim) + ' min · corte a las ' + f.cor
      if (rs === 'win') return 'En ventana hasta las ' + f.lim
      return 'La ventana abre a las ' + f.ini
    }
    const finalSt = (x) => (!x.arr ? 'none' : x.retry ? x.retry.p[3] : x.p[3])
    const events = (f, x, rs) => {
      if (!x.arr) return []
      const out = [],
        dd = dayIso.slice(8, 10) + dayIso.slice(5, 7)
      let n = 0
      const ref = () =>
        'AUD-' + dd + '-' + f.id.slice(2).toUpperCase() + '-' + (++n < 10 ? '0' : '') + n
      const auto = 'Automatización · ingesta'
      const run1 = (t0, p, ver, rows) => {
        const q = p[0],
          r = p[1],
          v = p[2],
          s = p[3],
          note = p[4]
        let t = t0
        out.push({
          t: hm(t),
          stage: 'Inicio de procesamiento',
          st: 'ok',
          dur: q + ' min',
          note: 'Versión ' + ver + ' · en cola ' + q + ' min',
          who: auto,
          ref: ref(),
        })
        t += q
        const readErr = s === 'err' && !v
        out.push({
          t: hm(t),
          stage: 'Lectura y normalización',
          st: readErr ? 'err' : 'ok',
          dur: r + ' min',
          note: readErr ? note : rows + ' filas leídas y normalizadas',
          who: auto,
          ref: ref(),
        })
        t += r
        if (v || s === 'run')
          out.push({
            t: hm(t),
            stage: 'Validaciones',
            st: s,
            dur: v ? v + ' min' : 'en curso',
            note,
            who: 'Motor de reglas',
            ref: ref(),
          })
        t += v
        if (s === 'warn' || s === 'err')
          out.push({
            t: hm(t),
            stage: 'Error o advertencia',
            st: s,
            dur: '',
            note,
            who: s === 'err' ? 'Motor de reglas · avisó a Analista 03' : 'Motor de reglas',
            ref: ref(),
          })
        if (s !== 'run')
          out.push({
            t: hm(t),
            stage: 'Procesamiento finalizado',
            st: s,
            dur: q + r + v + ' min',
            note:
              s === 'ok'
                ? 'Finalizado sin observaciones'
                : s === 'warn'
                  ? 'Finalizado con advertencias'
                  : 'Rechazado: esta versión no alimenta la conciliación',
            who: auto,
            ref: ref(),
          })
      }
      out.push({
        t: x.arr,
        stage: 'Archivo detectado',
        st: 'ok',
        dur: '',
        note: f.fmt + ' · ' + x.rows + ' filas · versión 1',
        who: auto,
        ref: ref(),
      })
      out.push({
        t: x.arr,
        stage: 'Recepción registrada',
        st: rs === 'ok' ? 'ok' : rs === 'late' ? 'warn' : 'err',
        dur: '',
        note: REC[rs][0] + ' · ' + recDet(f, x, rs),
        who: auto,
        ref: ref(),
      })
      run1(mm(x.arr), x.p, 1, x.rows)
      if (x.retry) {
        out.push({
          t: x.retry.at,
          stage: 'Reintento o reproceso',
          st: 'ok',
          dur: '',
          note: 'Llegó la versión 2. La versión 1 queda en el historial; nada se sobrescribe',
          who: 'Analista 03',
          ref: ref(),
        })
        run1(mm(x.retry.at), x.retry.p, 2, x.rows || 301)
      }
      return out.map((e) => ({
        ...e,
        cls:
          e.st === 'ok' ? 'c-ok' : e.st === 'warn' ? 'c-wait' : e.st === 'err' ? 'c-err' : 'c-proc',
        lbl:
          e.st === 'ok'
            ? 'Correcto'
            : e.st === 'warn'
              ? 'Advertencia'
              : e.st === 'err'
                ? 'Error'
                : 'En curso',
      }))
    }
    const passF = (f) =>
      (fCus === 'all' || f.cus === fCus || (f.ft === 'p' && fCus === 'all')) &&
      (fCli === 'all' || f.ft === 'p' || f.clis.indexOf(fCli) >= 0)
    const openFile = (id) => () =>
      this.setState({ open: true, kind: 'file', file: id, day: dayIso })
    const tlAll = CFG.map((f, i) => {
      const x = D0.f[f.id] || { arr: null },
        rs = recOf(f, x),
        R = REC[rs],
        fs = finalSt(x),
        P = PRC[fs]
      const ini = mm(f.ini),
        lim = mm(f.lim),
        cor = mm(f.cor)
      const mkM = x.arr ? mm(x.arr) : rs === 'pend' ? ini : rs === 'miss' ? cor : nowM
      const segs = []
      if (x.arr) {
        const p = x.p
        segs.push({
          cls: '',
          t: 'Cola ' + p[0] + '′',
          w: Math.max(30, p[0] * 8),
          tip: 'Cola ' + p[0] + ' min',
        })
        segs.push({
          cls: p[3] === 'err' && !p[2] ? 'err' : 'ok',
          t: 'Lectura ' + p[1] + '′',
          w: Math.max(44, p[1] * 8),
          tip: 'Lectura y normalización ' + p[1] + ' min',
        })
        if (p[2] || p[3] === 'run')
          segs.push({
            cls: p[3],
            t: p[2] ? 'Validaciones ' + p[2] + '′' : 'Validaciones…',
            w: Math.max(64, (p[2] || 12) * 6),
            tip: 'Validaciones · ' + p[4],
          })
        if (x.retry)
          segs.push({
            cls: x.retry.p[3],
            t: 'v2 ' + (x.retry.p[0] + x.retry.p[1] + x.retry.p[2]) + '′',
            w: 70,
            tip: 'Reproceso v2 a las ' + x.retry.at + ' · ' + x.retry.p[4],
          })
        segs.forEach((s, k) => {
          s.i = k
        })
      }
      return {
        id: f.id,
        f,
        x,
        rs,
        fs,
        i,
        name: f.name,
        sub: f.cli,
        type: f.type,
        cli: f.cli,
        ini: f.ini,
        lim: f.lim,
        cor: f.cor,
        arrT: x.arr || '—',
        ver: x.arr ? 'v' + (x.retry ? 2 : 1) : '—',
        chipCls: R[1],
        chipLbl: R[0],
        chipSub: recDet(f, x, rs),
        prcCls: P[1],
        prcLbl: P[0],
        trCls: '',
        pl: { x: xp(ini), w: wp(ini, lim), tip: 'Ventana de recepción ' + f.ini + ' a ' + f.lim },
        gr: { x: xp(lim), w: wp(lim, cor), tip: 'Tolerancia hasta el corte de las ' + f.cor },
        cut: xp(cor),
        mk: { cls: R[2], x: xp(mkM), tip: f.name + ' · ' + R[0] + ' · ' + recDet(f, x, rs) },
        ex: {
          has: !!x.arr,
          none: !x.arr,
          at: x.arr || '',
          segs,
          capCls: P[2],
          cap: P[3],
          capTip: P[0],
          note: x.arr
            ? x.retry
              ? x.retry.p[4]
              : x.p[4]
            : 'Sin archivo no hay ejecución; no se generó ninguna cifra para reemplazarlo.',
        },
        open: openFile(f.id),
      }
    })
    const tlRows = tlAll.filter((r) => passF(r.f))
    const HRS = [6, 7, 8, 9, 10, 11, 12].map((h) => ({
      t: (h < 10 ? '0' : '') + h + ':00',
      x: (((h - 6) / 6) * 100).toFixed(2),
    }))
    const di = DAYS.indexOf(dayIso)
    const tlv = st.tlv === 'ex' ? 'ex' : 'rec'
    const tl = {
      day: D0.lbl,
      dayLong: D0.long,
      dayIso,
      hours: HRS,
      rows: tlRows,
      noRows: tlRows.length === 0,
      sub: isToday
        ? '06:00 a 12:00 · la línea azul es la hora actual (09:40). Días hábiles de Chile, hora de Santiago.'
        : '06:00 a 12:00 · día histórico: sin línea de hora actual. Los incumplimientos del día quedan registrados.' +
          (dayIso === '2026-09-21'
            ? ' El día hábil anterior es el jueves 17: el 18 y el 19 son feriados en Chile y no se esperan archivos.'
            : ''),
      showNow: isToday,
      nowX: isToday ? xp(nowM) : '0',
      nowT: D0.now || '',
      isRec: tlv === 'rec',
      isEx: tlv === 'ex',
      vRec: tlv === 'rec',
      vEx: tlv === 'ex',
      stateHead: tlv === 'rec' ? 'Recepción' : 'Procesamiento',
      goRec: () => this.setState({ tlv: 'rec' }),
      goEx: () => this.setState({ tlv: 'ex' }),
      prevOff: di <= 0,
      nextOff: di >= DAYS.length - 1,
      prev: () => this.setState({ day: DAYS[Math.max(0, di - 1)] }),
      next: () => this.setState({ day: DAYS[Math.min(DAYS.length - 1, di + 1)] }),
    }
    const fr = tlAll.find((r) => r.id === st.file) || tlAll[tlAll.length - 1]
    const frEv = events(fr.f, fr.x, fr.rs)
    const histDays = DAYS.map((d) => {
      const x = DAY[d].f[fr.id] || { arr: null }
      const saveNow = nowM
      return {
        d: DAY[d].lbl,
        cur: d === dayIso ? 'cur' : '',
        cls: (() => {
          const f = fr.f,
            lim = mm(f.lim),
            cor = mm(f.cor)
          if (x.arr) {
            const a = mm(x.arr)
            return a <= lim ? 'ok' : a <= cor ? 'late' : 'after'
          }
          if (!DAY[d].now) return 'miss'
          const n = mm(DAY[d].now)
          return n < mm(f.ini) ? 'pend' : n <= lim ? 'win' : n <= cor ? 'delay' : 'miss'
        })(),
      }
    }).map((h) => ({ ...h, tip: h.d + ' · ' + REC[h.cls][0] }))
    const fd = {
      dayLong: D0.long,
      ini: fr.f.ini,
      lim: fr.f.lim,
      cor: fr.f.cor,
      arrT: fr.x.arr || 'Sin llegada',
      limNote: 'después: recibido con retraso',
      corNote: 'después: recibido después del corte; sin llegada: no recibido al corte',
      arrNote: fr.chipSub,
      pl: fr.pl,
      gr: fr.gr,
      cut: fr.cut,
      mk: fr.mk,
      art: fr.f.id.slice(2).toUpperCase() + '-' + dayIso.replace(/-/g, ''),
      ver: fr.x.arr ? (fr.x.retry ? 'v2 vigente · v1 conservada en el historial' : 'v1') : '—',
      rowsN: fr.x.arr ? String(fr.x.rows) : '—',
      fmt: fr.f.fmt,
      who: 'Automatización · ingesta',
      indep:
        'Recepción y procesamiento son controles independientes. Este archivo: recepción «' +
        fr.chipLbl +
        '» y procesamiento «' +
        fr.prcLbl +
        '».',
      events: frEv,
      noEvents: frEv.length === 0,
      noEventsMsg:
        'Sin archivo no hay ejecución. La conciliación que depende de él no se declara finalizada y no se completa con saldo cero.',
      evSub:
        frEv.length +
        ' eventos · fecha y hora, etapa, estado, duración, responsable y referencia de auditoría',
      hist: histDays,
    }

    /* ===== flujo de información: tarjetas de etapa, tabla por cliente y libro «flujo completo» ===== */
    const TYN = { m: 'Movimientos', s: 'Saldos y posiciones', p: 'Precios', c: 'Conciliación' }
    const SHEET = {
      m: ['Recepción', 'Coherencia', 'Equivalencias', 'Excepciones', 'Movimientos habilitados'],
      s: ['Archivos', 'Validaciones', 'Posiciones', 'Saldos', 'Liberación', 'D+0'],
      p: [
        'Fuentes',
        'Validaciones',
        'Precios cargados',
        'Con fuente',
        'Liberación',
        'Precios aptos',
      ],
    }
    const nodes2 = nodes.map((s) => ({ ...s, sq: sqOf(s.cls), barCls: barOf(s.cls) }))
    const fl = st.type === 'c' ? F.m : flow
    const flowHead = fl.map((s) => s.k)
    const passCli = (c) => fCli === 'all' || c.n === fCli || c.id === 'px'
    const flowRows = (fl[0] ? fl[0].cli : [])
      .map((c, ix) => ({
        n: c.n,
        an: c.an,
        id: c.id,
        cells: fl.map((s) => {
          const r = s.cli[ix] || s.cli[0]
          return { v: r.v, st: r.st, sq: sqOf(r.c) }
        }),
        pick: () =>
          c.id === 'px'
            ? this.setState({
                open: true,
                kind: 'node',
                node: fl[1] ? fl[1].id : fl[0].id,
                ntab: 'reg',
              })
            : this.setState({ open: true, kind: 'cli', cli: c.id }),
      }))
      .filter(passCli)
    const ampItems = IT.filter((x) => x.nodes.some((n) => fl.some((s) => s.id === n)))
      .filter((x) => fCli === 'all' || cN(x.cli) === fCli || x.cli === 'px')
      .map((x) => ({ ...x, cliN: cN(x.cli), pick: openItem(x) }))
    const ampFiles = tlAll.filter((r) => r.f.ft === (st.type === 'c' ? 's' : st.type) && passF(r.f))
    const ctxRows = (name) => [
      ['Generado', stamp() + ' (hora de este navegador)'],
      ['Pantalla', 'Monitor de la operación · Head del BPO'],
      ['Flujo', name],
      ['Fecha de proceso', '22-09-2026'],
      ['Filtros', hasF ? fNote : 'Sin filtros'],
      [
        'Origen',
        'Datos de ejemplo del piloto. En producción el libro sale del servicio de exportación del motor, no de lo dibujado en pantalla.',
      ],
    ]
    const tyKey = st.type === 'c' ? 'm' : st.type
    const flowBook = {
      info: () => ({
        names: SHEET[tyKey].concat(['Casos abiertos', 'Recepción y ejecución', 'Contexto']),
        note: 'con los filtros activos',
      }),
      build: () => ({
        file: 'varenne-flujo-' + TYN[tyKey].toLowerCase().replace(/ /g, '-') + '-2026-09-22',
        sheets: fl
          .map((s, k) => ({
            name: SHEET[tyKey][k] || s.k,
            cols: [
              { name: 'Cliente' },
              { name: 'Analista' },
              { name: 'Resultado' },
              { name: 'Estado' },
              { name: 'Etapa' },
              { name: 'Regla' },
            ],
            rows: s.cli.filter(passCli).map((c) => [c.n, c.an, c.v, c.st, s.k, s.rule]),
          }))
          .concat([
            {
              name: 'Casos abiertos',
              cols: [
                { name: 'Registro' },
                { name: 'Cliente' },
                { name: 'Custodio o fuente' },
                { name: 'Causa probable' },
                { name: 'Regla' },
                { name: 'Impacto' },
                { name: 'Vence' },
                { name: 'Responsable' },
              ],
              rows: ampItems.map((x) => [
                x.top,
                x.cliN,
                x.bottom,
                x.causa,
                x.regla,
                x.imp,
                x.vence,
                x.who,
              ]),
            },
            {
              name: 'Recepción y ejecución',
              cols: [
                { name: 'Archivo' },
                { name: 'Cliente' },
                { name: 'Inicio de ventana' },
                { name: 'Hora límite' },
                { name: 'Hora de corte' },
                { name: 'Llegada' },
                { name: 'Recepción' },
                { name: 'Detalle de recepción' },
                { name: 'Procesamiento' },
                { name: 'Versión' },
              ],
              rows: ampFiles.map((r) => [
                r.name,
                r.cli,
                r.ini,
                r.lim,
                r.cor,
                r.arrT,
                r.chipLbl,
                r.chipSub,
                r.prcLbl,
                r.ver,
              ]),
            },
            {
              name: 'Contexto',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: ctxRows(TYN[tyKey]),
            },
          ]),
      }),
    }

    /* ===== MEJ-003 · conciliación: solo Cuadrado o Justificado; lo que no se sustenta va al control ===== */
    const GLT = {
      'JUS-001': 'Precio desfasado',
      'JUS-002': 'Movimiento no informado',
      'JUS-005': 'Diferencia por redondeo',
      'JUS-006': 'Fuente de precio distinta',
      'JUS-011': 'Equivalencia corregida',
    }
    const RULE = {
      'JUS-001': 'PRE-01 a PRE-04',
      'JUS-002': 'MOV-F01 · QC-02',
      'JUS-005': 'PRE-01 a PRE-04 · validación de redondeo',
      'JUS-006': 'PRE-01 a PRE-04',
      'JUS-011': 'MOV-F03 / F04 / F05 · QC-03',
    }
    const LN = [
      {
        id: 'j1',
        r: 'J',
        cli: 'Capital Regata MFO',
        cus: 'Ameris',
        acc: 'ACC-7615',
        port: 'Cartera global',
        asset: 'FIPASEATTLE',
        ccy: 'USD',
        qC: '1.200',
        qV: '1.200',
        dq: '0',
        pC: '101,2400',
        pV: '100,4100',
        dp: '+0,8300',
        mC: '121.488,00',
        mV: '120.492,00',
        dm: '+996,00',
        code: 'JUS-001',
        g: 'Precio desfasado. varenne utiliza el precio del 17/09 y el custodio informa el del 21/09, la fecha requerida para el cierre.',
        tol: 'Precio ±0,01 % · cantidad exacta',
        ev: [
          'Fecha del precio varenne: 17/09, último disponible en la fuente (el 18 y el 19 fueron feriados y la fuente no publicó el 21).',
          'Fecha del precio del custodio: 21/09, cartola Ameris del 21/09.',
          'La cantidad cuadra; el delta monetario sale entero del precio: 1.200 × 0,8300 = 996,00.',
        ],
        mov: [],
        noMovMsg: 'Sin movimientos del activo entre el 17/09 y el 21/09.',
        px: [
          ['Precio', 'Custodio', '101,2400', '21/09', 'Cartola Ameris · posiciones'],
          [
            'Precio',
            'varenne',
            '100,4100',
            '17/09',
            'Fuente de precios · fondos · prioridad 1 de la política del cliente',
          ],
        ],
        fx: 'No aplica: activo y cuenta en USD.',
        files: [
          ['Cartola Ameris · posiciones 21-09-2026 · v1', '07:44'],
          ['Fuente de precios 21-09-2026 · v1', '07:28'],
        ],
        hist: ['J', 'J', 'J', 'C', 'C'],
        rep: [['R-2109-01 · corrida del cierre del 21/09', '10:05']],
      },
      {
        id: 'j2',
        r: 'J',
        cli: 'AGF Cordillera',
        cus: 'BTG Pactual',
        acc: 'ACC-8012',
        port: 'Fondo mixto',
        asset: 'SQM-B',
        ccy: 'CLP',
        qC: '3.050',
        qV: '3.000',
        dq: '+50',
        pC: '41.200,0000',
        pV: '41.200,0000',
        dp: '0',
        mC: '125.660.000',
        mV: '123.600.000',
        dm: '+2.060.000',
        code: 'JUS-002',
        g: 'Movimiento no informado. Diferencia de 50 unidades entre la posición calculada y la informada por el custodio.',
        gNote:
          'El movimiento aún no fue localizado: la glosa describe esa ausencia, no una transacción confirmada. Se pidió el detalle a BTG Pactual.',
        tol: 'Cantidad exacta',
        ev: [
          'Posición anterior 3.000 + movimientos recibidos 0 = 3.000; BTG Pactual informa 3.050.',
          'Ningún movimiento recibido, evento corporativo ni cambio de cuenta explica +50.',
          'Mismo precio y misma fecha en ambos lados: el delta monetario es 50 × 41.200 = 2.060.000.',
        ],
        mov: [],
        noMovMsg:
          'Ningún movimiento recibido explica la diferencia. Por eso la glosa es «no informado».',
        px: [
          ['Precio', 'Custodio', '41.200,0000', '21/09', 'Cartola BTG Pactual'],
          ['Precio', 'varenne', '41.200,0000', '21/09', 'Fuente de precios · renta variable'],
        ],
        fx: 'No aplica: activo y cuenta en CLP.',
        files: [
          ['Cartola BTG Pactual · saldos 21-09-2026 · v1', '07:39'],
          ['Cartola BTG Pactual · movimientos 21-09-2026 · v1', '07:33'],
        ],
        hist: ['C', 'C', 'C', 'C', 'J'],
        rep: [['R-2109-01 · corrida del cierre del 21/09', '10:05']],
      },
      {
        id: 'j3',
        r: 'J',
        cli: 'Patrimonial Lima',
        cus: 'Sura',
        acc: 'ACC-1031',
        port: 'Cartera conservadora',
        asset: 'Caja',
        ccy: 'CLP',
        qC: '1.090.000',
        qV: '1.093.120',
        dq: '−3.120',
        pC: '—',
        pV: '—',
        dp: '—',
        mC: '1.090.000',
        mV: '1.093.120',
        dm: '−3.120',
        code: 'JUS-011',
        g: 'Equivalencia corregida. La corrida del cierre calculó la caja sin la línea K11 de Sura; K11 se homologó como comisión de custodia y explica exactamente −3.120 CLP.',
        tol: 'Caja ±1 CLP',
        ev: [
          'La diferencia es exactamente la línea K11 «COMISION CUSTODIA SEP» por −3.120 CLP.',
          'K11 no tenía equivalencia al momento de la corrida (10:05).',
          'Equivalencia K11 → Comisión aprobada por Head del BPO a las 10:12; aplica desde la próxima corrida.',
        ],
        mov: [
          [
            '21/09',
            'Comisión de custodia (K11)',
            '−3.120',
            'SURA-K11-0921',
            '21/09 07:40',
            '21/09',
          ],
        ],
        px: [],
        fx: 'No aplica: caja en CLP.',
        files: [
          ['Cartola Sura · movimientos 21-09-2026 · v1', '07:40'],
          ['Cartola Sura · saldos 21-09-2026 · v1', '09:48 · después del corte'],
        ],
        hist: ['C', 'C', 'C', 'C', 'J'],
        rep: [
          ['R-2109-01 · corrida del cierre del 21/09', '10:05'],
          ['Equivalencia K11 aprobada · reevaluación en la corrida siguiente', '10:12'],
        ],
      },
      {
        id: 'j4',
        r: 'J',
        cli: 'Gestión Austral',
        cus: 'Sura',
        acc: 'ACC-6050',
        port: 'Cartera renta fija',
        asset: 'CFIPEIIA-E',
        ccy: 'CLP',
        qC: '14.000',
        qV: '14.000',
        dq: '0',
        pC: '96,18',
        pV: '96,1820',
        dp: '−0,0020',
        mC: '1.346.520',
        mV: '1.346.548',
        dm: '−28',
        code: 'JUS-005',
        g: 'Diferencia por redondeo. El custodio publica el precio con 2 decimales y varenne con 4; −28 CLP está dentro del límite calculado de ±70 CLP.',
        tol: 'Redondeo: 0,005 × 14.000 = ±70 CLP',
        ev: [
          'Precio custodio 96,18 y varenne 96,1820: difieren solo en el tercer y cuarto decimal.',
          'Límite: media unidad del último decimal publicado por la cantidad = 0,005 × 14.000 = 70 CLP.',
          '|−28| ≤ 70: la diferencia no excede el límite; si lo excediera, no se justificaría.',
        ],
        mov: [],
        noMovMsg: 'Sin movimientos del activo en el día.',
        px: [
          ['Precio', 'Custodio', '96,18', '21/09', 'Cartola Sura · 2 decimales'],
          ['Precio', 'varenne', '96,1820', '21/09', 'Fuente de precios · fondos · 4 decimales'],
        ],
        fx: 'No aplica: activo y cuenta en CLP.',
        files: [
          ['Cartola Sura · saldos 21-09-2026 · v1', '09:48 · después del corte'],
          ['Fuente de precios 21-09-2026 · v1', '07:28'],
        ],
        hist: ['J', 'J', 'C', 'J', 'J'],
        rep: [['R-2109-01 · corrida del cierre del 21/09', '10:05']],
      },
      {
        id: 'j5',
        r: 'J',
        cli: 'Family Office Andes',
        cus: 'Ameris',
        acc: 'ACC-3302',
        port: 'Cartera dólar',
        asset: 'UST 4,25 % 2030',
        ccy: 'USD',
        qC: '500.000',
        qV: '500.000',
        dq: '0',
        pC: '99,8750',
        pV: '99,8300',
        dp: '+0,0450',
        mC: '499.375,00',
        mV: '499.150,00',
        dm: '+225,00',
        code: 'JUS-006',
        g: 'Fuente de precio distinta. varenne usa la fuente de prioridad 1 de la política del cliente y el custodio su propio vector; ambos del 21/09.',
        tol: 'Precio ±0,01 % · cantidad exacta',
        ev: [
          'Fuente seleccionada por varenne: prioridad 1 de la política de precios del cliente para renta fija internacional.',
          'Fuente del custodio: vector propio de Ameris, mismo día.',
          'Misma fecha y cantidad: el delta sale entero del precio, 500.000 × 0,0450 / 100 = 225,00.',
        ],
        mov: [],
        noMovMsg: 'Sin movimientos del activo en el día.',
        px: [
          ['Precio', 'Custodio', '99,8750', '21/09', 'Vector Ameris'],
          [
            'Precio',
            'varenne',
            '99,8300',
            '21/09',
            'Fuente prioridad 1 · regla de prioridad de la política del cliente',
          ],
        ],
        fx: 'No aplica: activo y cuenta en USD.',
        files: [
          ['Cartola Ameris · posiciones 21-09-2026 · v1', '07:44'],
          ['Fuente de precios 21-09-2026 · v1', '07:28'],
        ],
        hist: ['J', 'J', 'J', 'J', 'J'],
        rep: [['R-2109-01 · corrida del cierre del 21/09', '10:05']],
      },
      {
        id: 'c1',
        r: 'C',
        cli: 'Patrimonial Lima',
        cus: 'Sura',
        acc: 'ACC-1031',
        port: 'Cartera conservadora',
        asset: 'COPEC',
        ccy: 'CLP',
        qC: '2.400',
        qV: '2.400',
        dq: '0',
        pC: '6.890,0000',
        pV: '6.890,0000',
        dp: '0',
        mC: '16.536.000',
        mV: '16.536.000',
        dm: '0',
        code: '',
        g: 'Sin diferencias.',
        tol: 'Cantidad exacta · precio ±0,01 %',
      },
      {
        id: 'c2',
        r: 'C',
        cli: 'Gestión Austral',
        cus: 'Sura',
        acc: 'ACC-6050',
        port: 'Cartera renta fija',
        asset: 'Caja',
        ccy: 'CLP',
        qC: '640.000',
        qV: '640.000',
        dq: '0',
        pC: '—',
        pV: '—',
        dp: '—',
        mC: '640.000',
        mV: '640.000',
        dm: '0',
        code: '',
        g: 'Sin diferencias.',
        tol: 'Caja ±1 CLP',
      },
      {
        id: 'c3',
        r: 'C',
        cli: 'Capital Regata MFO',
        cus: 'Ameris',
        acc: 'ACC-1044',
        port: 'Cartera dólar',
        asset: 'Caja',
        ccy: 'USD',
        qC: '25.410,55',
        qV: '25.410,55',
        dq: '0',
        pC: '—',
        pV: '—',
        dp: '—',
        mC: '25.410,55',
        mV: '25.410,55',
        dm: '0',
        code: '',
        g: 'Sin diferencias.',
        tol: 'Caja ±0,01 USD',
      },
      {
        id: 'c4',
        r: 'C',
        cli: 'Advisors del Sur',
        cus: 'DVA',
        acc: 'ACC-1863',
        port: 'Cartera balanceada',
        asset: 'CFIAMDVASC',
        ccy: 'CLP',
        qC: '820',
        qV: '820',
        dq: '0',
        pC: '1.068,2100',
        pV: '1.068,2100',
        dp: '0',
        mC: '875.932',
        mV: '875.932',
        dm: '0',
        code: '',
        g: 'Sin diferencias.',
        tol: 'Cantidad exacta · precio ±0,01 %',
      },
      {
        id: 'c5',
        r: 'C',
        cli: 'Family Office Andes',
        cus: 'Ameris',
        acc: 'ACC-3302',
        port: 'Cartera dólar',
        asset: 'Caja',
        ccy: 'EUR',
        qC: '10.000,00',
        qV: '10.000,02',
        dq: '−0,02',
        pC: '—',
        pV: '—',
        dp: '—',
        mC: '10.000,00',
        mV: '10.000,02',
        dm: '−0,02',
        code: '',
        g: 'Dentro de tolerancia (±0,05 EUR).',
        tol: 'Caja ±0,05 EUR',
      },
      {
        id: 'c6',
        r: 'C',
        cli: 'AGF Cordillera',
        cus: 'BTG Pactual',
        acc: 'ACC-8012',
        port: 'Fondo mixto',
        asset: 'Caja',
        ccy: 'USD',
        qC: '48.210,10',
        qV: '48.210,10',
        dq: '0',
        pC: '—',
        pV: '—',
        dp: '—',
        mC: '48.210,10',
        mV: '48.210,10',
        dm: '0',
        code: '',
        g: 'Sin diferencias.',
        tol: 'Caja ±0,01 USD',
      },
    ]
    const neg = (v) => (String(v).charAt(0) === '−' ? 'neg' : '')
    const rs = st.rs || 'all',
      sel = st.sel || {}
    const openCon = (id) => () => this.setState({ open: true, kind: 'con', con: id })
    const passL = (l) =>
      (fCli === 'all' || l.cli === fCli) &&
      (fCus === 'all' || l.cus === fCus) &&
      (fCcy === 'all' || l.ccy === fCcy) &&
      (fGl === 'all' || (fGl === 'C' ? l.r === 'C' : l.code === fGl))
    const lnF = LN.filter(passL)
    const lnShow = lnF
      .filter((l) => rs === 'all' || l.r === rs)
      .sort((a, b) => (a.r === b.r ? 0 : a.r === 'J' ? -1 : 1))
    const nSel = lnShow.filter((l) => sel[l.id]).length
    const cnRows = lnShow.map((l) => ({
      ...l,
      res: l.r === 'J' ? 'JUSTIFICADO' : 'CUADRADO',
      tag: l.r === 'J' ? 'j' : 'c',
      gT:
        l.r === 'J'
          ? GLT[l.code]
          : l.g.indexOf('tolerancia') >= 0
            ? 'Dentro de tolerancia'
            : 'Sin diferencias',
      g: l.r === 'J' ? l.g : '',
      rule: l.r === 'J' ? RULE[l.code] : 'Tolerancia: ' + l.tol,
      code: l.code || '—',
      dqCls: neg(l.dq),
      dpCls: neg(l.dp),
      dmCls: neg(l.dm),
      selStr: sel[l.id] ? 'true' : 'false',
      selCls: sel[l.id] ? 'sel' : '',
      toggle: () => this.setState({ sel: Object.assign({}, sel, { [l.id]: !sel[l.id] }) }),
      open: openCon(l.id),
    }))
    const ctl = [
      {
        name: 'Saldos de DVA',
        cli: 'Advisors del Sur · 12 portafolios',
        why: isToday
          ? 'Atrasado desde las 08:30; corte a las 10:30. Sin el archivo estos portafolios no se concilian ni se completan con saldo cero.'
          : 'Ver el día de hoy.',
        cls: 'c-err',
        lbl: 'Bloquea el cierre',
        goLbl: 'Ver la recepción',
        go: () => this.setState({ open: true, kind: 'file', file: 'f-dva-s', day: '2026-09-22' }),
      },
      {
        name: 'Caja ACC-7615',
        cli: 'Capital Regata MFO · Ameris',
        why: '−219,45 EUR sin causa sustentada: ninguna regla de diagnóstico se cumple. No se le pone glosa; queda aquí, fuera de la tabla de resultados.',
        cls: 'c-err',
        lbl: 'Sin causa sustentada',
        goLbl: 'Abrir la cartola',
        go: openCart('ct4'),
      },
      {
        name: 'Código X29 de Sura',
        cli: 'Patrimonial Lima y Gestión Austral',
        why: 'La diferencia de caja coincide con un código sin equivalencia. Escalado a ti: con la equivalencia aprobada la línea se reevalúa.',
        cls: 'c-wait',
        lbl: 'Espera tu decisión',
        goLbl: 'Decidir',
        go: () => this.setState({ open: true, kind: 'esc', esc: 'h1' }),
      },
      {
        name: 'Saldos de Sura',
        cli: 'Gestión Austral · 8 portafolios',
        why: 'Recibido con retraso a las 09:12 y en validación. La conciliación espera la carga; el retraso queda registrado aparte.',
        cls: 'c-proc',
        lbl: 'En curso',
        goLbl: 'Ver la ejecución',
        go: () =>
          this.setState({
            open: true,
            kind: 'file',
            file: 'f-sura-s',
            day: '2026-09-22',
            tlv: 'ex',
          }),
      },
    ].filter((c) => fCli === 'all' || c.cli.indexOf(fCli) >= 0)
    const cn = {
      nC: LN.filter((l) => l.r === 'C').length,
      nJ: LN.filter((l) => l.r === 'J').length,
      nBlk: ctl.length,
      ctl,
      rows: cnRows,
      none: cnRows.length === 0,
      sub:
        lnShow.length +
        ' de ' +
        LN.length +
        ' posiciones de ejemplo · primero las justificadas' +
        (nSel ? ' · ' + nSel + ' seleccionadas' : ''),
      pills: [
        ['all', 'Todas', lnF.length],
        ['J', 'Justificadas', lnF.filter((l) => l.r === 'J').length],
        ['C', 'Cuadradas', lnF.filter((l) => l.r === 'C').length],
      ].map((p) => ({
        lbl: p[1],
        n: p[2],
        on: rs === p[0],
        pick: () => this.setState({ rs: p[0] }),
      })),
      allChk: lnShow.length && nSel === lnShow.length ? 'true' : nSel ? 'mixed' : 'false',
      toggleAll: () => {
        const all = nSel === lnShow.length
        const s2 = Object.assign({}, sel)
        lnShow.forEach((l) => {
          s2[l.id] = !all
        })
        this.setState({ sel: s2 })
      },
    }
    const conBook = {
      info: () => ({
        names: [
          'Resumen',
          'Posiciones cuadradas',
          'Posiciones justificadas',
          'Diferencias y glosas',
          'Reglas y evidencia',
          'Control del proceso',
          'Contexto',
        ],
        note: 'con los filtros activos',
      }),
      build: () => {
        const head = [
          { name: 'Resultado' },
          { name: 'Cliente' },
          { name: 'Custodio' },
          { name: 'Cuenta' },
          { name: 'Portafolio' },
          { name: 'Activo' },
          { name: 'Moneda' },
          { name: 'Cantidad custodio', num: true },
          { name: 'Cantidad varenne', num: true },
          { name: 'Delta cantidad', num: true },
          { name: 'Precio custodio', num: true },
          { name: 'Precio varenne', num: true },
          { name: 'Delta precio', num: true },
          { name: 'Valor custodio', num: true },
          { name: 'Valor varenne', num: true },
          { name: 'Delta monetario', num: true },
          { name: 'Glosa' },
          { name: 'Código' },
          { name: 'Regla' },
        ]
        const row = (l) => [
          l.r === 'J' ? 'JUSTIFICADO' : 'CUADRADO',
          l.cli,
          l.cus,
          l.acc,
          l.port,
          l.asset,
          l.ccy,
          l.qC,
          l.qV,
          l.dq,
          l.pC,
          l.pV,
          l.dp,
          l.mC,
          l.mV,
          l.dm,
          l.g,
          l.code || '',
          l.r === 'J' ? RULE[l.code] : 'Tolerancia: ' + l.tol,
        ]
        return {
          file: 'varenne-conciliacion-2026-09-21',
          sheets: [
            {
              name: 'Resumen',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: [
                ['Cierre', '21-09-2026 · finalizado'],
                ['Posiciones', String(lnF.length)],
                ['Cuadradas', String(lnF.filter((l) => l.r === 'C').length)],
                ['Justificadas', String(lnF.filter((l) => l.r === 'J').length)],
                ['Convención', 'Delta = custodio − varenne'],
                ['Resultados posibles', 'CUADRADO o JUSTIFICADO'],
              ],
            },
            {
              name: 'Posiciones cuadradas',
              cols: head,
              rows: lnF.filter((l) => l.r === 'C').map(row),
            },
            {
              name: 'Posiciones justificadas',
              cols: head,
              rows: lnF.filter((l) => l.r === 'J').map(row),
            },
            {
              name: 'Diferencias y glosas',
              cols: [
                { name: 'Cuenta' },
                { name: 'Activo' },
                { name: 'Delta monetario', num: true },
                { name: 'Moneda' },
                { name: 'Código' },
                { name: 'Glosa' },
              ],
              rows: lnF
                .filter((l) => l.r === 'J')
                .map((l) => [l.acc, l.asset, l.dm, l.ccy, l.code, l.g]),
            },
            {
              name: 'Reglas y evidencia',
              cols: [
                { name: 'Cuenta' },
                { name: 'Activo' },
                { name: 'Código' },
                { name: 'Regla técnica' },
                { name: 'Evidencia' },
                { name: 'Archivos y versión' },
              ],
              rows: lnF
                .filter((l) => l.r === 'J')
                .map((l) => [
                  l.acc,
                  l.asset,
                  l.code,
                  RULE[l.code],
                  l.ev.join(' | '),
                  l.files.map((f) => f[0]).join(' | '),
                ]),
            },
            {
              name: 'Control del proceso',
              cols: [
                { name: 'Qué' },
                { name: 'Cliente' },
                { name: 'Por qué impide cerrar' },
                { name: 'Estado' },
              ],
              rows: ctl.map((c) => [c.name, c.cli, c.why, c.lbl]),
            },
            {
              name: 'Contexto',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: ctxRows('Conciliación'),
            },
          ],
        }
      },
    }
    try {
      window.__vkBooks = window.__vkBooks || {}
      window.__vkBooks['mo-flow'] = flowBook
      window.__vkBooks['mo-amp'] = flowBook
      window.__vkBooks['mo-con'] = conBook
      window.__vkBooks['mo-amp-con'] = conBook
    } catch (e) {
      /* sin kit de tablas */
    }
    const exportFlow = () => {
      try {
        if (window.__vkTables && window.__vkTables.exportBook)
          window.__vkTables.exportBook(st.type === 'c' ? 'mo-con' : 'mo-flow')
      } catch (e) {
        /* el kit muestra su propio error */
      }
    }
    const l0 = LN.find((l) => l.id === st.con) || LN[0]
    const cd = {
      ...l0,
      gT: l0.r === 'J' ? GLT[l0.code] : 'Sin diferencias o dentro de tolerancia',
      code: l0.code || '—',
      rule:
        l0.r === 'J' ? RULE[l0.code] : 'No se ejecuta diagnóstico: la línea cumple las tolerancias',
      map:
        l0.r === 'J'
          ? 'Glosa de presentación mapeada a la regla técnica (mapeo exacto por confirmar con negocio)'
          : 'No aplica',
      g: l0.r === 'J' ? l0.g : l0.g + ' Las magnitudes cumplen la tolerancia aplicable.',
      gNote:
        l0.gNote ||
        (l0.r === 'J'
          ? 'Justificado no es un ajuste: la diferencia sigue ahí, con su causa y su evidencia.'
          : ''),
      cmp: [
        { k: 'Cantidad', c: l0.qC, v: l0.qV, d: l0.dq, dCls: neg(l0.dq) },
        { k: 'Precio', c: l0.pC, v: l0.pV, d: l0.dp, dCls: neg(l0.dp) },
        { k: 'Valor de mercado (' + l0.ccy + ')', c: l0.mC, v: l0.mV, d: l0.dm, dCls: neg(l0.dm) },
      ],
      ev: l0.ev || [
        'Cantidad, precio y valor comparados a la misma fecha (21/09) y en la misma unidad.',
        'Tolerancia aplicada: ' + l0.tol + '.',
      ],
      mov: (l0.mov || []).map((m) => ({
        op: m[0],
        t: m[1],
        q: m[2],
        ref: m[3],
        rec: m[4],
        liq: m[5],
      })),
      noMov: !(l0.mov && l0.mov.length),
      noMovMsg: l0.noMovMsg || 'Sin movimientos del activo en el día.',
      px: (l0.px || []).map((x) => ({ k: x[0], side: x[1], v: x[2], d: x[3], src: x[4] })),
      fx: l0.fx || 'No aplica: misma moneda.',
      run: 'R-2109-01',
      dver: 'Snapshot 21-09-2026 10:05 · archivos v1',
      files: (l0.files || [['Cartola ' + l0.cus + ' 21-09-2026 · v1', '—']]).map((f) => ({
        t: f[0],
        at: f[1],
      })),
      hist: (l0.hist || ['C', 'C', 'C', 'C', 'C']).map((h, k) => ({
        d: ['14/09', '15/09', '16/09', '17/09', '21/09'][k],
        cls: h === 'J' ? 'j' : '',
        cur: k === 4 ? 'cur' : '',
        tip: h === 'J' ? 'Justificado' : 'Cuadrado',
      })),
      rep: (l0.rep || [['R-2109-01 · corrida del cierre del 21/09', '10:05']]).map((f) => ({
        t: f[0],
        at: f[1],
      })),
    }

    /* ===== encabezado del panel al 75 % ===== */
    let hd,
      crumbs = [],
      canBack = false,
      back = () => {}
    const nodeType = (id) =>
      id[0] === 'm' ? 'Movimientos' : id[0] === 's' ? 'Saldos y posiciones' : 'Precios'
    const fromAmp = st.from === 'amp'
    if (st.kind === 'amp') {
      hd = {
        chip: 'chip-info',
        st: 'Vista ampliada',
        sub:
          'Toda la operación' +
          (hasF ? ' · ' + fNote : '') +
          ' · las etapas abren su detalle aquí mismo',
        title: TYN[st.type] + ' · vista ampliada del flujo',
      }
      crumbs = [{ t: 'Motor de ingesta' }]
    } else if (st.kind === 'node') {
      canBack = fromAmp
      back = () => this.setState({ kind: 'amp' })
      hd = {
        chip:
          nd.cls === 'err'
            ? 'chip-err'
            : nd.cls === 'warn'
              ? 'chip-warn'
              : nd.cls === 'run'
                ? 'chip-info'
                : 'chip-ok',
        st: nd.st,
        sub: nodeType(nd.id) + ' · toda la operación',
        title: nd.k + ': ' + nd.v + ' de ' + nd.b + '.',
      }
      crumbs = [{ t: nodeType(nd.id) }]
    } else if (st.kind === 'cli') {
      hd = {
        chip: cli.chip,
        st: cli.st,
        sub: cli.an + ' · ' + cli.p + ' portafolios · D+0 ' + cli.d0,
        title: cli.n + ': ' + cli.d0 + ' portafolios liberados para el D+0.',
      }
      crumbs = [{ t: 'Cliente' }]
    } else if (st.kind === 'item') {
      const fromCli = st.from === 'cli'
      canBack = true
      back = () => this.setState({ kind: fromCli ? 'cli' : st.from === 'amp' ? 'amp' : 'node' })
      hd = {
        chip: it.vCls ? 'chip-err' : 'chip-warn',
        st: it.vence === 'Escalado' ? 'Escalado a ti' : it.vCls ? 'Bloquea D+0' : 'Por resolver',
        sub: cN(it.cli) + ' · ' + it.bottom + ' · ' + it.regla,
        title: it.causa + ' en ' + it.top + '.',
      }
      crumbs = [{ t: 'Registro' }]
    } else if (st.kind === 'file') {
      hd = {
        chip: {
          ok: 'chip-ok',
          late: 'chip-warn',
          after: 'chip-err',
          pend: 'chip-plain',
          win: 'chip-info',
          delay: 'chip-warn',
          miss: 'chip-err',
        }[fr.rs],
        st: fr.chipLbl,
        sub: fr.f.cus + ' · ' + fr.f.type + ' · ' + fr.f.cli + ' · ' + D0.long,
        title:
          fr.name +
          ': ' +
          fr.chipLbl.toLowerCase() +
          ' · procesamiento ' +
          fr.prcLbl.toLowerCase() +
          '.',
      }
      crumbs = [{ t: 'Línea de tiempo' }]
    } else if (st.kind === 'con') {
      hd = {
        chip: l0.r === 'J' ? 'chip-info' : 'chip-ok',
        st: l0.r === 'J' ? 'JUSTIFICADO' : 'CUADRADO',
        sub: l0.cli + ' · ' + l0.cus + ' · ' + l0.acc + ' · ' + l0.port + ' · cierre del 21/09',
        title: l0.asset + ' · ' + (l0.r === 'J' ? GLT[l0.code] : l0.g.replace('.', '')) + '.',
      }
      crumbs = [{ t: 'Conciliación' }]
    } else {
      hd = { chip: es.chip, st: es.prio, sub: es.bottom + ' · ' + es.ago, title: es.title }
      crumbs = [{ t: 'Escalados a ti' }]
    }
    const typesN = {
      m: F.m.filter((s) => s.cls !== 'ok').length,
      s: F.s.filter((s) => s.cls !== 'ok').length,
      p: F.p.filter((s) => s.cls !== 'ok').length,
      c: ctl.length,
    }
    const types2 = types.map((t, k) => ({
      ...t,
      n: String(typesN[['m', 's', 'p', 'c'][k]]),
      pick: () => this.setState({ type: ['m', 's', 'p', 'c'][k], node: null }),
    }))
    const nd2 = {
      ...nd,
      cli: nd.cli.filter(passCli).map((c) => ({ ...c, sq: sqOf(c.c) })),
      items: nd.items.filter((x) => fCli === 'all' || x.cliN === fCli || x.cli === 'px'),
    }
    nd2.hasItems = nd2.items.length > 0
    nd2.noItems = nd2.items.length === 0
    nd2.isEq = nd.id === 'm-eq' || nd.id === 's-hom'
    const cl2 = {
      ...cl,
      flow: cl.flow.map((f) => ({ ...f, x: f.x.map((x) => ({ ...x, sq: sqOf(x.c) })) })),
    }
    const clis2 = clis
      .filter((c) => fCli === 'all' || c.n === fCli)
      .map((c) => ({ ...c, mSq: sqOf(c.mc), sSq: sqOf(c.sc), pSq: sqOf(c.pc), eSq: sqOf(c.ec) }))
    const cust2 = cust
      .filter((r) => fCus === 'all' || r.c === fCus)
      .map((r) => ({ ...r, x: r.x.map((y) => ({ ...y, chip: y.chip || 'chip-plain' })) }))
    return {
      carts: cartRows.slice(0, 6),
      cartsAll: cartRows,
      jt,
      hAfter,
      vCart: st.view === 'cart',
      toCartView: () => this.setState({ view: 'cart' }),
      nbaGo: () => this.setState({ open: true, kind: 'esc', esc: 'h1' }),
      nbaCart: openCart('ct3'),
      isCart: st.open && st.kind === 'cart',
      notCart: st.kind !== 'cart',
      cartId: st.cart || 'ct1',
      itCart: openCart(itemCart[it.id] || 'ct1'),
      esCart: openCart(escCart[es.id] || 'ct1'),
      views,
      vFlow: st.view === 'flow',
      vCli: st.view === 'cli',
      vCust: st.view === 'cust',
      kpis,
      types: types2,
      nodes: nodes2.map((s) => ({
        ...s,
        pick: () =>
          this.setState({
            open: true,
            kind: 'node',
            node: s.id,
            ntab: 'cli',
            from: st.open && st.kind === 'amp' ? 'amp' : 'page',
          }),
      })),
      isPrecio: st.type === 'p',
      isConc: st.type === 'c',
      notConc: st.type !== 'c',
      flowHead,
      flowRows,
      flowCols: 'repeat(' + flowHead.length + ',minmax(0,1fr))',
      flowName: TYN[tyKey] + ' · etapas por cliente',
      exportFlow,
      openAmp: () => this.setState({ open: true, kind: 'amp', from: 'page' }),
      isAmp: st.kind === 'amp',
      ampItems,
      ampItemsN: String(ampItems.length),
      ampFiles,
      clis: clis2,
      cliNote:
        st.kpi === 'd0'
          ? 'Filtrado por D+0 · 2 de 6 clientes'
          : clis2.length + ' clientes · ordenados por riesgo',
      cust: cust2,
      escs,
      tl,
      fd,
      isFile: st.kind === 'file',
      cn,
      cd,
      isCon: st.kind === 'con',
      fCli,
      fCus,
      fCcy,
      fGl,
      hasF,
      fNote,
      setCli: (e) => this.setState({ fCli: val(e) }),
      setCus: (e) => this.setState({ fCus: val(e) }),
      setCcy: (e) => this.setState({ fCcy: val(e) }),
      setGl: (e) => this.setState({ fGl: val(e) }),
      clearF: () => this.setState({ fCli: 'all', fCus: 'all', fCcy: 'all', fGl: 'all' }),
      team: [
        {
          ini: 'A3',
          n: 'Analista 03',
          cart: '4 clientes · 36 portafolios',
          ab: '12',
          v: '4',
          vCls: 'neg',
          w: '100%',
          barCls: 'w',
          loadLbl: 'Carga alta: 12 casos',
        },
        {
          ini: 'A5',
          n: 'Analista 05',
          cart: 'Maestro y equivalencias',
          ab: '5',
          v: '1',
          vCls: '',
          w: '42%',
          barCls: '',
          loadLbl: 'Carga media: 5 casos',
        },
        {
          ini: 'A2',
          n: 'Analista 02',
          cart: 'Precios comunes',
          ab: '3',
          v: '1',
          vCls: '',
          w: '25%',
          barCls: '',
          loadLbl: 'Carga baja: 3 casos',
        },
        {
          ini: 'A1',
          n: 'Analista 01',
          cart: 'AGF Cordillera',
          ab: '2',
          v: '0',
          vCls: '',
          w: '17%',
          barCls: '',
          loadLbl: 'Carga baja: 2 casos',
        },
        {
          ini: 'A4',
          n: 'Analista 04',
          cart: 'Family Office Andes',
          ab: '1',
          v: '0',
          vCls: '',
          w: '8%',
          barCls: '',
          loadLbl: 'Carga baja: 1 caso',
        },
      ],
      open: st.open,
      isNode: st.kind === 'node',
      isCli: st.kind === 'cli',
      isItem: st.kind === 'item',
      isEsc: st.kind === 'esc',
      nd: nd2,
      ntabs,
      nCli: st.ntab === 'cli',
      nReg: st.ntab === 'reg',
      cl: cl2,
      it,
      es,
      hd,
      crumbs,
      canBack,
      back,
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false, kpi: null }),
    }
  }
}

export default Component
