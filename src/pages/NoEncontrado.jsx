import { Link } from 'react-router'

export default function NoEncontrado() {
  return (
    <div className="py-20 text-center">
      <p className="font-mono text-6xl font-bold text-violet-500/80">404</p>
      <h1 className="mt-4 text-2xl font-bold">Página no encontrada</h1>
      <p className="mt-2 text-zinc-400">La página que buscas no existe o fue movida.</p>
      <Link to="/" className="mt-6 inline-block font-medium text-violet-400 hover:text-violet-300">
        ← Volver al feed
      </Link>
    </div>
  )
}
