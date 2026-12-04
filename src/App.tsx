import { Suspense, useEffect } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import { pantallasBpo, pantallasCliente, type Pantalla } from './rutas'
import Aviso from './comp/Aviso'
import Asistente from './comp/Asistente'
import { useAcciones } from './comp/useAcciones'

const entradas = [
  {
    to: '/cliente/login',
    titulo: 'Cliente',
    texto: 'Tu patrimonio, tus carteras y tus mensajes en un solo lugar.',
    img: 'portada-cliente.jpg',
  },
  {
    to: '/bpo/login',
    titulo: 'Equipo',
    texto: 'Cierre del día, conciliación y operación de todas las cuentas.',
    img: 'portada-equipo.jpg',
  },
]

function Indice() {
  useEffect(() => {
    document.title = 'Varenne · instancia de demo'
  }, [])
  const base = import.meta.env.BASE_URL
  return (
    <div
      className="indice-fondo"
      style={{ '--grano': `url(${base}recursos/grano.png)` } as React.CSSProperties}
    >
      <main className="indice">
        <img className="indice-logo" src={`${base}recursos/wordmark-negro.svg`} alt="varenne" />
        <h1>Varenne instancia de demo</h1>
        <div className="entradas">
          {entradas.map((e, i) => (
            <Link
              key={e.to}
              className="tarjeta"
              to={e.to}
              target="_blank"
              rel="noopener"
              style={{ '--i': i } as React.CSSProperties}
            >
              <span className="tarjeta-img">
                <img src={`${base}recursos/${e.img}`} alt="" loading="lazy" />
              </span>
              <span className="tarjeta-pie">
                <span>
                  <strong>{e.titulo}</strong>
                  <small>{e.texto}</small>
                </span>
                <i aria-hidden="true">→</i>
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}

function Pagina({ p }: { p: Pantalla }) {
  useEffect(() => {
    document.title = `${p.titulo} · varenne`
    window.scrollTo(0, 0)
  }, [p])
  return <p.Componente />
}

// Los enlaces de las pantallas son <a href="/cliente/…"> normales: se navegan sin recargar.
function useEnlacesInternos() {
  const navegar = useNavigate()
  useEffect(() => {
    const alClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const href = a.getAttribute('href') ?? ''
      if (!/^\/(cliente|bpo)\//.test(href) && href !== '/') return
      e.preventDefault()
      navegar(href)
    }
    document.addEventListener('click', alClic)
    return () => document.removeEventListener('click', alClic)
  }, [navegar])
}

export default function App() {
  useEnlacesInternos()
  useAcciones()
  return (
    <>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Indice />} />
          {[...pantallasCliente, ...pantallasBpo].map((p) => (
            <Route key={p.ruta} path={p.ruta} element={<Pagina p={p} />} />
          ))}
          <Route path="*" element={<Indice />} />
        </Routes>
      </Suspense>
      <Aviso />
      <Asistente />
    </>
  )
}
