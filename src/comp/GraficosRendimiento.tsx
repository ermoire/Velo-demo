// Gráficos de rendimiento compartidos por la Cartola del cliente y la Cartola 360 del equipo: atribución por clase,
// caída desde el máximo, liquidez, flujos esperados y renta fija. Reciben cifras ya calculadas (strings decimales de
// src/datos/referencias); `Number()` solo lleva una cifra a píxeles, nada se suma ni se convierte aquí.
import { ETIQUETA_CLASE } from '@/varenne/lectura'
import { etiquetaMoneda, mesCorto, millones, monto, numero, porcentaje, signo } from '@/varenne/formato'
import type { ClaseRaiz } from '@/varenne/tipos'
import type { RentaFija } from '@/datos/referencias'

const px = (v: string): number => Number(v)
const f1 = (n: number): string => n.toFixed(1)
/** Cifra corta sin unidad: CLP en millones («1.234,5»), USD completo sin decimales («12.345»). */
const mm = (v: string, moneda: string): string => (moneda === 'CLP' ? millones(v, moneda).replace(/ MM .*$/, '') : numero(v, 0))
/** Unidad de la cifra corta. */
const unidad = (moneda: string): string => (moneda === 'CLP' ? 'MM CLP' : etiquetaMoneda(moneda))

/** Contribución de cada clase a la TWR del período, en puntos (positivas en tinta, negativas en rojo de estado). */
export function BarrasContribucion({ filas }: { filas: { clase: ClaseRaiz; puntos: string }[] }) {
  const max = Math.max(0.01, ...filas.map((f) => Math.abs(px(f.puntos))))
  const eje = 300
  const largo = 170
  const alto = filas.length * 30 + 4
  return (
    <svg viewBox={`0 0 560 ${alto}`} width="100%" role="img" aria-label="Contribución por clase de activo" style={{ display: 'block', overflow: 'visible' }}>
      {filas.map((f, i) => {
        const w = Math.max(2, (Math.abs(px(f.puntos)) / max) * largo)
        const neg = signo(f.puntos) < 0
        const y = 8 + i * 30
        return (
          <g key={f.clase}>
            <text x="0" y={y + 11} fontSize="12.5" fill="#0B0B0C">
              {ETIQUETA_CLASE[f.clase]}
            </text>
            <rect x={f1(neg ? eje - w : eje)} y={y} width={f1(w)} height="14" rx="3" fill={neg ? '#D92F38' : '#3E4E66'}>
              <title>{`${ETIQUETA_CLASE[f.clase]}: ${numero(f.puntos, 2, true)} puntos`}</title>
            </rect>
            <text x={f1(neg ? eje - w - 6 : eje + w + 6)} y={y + 11} textAnchor={neg ? 'end' : 'start'} fontSize="12" fill="#0B0B0C">
              {numero(f.puntos, 2, true)}
            </text>
          </g>
        )
      })}
      <line x1={eje} x2={eje} y1="2" y2={alto} stroke="#BDC1C6" />
    </svg>
  )
}

/** Caída desde el máximo previo, mes a mes (0 % arriba). */
export function CurvaCaida({ puntos }: { puntos: readonly { mes: string; pct: string }[] }) {
  const peor = Math.min(-0.5, ...puntos.map((p) => px(p.pct)))
  const escalon = peor > -2 ? 0.5 : peor > -5 ? 1 : 2
  const piso = Math.floor(peor / escalon) * escalon
  const y = (v: number) => 18 + (v / piso) * 92
  const x = (i: number) => 44 + (i * 368) / Math.max(1, puntos.length - 1)
  const marcas: number[] = []
  for (let v = 0; v >= piso; v -= escalon) marcas.push(Number(v.toFixed(2)))
  return (
    <svg viewBox="0 0 420 136" width="100%" role="img" aria-label="Caída desde el máximo, últimos doce meses" style={{ display: 'block', overflow: 'visible' }}>
      {marcas.map((m) => (
        <g key={m}>
          <line x1="44" x2="420" y1={f1(y(m))} y2={f1(y(m))} stroke="#E8EAED" />
          <text x="36" y={f1(y(m) + 4)} textAnchor="end" fontSize="11" fill="#6B6B70">
            {porcentaje(String(m), m === 0 ? 0 : escalon < 1 ? 1 : 0)}
          </text>
        </g>
      ))}
      <polyline points={puntos.map((p, i) => `${f1(x(i))},${f1(y(px(p.pct)))}`).join(' ')} fill="none" stroke="#D92F38" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <title>Caída desde el máximo</title>
      </polyline>
      {puntos.map((p, i) =>
        i === 0 || i === puntos.length - 1 ? (
          <text key={p.mes} x={f1(x(i))} y="134" textAnchor={i === 0 ? 'start' : 'end'} fontSize="11" fill="#6B6B70">
            {mesCorto(`${p.mes}-01`)}
          </text>
        ) : null,
      )}
    </svg>
  )
}

/** Peso del patrimonio según el plazo para convertirlo en caja. */
export function BarrasLiquidez({ plazos }: { plazos: readonly { plazo: string; peso: string }[] }) {
  const max = Math.max(1, ...plazos.map((p) => px(p.peso)))
  const paso = 412 / Math.max(1, plazos.length)
  return (
    <svg viewBox="0 0 420 152" width="100%" role="img" aria-label="Perfil de liquidez" style={{ display: 'block', overflow: 'visible' }}>
      <line x1="8" x2="420" y1="128" y2="128" stroke="#E8EAED" />
      {plazos.map((p, i) => {
        const h = Math.max(1, (Math.max(0, px(p.peso)) / max) * 110)
        const cx = 8 + paso * i + paso / 2
        return (
          <g key={p.plazo}>
            <rect x={f1(cx - paso * 0.32)} y={f1(128 - h)} width={f1(paso * 0.64)} height={f1(h)} rx="3" fill="#5A6B84">
              <title>{`${p.plazo}: ${porcentaje(p.peso, 1)}`}</title>
            </rect>
            <text x={f1(cx)} y={f1(124 - h)} textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
              {porcentaje(p.peso, 1)}
            </text>
            <text x={f1(cx)} y="146" textAnchor="middle" fontSize="11" fill="#6B6B70">
              {p.plazo}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

type MesFlujo = { mes: string; cupones: string; dividendos: string; vencimientos: string; total: string }

/** Cupones e intereses, dividendos y vencimientos de capital esperados en los próximos doce meses. */
export function FlujosEsperados({ meses, moneda }: { meses: readonly MesFlujo[]; moneda: string }) {
  const max = Math.max(1, ...meses.map((m) => px(m.total)))
  const paso = 640 / Math.max(1, meses.length)
  const capas = [
    { k: 'cupones', color: '#3E4E66', nombre: 'cupones e intereses' },
    { k: 'dividendos', color: '#8393AB', nombre: 'dividendos' },
    { k: 'vencimientos', color: '#212E42', nombre: 'vencimientos' },
  ] as const
  return (
    <>
      <svg viewBox="0 0 640 192" width="100%" role="img" aria-label="Flujo de caja esperado, próximos doce meses" style={{ display: 'block', overflow: 'visible' }}>
        <line x1="0" x2="640" y1="168" y2="168" stroke="#E8EAED" />
        {meses.map((m, i) => {
          let base = 168
          const x = paso * i + paso * 0.2
          return (
            <g key={m.mes}>
              {capas.map((c) => {
                const h = (px(m[c.k]) / max) * 140
                if (h <= 0) return null
                base -= h
                return (
                  <rect key={c.k} x={f1(x)} y={f1(base)} width={f1(paso * 0.6)} height={f1(Math.max(h, 1))} rx="2" fill={c.color}>
                    <title>{`${mesCorto(`${m.mes}-01`)}: ${c.nombre} ${moneda === 'CLP' ? millones(m[c.k], moneda) : `${monto(m[c.k], moneda)} ${etiquetaMoneda(moneda)}`}`}</title>
                  </rect>
                )
              })}
              {signo(m.total) > 0 ? (
                <text x={f1(x + paso * 0.3)} y={f1(base - 5)} textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                  {mm(m.total, moneda)}
                </text>
              ) : null}
              <text x={f1(x + paso * 0.3)} y="184" textAnchor="middle" fontSize="11" fill="#6B6B70">
                {mesCorto(`${m.mes}-01`).slice(0, 3)}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="x-lg">
        <span>
          <i style={{ background: '#3E4E66' }} />
          Cupones e intereses
        </span>
        <span>
          <i style={{ background: '#8393AB' }} />
          Dividendos
        </span>
        <span>
          <i style={{ background: '#212E42' }} />
          Vencimientos de capital
        </span>
      </div>
    </>
  )
}

const TONOS_CLASIF = ['#212E42', '#3E4E66', '#5A6B84', '#A9B5C8', '#CAD2DD']

/** Renta fija del alcance: TIR, duración, DV01, interés devengado, vencimientos por año y clasificación. */
export function RentaFijaBloque({ rf, moneda, corte }: { rf: RentaFija; moneda: string; corte: string }) {
  const max = Math.max(1, ...rf.vencimientos.map((v) => px(v.monto)))
  const paso = 452 / Math.max(1, rf.vencimientos.length)
  return (
    <>
      <div className="kp2 in">
        <div className="k2">
          <span className="l">TIR</span>
          <b className="num">{porcentaje(rf.tir, 2)}</b>
          <span className="s">nominal, ponderada por valor</span>
        </div>
        <div className="k2">
          <span className="l">Duración modificada</span>
          <b className="num">{numero(rf.duracion, 1)}</b>
          <span className="s">años, ponderada por valor</span>
        </div>
        <div className="k2">
          <span className="l">DV01</span>
          <b className="num">{mm(rf.dv01, moneda)}</b>
          <span className="s">{unidad(moneda)} por cada punto base</span>
        </div>
        <div className="k2">
          <span className="l">Interés devengado</span>
          <b className="num">{mm(rf.devengado, moneda)}</b>
          <span className="s">{`${unidad(moneda)} al ${corte}`}</span>
        </div>
      </div>
      <svg viewBox="0 0 460 150" width="100%" role="img" aria-label="Vencimientos de renta fija por año" style={{ display: 'block', overflow: 'visible' }}>
        <line x1="8" x2="460" y1="128" y2="128" stroke="#E8EAED" />
        {rf.vencimientos.map((v, i) => {
          const h = Math.max(1, (px(v.monto) / max) * 110)
          const cx = 8 + paso * i + paso / 2
          return (
            <g key={v.anio}>
              <rect x={f1(cx - paso * 0.3)} y={f1(128 - h)} width={f1(paso * 0.6)} height={f1(h)} rx="3" fill="#3E4E66">
                <title>{`${v.anio === 'Fondos' ? 'Fondos sin vencimiento' : v.anio}: ${mm(v.monto, moneda)} ${unidad(moneda)}`}</title>
              </rect>
              <text x={f1(cx)} y={f1(124 - h)} textAnchor="middle" fontSize="10.5" fill="#0B0B0C">
                {mm(v.monto, moneda)}
              </text>
              <text x={f1(cx)} y="145" textAnchor="middle" fontSize="11" fill="#6B6B70">
                {v.anio}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="sp">
        <div className="sp-h">
          <b>Por clasificación de riesgo</b>
        </div>
        <div style={{ display: 'flex', gap: 2, height: 14 }} role="img" aria-label={rf.clasificacion.map((c) => `${c.etiqueta} ${c.peso} %`).join(', ')}>
          {rf.clasificacion.map((c, i) => (
            <i key={c.etiqueta} title={`${c.etiqueta}: ${porcentaje(c.peso, 1)}`} style={{ flex: `${c.peso} 1 0`, minWidth: 2, borderRadius: 3, background: TONOS_CLASIF[i % TONOS_CLASIF.length] }} />
          ))}
        </div>
        <div className="x-lg">
          {rf.clasificacion.map((c, i) => (
            <span key={c.etiqueta}>
              <i style={{ background: TONOS_CLASIF[i % TONOS_CLASIF.length] }} />
              {c.etiqueta} {porcentaje(c.peso, 1)}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
