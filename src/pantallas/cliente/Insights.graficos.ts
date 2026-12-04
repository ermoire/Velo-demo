// Geometría de los gráficos de Insights. Convierte strings decimales a posiciones en pantalla (píxeles).
// Es solo presentación: ningún importe sale de aquí ni se muestra, y nada se suma ni se pondera.
export interface Escala {
  x: (i: number) => number
  y: (v: string) => number
  yCero: number
}

export function crearEscala(valores: string[], ancho: [number, number], alto: [number, number], conCero = false): Escala {
  const ns = valores.map(Number)
  const min = conCero ? Math.min(0, ...ns) : Math.min(...ns)
  const max = conCero ? Math.max(0, ...ns) : Math.max(...ns)
  const rango = max - min || 1
  const [x0, x1] = ancho
  const [yTop, yBot] = alto
  const n = Math.max(1, valores.length - 1)
  const y = (v: string) => yBot - ((Number(v) - min) / rango) * (yBot - yTop)
  return { x: (i) => x0 + (i * (x1 - x0)) / n, y, yCero: y('0') }
}

export const puntos = (xs: string[], e: Escala): string => xs.map((v, i) => `${e.x(i).toFixed(1)},${e.y(v).toFixed(1)}`).join(' ')
