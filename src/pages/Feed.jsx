import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { claseBoton } from '../components/ui/index.jsx'
import { Globo, Sello, Usuarios } from '../components/Iconos.jsx'

export function Hero() {
  const puntos = [
    { icono: Sello, texto: 'Sello de autoría con hash SHA-256' },
    { icono: Usuarios, texto: 'Comparte en privado por link o QR' },
    { icono: Globo, texto: 'Publica y recibe aportes y votos' },
  ]
  return (
    <section className="mb-10 rounded-3xl bg-linear-to-br from-violet-600/20 via-zinc-900/60 to-emerald-600/10 p-6 ring-1 ring-violet-500/20 sm:p-10">
      <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
        Registra tus ideas antes de que alguien más las tenga.
      </h1>
      <p className="mt-4 max-w-2xl text-zinc-400">
        ¿Miedo a que te roben la idea? Mi idev la sella con fecha y un hash SHA-256 verificable por cualquiera.
        Compártela en privado por QR o publícala para recibir votos y aportes.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {puntos.map(({ icono: Icono, texto }) => (
          <li key={texto} className="flex items-center gap-2 text-sm text-zinc-300">
            <Icono className="size-5 shrink-0 text-violet-400" />
            {texto}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/registro" className={claseBoton('primario')}>
          Crear cuenta gratis
        </Link>
        <Link to="/login" className={claseBoton('fantasma', 'ring-1 ring-inset ring-zinc-700')}>
          Ya tengo cuenta
        </Link>
      </div>
    </section>
  )
}

export default function Feed() {
  const { user, cargando } = useAuth()
  return (
    <div>
      {!cargando && !user && <Hero />}
      <h2 className="text-xl font-semibold">Ideas de la comunidad</h2>
      <p className="mt-2 text-sm text-zinc-500">Muy pronto aquí verás las ideas públicas.</p>
    </div>
  )
}
