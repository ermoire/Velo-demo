// Login · línea de estado del cierre (panel de la foto). Sale de Quillay: el período en curso y el último
// cierre publicado. Mientras el snapshot del corte no esté publicado, el último publicado es el cierre anterior.
import { DATOS } from '@/varenne/lectura'

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

const mesDe = (iso: string): string => MESES[Number(iso.slice(5, 7)) - 1] ?? iso

export function estadoCierre(): string {
  const { cierres, periodo } = DATOS.firma
  const actual = mesDe(periodo)
  if (DATOS.snapshot.estado === 'published') return `Cierre de ${actual} publicado`
  const anterior = cierres.find((c) => c.slice(0, 7) < periodo)
  return anterior ? `Cierre de ${mesDe(anterior)} publicado · ${actual} en curso` : `Cierre de ${actual} en curso`
}
