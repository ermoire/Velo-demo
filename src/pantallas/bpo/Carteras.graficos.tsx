// Gráficos de «Carteras» (BPO), con la misma geometría que Carteras.dc.html: línea acumulada frente al benchmark,
// barras mensuales con la marca del benchmark y patrimonio con aportes netos. Los números solo dan coordenadas:
// las cifras que se leen llegan ya formateadas desde los datos.
import { numero, porcentaje } from '@/varenne/formato'

const n = (x: string | null | undefined) => (x === null || x === undefined ? 0 : Number(x))
const f1 = (x: number) => x.toFixed(1)

function marcas(lo: number, hi: number, quiero: number): { st: number; v: number[] } {
  const crudo = (hi - lo) / quiero
  const pasos = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000, 100000]
  const st = pasos.find((p) => p >= crudo) ?? pasos[pasos.length - 1]!
  const a = Math.floor(lo / st) * st
  const v: number[] = []
  for (let x = a; x <= hi + st * 0.001; x += st) v.push(Math.round(x / st) * st)
  return { st, v }
}
const etq = (v: number, st: number) => numero(String(v), st < 1 ? 1 : 0)

/** Rentabilidad acumulada (base 100) de la cartera y del benchmark; `acA`/`acB` en %, `xl` etiquetas del eje. */
export function LineaAcumulada({ acA, acB, xl, aria }: { acA: string[]; acB: string[]; xl: string[]; aria: string }) {
  const W = 760, H = 290, L = 46, R = 110, T = 14, B = 30
  const cnt = acA.length
  const pw = W - L - R, ph = H - T - B
  const va = acA.map((c) => 100 + n(c)), vb = acB.map((c) => 100 + n(c))
  let lo = Math.min(...va, ...vb), hi = Math.max(...va, ...vb)
  const pad = Math.max((hi - lo) * 0.12, 0.3)
  lo -= pad
  hi += pad
  const tk = marcas(lo, hi, 4)
  lo = Math.min(lo, tk.v[0] ?? lo)
  hi = Math.max(hi, tk.v[tk.v.length - 1] ?? hi)
  const X = (i: number) => L + (cnt === 1 ? 0 : (i * pw) / (cnt - 1))
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * ph
  const xs = va.map((_, i) => X(i)), ya = va.map(Y), yb = vb.map(Y)
  const ruta = (ys: number[]) => ys.map((y, i) => `${i ? 'L' : 'M'}${f1(xs[i]!)} ${f1(y)}`).join(' ')
  const q = (a: number, b: number) => `${f1(a)} ${f1(b)}`
  let pos = '', ng = ''
  for (let i = 0; i < cnt - 1; i++) {
    const x0 = xs[i]!, x1 = xs[i + 1]!, a0 = ya[i]!, a1 = ya[i + 1]!, b0 = yb[i]!, b1 = yb[i + 1]!
    const d0 = b0 - a0, d1 = b1 - a1
    if (d0 >= 0 && d1 >= 0) pos += `M${q(x0, a0)}L${q(x1, a1)}L${q(x1, b1)}L${q(x0, b0)}Z`
    else if (d0 <= 0 && d1 <= 0) ng += `M${q(x0, a0)}L${q(x1, a1)}L${q(x1, b1)}L${q(x0, b0)}Z`
    else {
      const t = d0 / (d0 - d1), xc = x0 + (x1 - x0) * t, yc = a0 + (a1 - a0) * t
      if (d0 > 0) {
        pos += `M${q(x0, a0)}L${q(xc, yc)}L${q(x0, b0)}Z`
        ng += `M${q(xc, yc)}L${q(x1, a1)}L${q(x1, b1)}Z`
      } else {
        ng += `M${q(x0, a0)}L${q(xc, yc)}L${q(x0, b0)}Z`
        pos += `M${q(xc, yc)}L${q(x1, a1)}L${q(x1, b1)}Z`
      }
    }
  }
  const yt = tk.v.filter((v) => v >= lo && v <= hi)
  const paso = Math.max(1, Math.ceil(cnt / 9))
  const xt: number[] = []
  for (let i = 0; i < cnt; i += paso) xt.push(i)
  if ((cnt - 1) % paso !== 0 && cnt - 1 - Math.floor((cnt - 1) / paso) * paso > paso / 2) xt.push(cnt - 1)
  const bw = cnt > 1 ? pw / (cnt - 1) : pw
  const ea = ya[cnt - 1] ?? 0, eb = yb[cnt - 1] ?? 0, ex = xs[cnt - 1] ?? 0
  let tA = ea + 4, tB = eb + 4
  if (Math.abs(tA - tB) < 17) {
    const mid = (tA + tB) / 2, up = tA <= tB
    tA = up ? mid - 9 : mid + 9
    tB = up ? mid + 9 : mid - 9
  }
  const ultA = acA[cnt - 1] ?? '0', ultB = acB[cnt - 1] ?? '0'
  return (
    <svg className="ca-ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
      {yt.map((v) => (
        <g key={v}>
          <line className="gr" x1={L} y1={f1(Y(v))} x2={W - R + 10} y2={f1(Y(v))} />
          <text x={L - 6} y={f1(Y(v))} dy="4" textAnchor="end">
            {etq(v, tk.st)}
          </text>
        </g>
      ))}
      <path className="ar-p" d={pos} />
      <path className="ar-n" d={ng} />
      <path className="pb" d={ruta(yb)} />
      <path className="pa" d={ruta(ya)} />
      <circle cx={f1(ex)} cy={f1(ea)} r="4.5" style={{ fill: 'var(--accent)' }} />
      <circle cx={f1(ex)} cy={f1(eb)} r="3.5" fill="#6B6B70" />
      <text className="lbA" x={f1(ex + 10)} y={f1(tA)}>
        Cartera {porcentaje(ultA, 2, true)}
      </text>
      <text className="lbB" x={f1(ex + 10)} y={f1(tB)}>
        Benchmark {porcentaje(ultB, 2, true)}
      </text>
      {xt.map((i) => (
        <text key={i} x={f1(xs[i]!)} y={H - 8} textAnchor="middle">
          {xl[i]}
        </text>
      ))}
      {xs.map((x, i) => (
        <rect key={i} className="hit" x={f1(x - bw / 2)} y={T} width={f1(bw)} height={ph}>
          <title>{`${xl[i] ?? ''} · cartera ${porcentaje(acA[i] ?? '0', 2, true)} · benchmark ${porcentaje(acB[i] ?? '0', 2, true)}`}</title>
        </rect>
      ))}
    </svg>
  )
}

/** TWR mensual de la cartera (barras) con la marca del benchmark del mes; `dentro` oscurece los meses del período. */
export function BarrasMensuales({ barras }: { barras: { etiqueta: string; tip: string; pct: string | null; ref: string | null; dentro: boolean }[] }) {
  const W = 720, H = 230, L = 40, R = 8, T = 18, B = 26
  const cnt = barras.length
  const pw = W - L - R, ph = H - T - B, slot = pw / Math.max(cnt, 1), bw = Math.min(30, slot * 0.64)
  let mx = 0.2, mn = -0.2
  for (const b of barras) {
    mx = Math.max(mx, n(b.pct), n(b.ref))
    mn = Math.min(mn, n(b.pct), n(b.ref))
  }
  const tk = marcas(mn, mx, 4)
  const top = Math.max(tk.v[tk.v.length - 1] ?? mx, mx), bot = Math.min(tk.v[0] ?? mn, mn)
  const Y = (v: number) => T + ((top - v) / (top - bot)) * ph
  const y0 = Y(0)
  return (
    <svg className="ca-ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rentabilidad mensual de la cartera frente al benchmark">
      {tk.v.map((v) => (
        <g key={v}>
          <line className={`gr ${v === 0 ? 'z' : ''}`} x1={L} y1={f1(Y(v))} x2={W - R} y2={f1(Y(v))} />
          <text x={L - 6} y={f1(Y(v))} dy="4" textAnchor="end">
            {etq(v, tk.st)}
          </text>
        </g>
      ))}
      {barras.map((b, i) => {
        const cx = L + slot * (i + 0.5)
        const v = n(b.pct), yy = Y(v), h = Math.max(Math.abs(yy - y0), 1)
        const cls = v < 0 ? 'neg' : b.dentro ? 'in' : 'out'
        return (
          <g key={b.tip}>
            {b.pct === null ? null : (
              <rect className={`bar ${cls}`} x={f1(cx - bw / 2)} y={f1(v >= 0 ? yy : y0)} width={f1(bw)} height={f1(h)} rx="3">
                <title>{b.tip}</title>
              </rect>
            )}
            {b.ref === null ? null : <rect className="bm" x={f1(cx - bw / 2 - 3)} y={f1(Y(n(b.ref)) - 1)} width={f1(bw + 6)} height="2" />}
            {b.pct === null || cnt > 14 ? null : (
              <text className="vl" x={f1(cx)} y={f1(v >= 0 ? yy - 5 : yy + 13)} textAnchor="middle">
                {numero(b.pct, 1, true)}
              </text>
            )}
            <text x={f1(cx)} y={H - 8} textAnchor="middle">
              {b.etiqueta}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Patrimonio al cierre de cada mes (área) y aporte neto del mes (barras), en millones. */
export function PatrimonioAportes({ meses }: { meses: { etiqueta: string; tip: string; patrimonio: number; flujo: number | null; dentro: boolean }[] }) {
  const W = 720, L = 56, R = 10, T = 12, hA = 130, gap = 26, hF = 58, H = 262
  const cnt = meses.length
  const pw = W - L - R, slot = pw / Math.max(cnt, 1)
  const vals = meses.map((m) => m.patrimonio)
  let lo = Math.min(...vals), hi = Math.max(...vals)
  const pad = (hi - lo) * 0.18 || hi * 0.02 || 1
  lo -= pad
  hi += pad
  const tk = marcas(lo, hi, 3)
  lo = Math.min(lo, tk.v[0] ?? lo)
  hi = Math.max(hi, tk.v[tk.v.length - 1] ?? hi)
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * hA
  const X = (i: number) => L + slot * (i + 0.5)
  const ln = vals.map((v, i) => `${i ? 'L' : 'M'}${f1(X(i))} ${f1(Y(v))}`).join(' ')
  const area = cnt ? `${ln} L${f1(X(cnt - 1))} ${T + hA} L${f1(X(0))} ${T + hA} Z` : ''
  const mf = Math.max(...meses.map((m) => Math.abs(m.flujo ?? 0)), 0) || 1
  const yF0 = T + hA + gap + hF / 2
  const pasoX = cnt <= 14 ? 1 : 3
  return (
    <svg className="ca-ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Patrimonio mensual y aportes netos">
      {tk.v
        .filter((v) => v >= lo && v <= hi)
        .map((v) => (
          <g key={v}>
            <line className="gr" x1={L} y1={f1(Y(v))} x2={W - R} y2={f1(Y(v))} />
            <text x={L - 6} y={f1(Y(v))} dy="4" textAnchor="end">
              {numero(String(v), 0)}
            </text>
          </g>
        ))}
      <path className="ar" d={area} />
      <path className="ln" d={ln} />
      {meses.map((m, i) => (
        <g key={m.tip}>
          <circle className={`dot ${m.dentro ? 'in' : 'out'}`} cx={f1(X(i))} cy={f1(Y(m.patrimonio))} r="3.6" />
          <rect className="hit" x={f1(X(i) - slot / 2)} y="10" width={f1(slot)} height="132">
            <title>{m.tip}</title>
          </rect>
        </g>
      ))}
      <line className="gr z" x1={L} y1={f1(yF0)} x2={W - R} y2={f1(yF0)} />
      <text x={L - 6} y={f1(yF0)} dy="4" textAnchor="end">
        0
      </text>
      {meses.map((m, i) => {
        const fl = m.flujo ?? 0
        const h = (Math.abs(fl) / mf) * (hF / 2 - 4)
        return (
          <rect
            key={`b${m.tip}`}
            className={`bar ${fl < 0 ? 'neg' : m.dentro ? 'in' : 'out'}`}
            x={f1(X(i) - Math.min(slot * 0.32, 14))}
            y={f1(fl >= 0 ? yF0 - h : yF0)}
            width={f1(Math.min(slot * 0.64, 28))}
            height={f1(Math.max(h, fl ? 1 : 0))}
            rx="2"
          >
            <title>{m.tip}</title>
          </rect>
        )
      })}
      {meses.map((m, i) =>
        i % pasoX === 0 ? (
          <text key={`x${m.tip}`} x={f1(X(i))} y={H - 8} textAnchor="middle">
            {m.etiqueta}
          </text>
        ) : null,
      )}
    </svg>
  )
}
