// @ts-nocheck
// Cubo de renta fija (gerencia y operación) del equipo BPO. Las cifras vienen calculadas por los generadores (ver
// Cubo.datos.ts): con «Todos los clientes» el cubo de las 4 firmas, con dimensión «Cliente»; con un cliente, el suyo.
// Aquí solo se busca, se elige y se da formato (formato.ts). No se calcula.
// «Guardar cubo» y «Convertir en reporte» quedan en la sesión (mapas de Cubo.sesion.ts) con «Deshacer»; la clase no
// usa hooks: el .tsx le pasa los mapas leídos por props (guardados, reportes).
import { DCLogic } from '@/comp/dc'
import { numero, porcentaje, fecha } from '@/varenne/formato'
const RAYA = '—'
import { fuenteCubo } from './Cubo.datos'
import { CUBOS_GUARDADOS, REPORTES_CUBO, claveCubo } from './Cubo.sesion'

const DIMS = [
  ['firma', 'Cliente', 'x'],
  ['clase', 'Clase de activo', 'r'],
  ['custodio', 'Custodio', 'c'],
  ['cliente', 'Familia', 'r'],
  ['cuenta', 'Cuenta', 'r'],
  ['moneda', 'Moneda', 'c'],
  ['perfil', 'Perfil de riesgo', 'c'],
  ['instrumento', 'Instrumento', 'r'],
  ['concil', 'Estado de conciliación', 'c'],
  ['tiempo', 'Tiempo', 't'],
]
const SUB = { clase: 'tipo', firma: 'cliente', cliente: 'familia', cuenta: 'cuenta', instrumento: 'instrumento' }
const COLSQL = { firma: 'org_id', custodio: 'custodian_id', moneda: 'currency', perfil: 'risk_profile', concil: 'recon_status' }
const XL = { pos: 'Posiciones', dur: 'Duración, años' }
const diaTxt = (iso) => fecha(iso).slice(0, 2).replace(/^0/, '') + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+iso.slice(5, 7) - 1]
const diaAnio = (iso) => diaTxt(iso) + ' ' + iso.slice(0, 4)

class Component extends DCLogic {
  constructor(props) {
    super(props)
    const F = fuenteCubo(props.alcance)
    this.state = {
      alc: F.alcance,
      cur: 'CLP',
      mode: 'val',
      rd: 'clase',
      cd: F.universo ? 'firma' : 'custodio',
      sr: '',
      sc: '',
      extra: [],
      mn: false,
      dr: false,
      full: false,
      dtOpen: false,
      per: 'nov',
      from: F.periodos[0].desde,
      to: F.corte,
    }
    Object.assign(this.state, this.seleccionInicial(F, this.state))
  }

  /** Fuente del cubo del cliente elegido. Si el cliente cambió, deja filas y columnas válidas para él. */
  fuente() {
    const F = fuenteCubo(this.props.alcance)
    const s = this.state
    if (s.alc !== F.alcance) {
      const rd = F.filasDisponibles.indexOf(s.rd) >= 0 ? s.rd : 'clase'
      const cd = F.colsDisponibles.indexOf(s.cd) >= 0 ? s.cd : F.universo ? 'firma' : 'custodio'
      const n = Object.assign({}, s, { alc: F.alcance, rd: rd, cd: cd, dr: false })
      this.state = Object.assign(n, this.seleccionInicial(F, n))
    }
    return F
  }
  seleccionInicial(F, n) {
    const c = F.cuboDe(n.cur, n.rd, n.cd)
    // la selección parte en la primera celda con registros de la primera fila (o en su total)
    const con = c.porCorte[F.corte].celdas[0].findIndex(function (m) {
      return m.n > 0
    })
    return { sr: c.filas[0].k, sc: con >= 0 ? c.cols[con].k : 'total' }
  }

  dtVals(cfg) {
    const s = this.state,
      self = this
    const o = {
      dtOpen: !!s.dtOpen,
      dtToggle: function () {
        self.setState({ dtOpen: !s.dtOpen })
      },
      dateLabel: cfg.label,
      dtTitle: cfg.title || 'Período',
      dtNote: cfg.note || '',
      dtCustom: !!cfg.custom,
      dtMax: cfg.max || '',
      dtMin: cfg.min || '',
      dtFrom: s.from,
      dtTo: s.to,
      dtOnFrom: function (e) {
        self.setState({ from: e.target.value })
      },
      dtOnTo: function (e) {
        self.setState({ to: e.target.value })
      },
      dtApply: function () {
        self.setState({ per: 'propio', dtOpen: false })
      },
      dtModes: !!cfg.modes,
      dtM: { d: String(s.mode === 'd'), p: String(s.mode === 'p') },
      dtMd: function () {
        self.setState({ mode: 'd' })
      },
      dtMp: function () {
        self.setState({ mode: 'p' })
      },
      dtPresets: (cfg.presets || [])
        .filter(function (p) {
          return !(cfg.modes && p.m && p.m !== s.mode)
        })
        .map(function (p) {
          return {
            name: p.name,
            range: p.range,
            onStr: String(s.per === p.id),
            pick: function () {
              self.setState(Object.assign({ per: p.id, dtOpen: false }, p.set || {}))
            },
          }
        }),
      dtCal: !!cfg.cal && !(cfg.modes && s.mode === 'p'),
    }
    if (cfg.cal) {
      const y = s.calY,
        m = s.calM,
        first = new Date(y, m, 1),
        startDow = (first.getDay() + 6) % 7,
        nDays = new Date(y, m + 1, 0).getDate()
      const mn = [
        'enero',
        'febrero',
        'marzo',
        'abril',
        'mayo',
        'junio',
        'julio',
        'agosto',
        'septiembre',
        'octubre',
        'noviembre',
        'diciembre',
      ]
      const cells = []
      const rows = Math.ceil((startDow + nDays) / 7)
      for (let i = 0; i < rows * 7; i++) {
        const d = i - startDow + 1
        if (d < 1 || d > nDays) {
          cells.push({ d: '', cls: 'out', onStr: 'false', pick: function () {} })
          continue
        }
        const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
        const dow = (startDow + d - 1) % 7,
          off = iso > cfg.maxIso || iso < cfg.minIso
        cells.push({
          d: d,
          cls: (dow > 4 ? 'wk ' : '') + (off ? 'off ' : '') + (iso === cfg.maxIso ? 'hoy' : ''),
          onStr: String(iso === s.date),
          pick: (function (iso2) {
            return function () {
              self.setState({ date: iso2, per: 'dia', dtOpen: false })
            }
          })(iso),
        })
      }
      o.calCells = cells
      o.calTitle = mn[m] + ' ' + y
      o.calPrev = function () {
        const d = new Date(y, m - 1, 1)
        self.setState({ calY: d.getFullYear(), calM: d.getMonth() })
      }
      o.calNext = function () {
        const d = new Date(y, m + 1, 1)
        self.setState({ calY: d.getFullYear(), calM: d.getMonth() })
      }
    } else {
      o.calCells = []
      o.calTitle = ''
      o.calPrev = function () {}
      o.calNext = function () {}
    }
    return o
  }

  elegir(o) {
    const s = this.state
    const F = this.fuente()
    const n = Object.assign({ cur: s.cur, rd: s.rd, cd: s.cd }, o)
    // «Cliente» no puede estar en filas y columnas a la vez: la otra dimensión vuelve a su valor de partida.
    if (n.rd === 'firma' && n.cd === 'firma') {
      if (o.rd === 'firma') n.cd = 'custodio'
      else n.rd = 'clase'
    }
    if (!F.tiene(n.rd, n.cd)) return
    this.setState(Object.assign(n, this.seleccionInicial(F, n), { dr: false }))
  }
  setRd(k) {
    this.elegir({ rd: k })
  }
  setCd(k) {
    this.elegir({ cd: k })
  }
  renderVals() {
    const F = this.fuente()
    const s = this.state,
      self = this,
      P = F.periodo(s.per),
      E = P.hasta,
      cur = s.cur,
      usd = cur === 'USD',
      dec = usd ? 2 : 1,
      unit = F.unidad(cur),
      mode = s.mode
    const cubo = F.cuboDe(cur, s.rd, s.cd),
      T = cubo.porCorte[E],
      V = cubo.vars[P.id],
      ex = s.extra,
      MT = F.metricas(cur, E)
    const corrida = E === F.corte ? ' · corrida ' + F.runId : ''
    const res = F.resumenCorte(cur, E)
    const nombreAlc = this.props.nombreAlcance || ''
    const when = P.cuando
    const varTxt = (x) => (x === null ? RAYA : porcentaje(x, 1, true))
    const negCls = (x) => (x !== null && numero(x, 1).charAt(0) === '−' ? 'neg' : '')
    const fv = (m, x) => {
      if (mode === 'val') return numero(m.v, dec)
      if (mode === 'pct') return porcentaje(m.p, 1)
      return varTxt(x)
    }
    const fn = (x) => (mode === 'var' ? negCls(x) : '')
    const nC = cubo.cols.length
    const rows = cubo.filas.map(function (f, ri) {
      const sel = f.k === s.sr
      const cells = cubo.cols.map(function (c, ci) {
        const m = T.celdas[ri][ci],
          x = V.celdas[ri][ci]
        return {
          txt: fv(m, x),
          neg: fn(x),
          cls: sel && s.sc === c.k ? 'cell-sel' : '',
          title: f.corto + ' · ' + c.l,
          hasBar: false,
          bw: 0,
          pick: function () {
            self.setState({ sr: f.k, sc: c.k })
          },
        }
      })
      const tf = T.filas[ri],
        xf = V.filas[ri]
      cells.push({
        txt: fv(tf, xf),
        neg: fn(xf),
        cls: sel && s.sc === 'total' ? 'cell-sel' : '',
        title: f.corto + ' · Total',
        hasBar: mode !== 'var',
        bw: tf.p ?? '0',
        pick: function () {
          self.setState({ sr: f.k, sc: 'total' })
        },
      })
      const rest = [
        { txt: porcentaje(tf.p, 1), neg: '' },
        { txt: varTxt(xf), neg: negCls(xf) },
      ]
      if (ex.indexOf('pos') >= 0) rest.push({ txt: numero(String(tf.n)), neg: '' })
      const durF = (MT.filas[s.rd] || [])[ri]
      if (ex.indexOf('dur') >= 0) rest.push({ txt: durF === null || durF === undefined ? RAYA : numero(durF, 1), neg: '' })
      return {
        l: f.l,
        cls: sel ? 'olap-sel' : '',
        cells: cells,
        rest: rest,
        pickRow: function () {
          self.setState({ sr: f.k, sc: 'total' })
        },
      }
    })
    const heads = cubo.cols
      .map(function (c) {
        return { l: c.l }
      })
      .concat([{ l: 'Total' }, { l: 'Peso en RF' }, { l: P.varEt }])
      .concat(
        ex.map(function (k) {
          return { l: XL[k] }
        }),
      )
    const gran = { v: T.gran, n: 0, p: '100' }
    const foot = cubo.cols
      .map(function (c, ci) {
        return { txt: fv(T.cols[ci], V.cols[ci]), neg: fn(V.cols[ci]) }
      })
      .concat([
        { txt: fv(gran, V.gran), neg: fn(V.gran) },
        { txt: '100 %', neg: '' },
        { txt: varTxt(V.gran), neg: negCls(V.gran) },
      ])
    if (ex.indexOf('pos') >= 0) foot.push({ txt: numero(String(MT.n)), neg: '' })
    if (ex.indexOf('dur') >= 0) foot.push({ txt: MT.dur === null ? RAYA : numero(MT.dur, 1), neg: '' })
    // celda seleccionada
    let ri = cubo.filas.findIndex(function (f) {
      return f.k === s.sr
    })
    if (ri < 0) ri = 0
    const row = cubo.filas[ri]
    let ci = cubo.cols.findIndex(function (c) {
      return c.k === s.sc
    })
    if (ci < 0) ci = nC // total
    const celda = ci < nC ? T.celdas[ri][ci] : T.filas[ri]
    const xSel = ci < nC ? V.celdas[ri][ci] : V.filas[ri]
    const det = cubo.detalle[E][ri][ci]
    const colLbl = ci < nC ? cubo.cols[ci].l : 'Total'
    const n = celda.n || 0
    const comp = det ? det.comp : []
    const compTtl = F.universo
      ? s.rd === 'clase' || s.rd === 'instrumento'
        ? 'Qué la compone, por cliente'
        : 'Qué la compone, por tipo'
      : s.rd === 'clase'
        ? 'Qué la compone, por familia'
        : 'Qué la compone, por tipo'
    const asof = E === F.corte ? "run_id = '" + F.runId + "'" : "as_of = '" + E + "'"
    const sql =
      'select ' +
      COLSQL[s.cd] +
      ', sum(value_base)\nfrom snapshot.position\nwhere ' +
      asof +
      "\n  and asset_class = 'RF' and base_currency = '" +
      cur +
      "' and " +
      row.sqlw +
      '\ngroup by ' +
      COLSQL[s.cd]
    const sd = {
      name: row.corto + ' · ' + colLbl,
      val: numero(celda.v, dec),
      valCap: unit + ' · ' + diaAnio(E) + corrida,
      pct: det ? porcentaje(det.pRow, 1) : RAYA,
      pctCap: 'de ' + row.corto,
      var: varTxt(xSel),
      varNeg: negCls(xSel),
      varCap: 'frente al ' + P.ref,
      compTtl: compTtl,
      comp: comp.map(function (c, i) {
        return { l: c[0], w: c[1] ?? '0', v: porcentaje(c[1], 0), cls: 'f' + i }
      }),
      hasRecs: n > 0,
      recsLbl: 'Ver registros (' + n + (n === 1 ? ' línea)' : ' líneas)'),
      sql: sql,
    }
    let rc = {
      title: '',
      meta: '',
      n: '0',
      valK: '',
      val: '',
      cut: '',
      lines: [],
      hasMore: false,
      moreTxt: '',
      moreVal: '',
    }
    if (s.dr && n > 0 && det) {
      rc = {
        title: sd.name + ': ' + n + (n === 1 ? ' línea' : ' líneas'),
        meta: 'Corte ' + diaAnio(E) + ' · ' + unit,
        n: String(n),
        valK: 'Valor, ' + unit,
        val: sd.val,
        cut: diaTxt(E),
        lines: det.ids.map(function (id) {
          const p = F.posicionCubo(cur, id)
          return { inst: p.i, cli: p.c, val: numero(p.v[E], dec) }
        }),
        hasMore: !!det.resto,
        moreTxt: det.resto ? 'y ' + det.resto.n + (det.resto.n === 1 ? ' línea más' : ' líneas más') : '',
        moreVal: det.resto ? numero(det.resto.v, dec) : '',
      }
    }
    const dims = DIMS.map(function (d) {
      const on = d[0] === s.rd || d[0] === s.cd,
        suf = d[0] === s.rd ? 'filas' : d[0] === s.cd ? 'columnas' : ''
      if (d[2] === 'x') {
        // «Cliente» (firma): con todos los clientes va a filas o columnas; con uno elegido, vuelve al bosque.
        if (!F.universo)
          return {
            l: d[1],
            on: 'true',
            hasSuf: true,
            suf: nombreAlc,
            isTime: false,
            title: 'Ver todos los clientes',
            pick: function () {
              if (self.props.elegirAlcance) self.props.elegirAlcance('todas')
            },
          }
        return {
          l: d[1],
          on: String(on),
          hasSuf: on,
          suf: suf,
          isTime: false,
          title: s.rd === 'firma' ? 'Poner Cliente en columnas' : 'Poner Cliente en filas',
          pick: function () {
            if (s.rd === 'firma') self.setCd('firma')
            else self.setRd('firma')
          },
        }
      }
      return {
        l: d[1],
        on: String(on),
        hasSuf: on || d[2] === 't',
        suf: d[2] === 't' ? P.nombre : suf,
        isTime: d[2] === 't',
        title:
          d[2] === 'r'
            ? 'Poner ' + d[1] + ' en filas'
            : d[2] === 'c'
              ? 'Poner ' + d[1] + ' en columnas'
              : 'Elegir el período del cubo',
        pick: function () {
          if (d[2] === 'r') self.setRd(d[0])
          else if (d[2] === 'c') self.setCd(d[0])
          else self.setState({ dtOpen: !s.dtOpen, mn: false })
        },
      }
    })
    const addAll = ['pos', 'dur'],
      addOpts = addAll.filter(function (k) {
        return ex.indexOf(k) < 0
      })
    const rdL = DIMS.filter(function (d) {
        return d[0] === s.rd
      })[0][1],
      cdL = DIMS.filter(function (d) {
        return d[0] === s.cd
      })[0][1]
    const sub = SUB[s.rd]
    const top = res.custodioTop
    // Guardar / convertir en reporte: por configuración del cubo (cliente, moneda, filas, columnas y período).
    const cubeName =
      (s.rd === 'clase'
        ? 'Renta fija por ' + cdL.toLowerCase()
        : 'Renta fija por ' + rdL.toLowerCase() + ' y ' + cdL.toLowerCase()) +
      ' · ' +
      (F.universo ? 'todos los clientes' : nombreAlc) +
      ' · ' +
      cur +
      ' · ' +
      P.nombre.toLowerCase()
    const kCubo = claveCubo(F.alcance, cur, s.rd, s.cd, P.id)
    const guardado = (this.props.guardados || {})[kCubo]
    const reporte = (this.props.reportes || {})[kCubo]
    // Bajar del bosque a un cliente: la fila o la columna seleccionada es una firma.
    const firmaSel = F.universo
      ? s.rd === 'firma'
        ? row.k
        : s.cd === 'firma' && ci < nC
          ? cubo.cols[ci].k
          : null
      : null
    const firmaSelL = firmaSel ? (s.rd === 'firma' ? row.l : cubo.cols[ci].l) : ''
    return Object.assign(
      {
        headline:
          'La renta fija pesa ' +
          numero(res.rfPct ?? '0', 0) +
          ' % del total ' +
          when +
          ' y ' +
          top.nombre +
          ' custodia ' +
          numero(top.pct ?? '0', 0) +
          ' % de ella.',
        subline:
          'Punto de vista: corte ' +
          diaAnio(E) +
          ' · ' +
          (F.universo ? 'los 4 clientes' : nombreAlc) +
          ' · carteras en ' +
          cur +
          corrida +
          ' · variación frente al ' +
          P.ref +
          ' · valor al cierre de cada mes',
        curLbl: cur,
        curAria: 'Moneda base de las carteras: ' + cur + '. Cambiar a ' + (usd ? 'CLP' : 'USD'),
        toggleCur: function () {
          self.elegir({ cur: usd ? 'CLP' : 'USD' })
        },
        m: {
          val: String(mode === 'val'),
          pct: String(mode === 'pct'),
          var: String(mode === 'var'),
        },
        varBtn: P.varEt,
        setVal: function () {
          self.setState({ mode: 'val' })
        },
        setPct: function () {
          self.setState({ mode: 'pct' })
        },
        setVar: function () {
          self.setState({ mode: 'var' })
        },
        savedStr: String(!!guardado),
        saveLbl: guardado ? 'Cubo guardado' : 'Guardar cubo',
        repStr: String(!!reporte),
        repLbl: reporte ? 'Reporte en borrador' : 'Convertir en reporte',
        doSave: function () {
          if (guardado) return
          CUBOS_GUARDADOS.hacer(kCubo, { nombre: cubeName, en: Date.now() }, 'Cubo guardado: «' + cubeName + '»')
        },
        doRep: function () {
          if (reporte) return
          REPORTES_CUBO.hacer(kCubo, { nombre: cubeName, en: Date.now() }, 'Borrador de reporte creado con las cifras de este cubo', {
            detalle: cubeName,
          })
        },
        guardadoEn: guardado ? guardado.en : null,
        reporteEn: reporte ? reporte.en : null,
        firmaSelLbl: firmaSel ? 'Ver solo ' + firmaSelL : '',
        verFirma: function () {
          if (firmaSel && self.props.elegirAlcance) self.props.elegirAlcance(firmaSel)
        },
        dims: dims,
        rdLbl: rdL,
        cdLbl: cdL,
        crumb: s.rd === 'clase' ? 'Todas › Renta fija › nivel 2' : 'Todas › Renta fija',
        valTag: 'Valor, ' + unit,
        extraTags: ex.map(function (k) {
          return {
            l: XL[k],
            rm: function () {
              self.setState({
                extra: ex.filter(function (x) {
                  return x !== k
                }),
                mn: false,
              })
            },
          }
        }),
        canAdd: addOpts.length > 0,
        mnOpen: s.mn && addOpts.length > 0,
        mnStr: String(s.mn),
        toggleMn: function () {
          self.setState({ mn: !s.mn, dtOpen: false })
        },
        addOpts: addOpts.map(function (k) {
          return {
            l: XL[k],
            pick: function () {
              self.setState({ extra: ex.concat([k]), mn: false })
            },
          }
        }),
        gcls: 'og-' + nC + '-' + ex.length,
        rowHead: 'Renta fija › ' + sub,
        heads: heads,
        rows: rows,
        footL: 'Renta fija',
        foot: foot,
        sd: sd,
        clientLbl:
          s.rd === 'cliente'
            ? 'Volver a clase de activo'
            : F.universo && s.rd !== 'firma'
              ? 'Llevar cliente a filas'
              : 'Llevar familia a filas',
        toggleClient: function () {
          self.setRd(s.rd === 'cliente' ? 'clase' : F.universo && s.rd !== 'firma' ? 'firma' : 'cliente')
        },
        openRecs: function () {
          self.setState({ dr: true, full: false })
        },
        closeRecs: function () {
          self.setState({ dr: false, full: false })
        },
        toggleFull: function () {
          self.setState({ full: !s.full })
        },
        dr: !!s.dr && n > 0,
        fullCls: s.full ? 'full' : '',
        curCode: cur,
        rc: rc,
      },
      this.dtVals({
        label: P.nombre,
        title: 'Período del cubo',
        note: 'El valor es al cierre del período y la variación es contra su inicio.',
        custom: false,
        modes: false,
        cal: false,
        min: F.periodos[F.periodos.length - 1].desde,
        max: F.corte,
        presets: F.periodos.map(function (p) {
          return { id: p.id, name: p.nombre, range: p.rango }
        }),
      }),
    )
  }
}

export default Component
