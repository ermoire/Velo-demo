import { Suspense, useEffect } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import { pantallasBpo, pantallasCliente, type Pantalla } from './rutas'
import Franja from './comp/Franja'
import Aviso from './comp/Aviso'
import { useAcciones } from './comp/useAcciones'

function Indice() {
  useEffect(() => {
    document.title = 'varenne · Velo · prototipo'
  }, [])
  const lista = (titulo: string, items: Pantalla[]) => (
    <section aria-labelledby={`h-${items[0].lado}`}>
      <h2 id={`h-${items[0].lado}`}>
        {titulo} · {items.length}
      </h2>
      <ol>
        {items.map((p) => (
          <li key={p.ruta}>
            <Link to={p.ruta}>
              <span>{p.titulo}</span>
              <code>{p.ruta}</code>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
  return (
    <main className="indice">
      <h1>varenne · prototipo navegable (Velo)</h1>
      <p className="nota">
        40 pantallas con datos de ejemplo de la firma ficticia «Quillay Patrimonial». Sin base de
        datos, sin login real, sin backend.
      </p>
      <div className="cols">
        {lista('Cliente', pantallasCliente)}
        {lista('Equipo BPO', pantallasBpo)}
      </div>
    </main>
  )
}

function Pagina({ p }: { p: Pantalla }) {
  useEffect(() => {
    document.title = `${p.titulo} · varenne prototipo`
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
      <Franja />
      <Aviso />
    </>
  )
}
