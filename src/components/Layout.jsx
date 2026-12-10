import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { claseBoton } from './ui/index.jsx'
import { Cerrar, Logo, Mas, Menu, Salir } from './Iconos.jsx'

function claseNav({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
  }`
}

function Avatar({ nombre }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-violet-500 to-emerald-500 text-sm font-bold text-white uppercase">
      {(nombre || '?').charAt(0)}
    </span>
  )
}

export function LogoMarca() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-violet-600 text-white">
        <Logo className="size-5" />
      </span>
      <span className="text-lg">
        Mi <span className="text-violet-400">idev</span>
      </span>
    </Link>
  )
}

export default function Layout() {
  const { user, nombreVisible, cerrarSesion } = useAuth()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Cierra el menú móvil al navegar
  useEffect(() => {
    setMenuAbierto(false)
  }, [location.pathname])

  async function salir() {
    await cerrarSesion()
    navigate('/')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
          <LogoMarca />

          <nav className="hidden items-center gap-1 sm:flex">
            <NavLink to="/" end className={claseNav}>
              Feed
            </NavLink>
            {user && (
              <NavLink to="/mis-ideas" className={claseNav}>
                Mis ideas
              </NavLink>
            )}
          </nav>

          <div className="ml-auto hidden items-center gap-3 sm:flex">
            {user ? (
              <>
                <Link to="/nueva" className={claseBoton('primario', 'py-2')}>
                  <Mas className="size-4" /> Nueva idea
                </Link>
                <Avatar nombre={nombreVisible} />
                <span className="max-w-32 truncate text-sm text-zinc-300">{nombreVisible}</span>
                <button
                  type="button"
                  onClick={salir}
                  className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <Salir className="size-5" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={claseBoton('fantasma', 'py-2')}>
                  Entrar
                </Link>
                <Link to="/registro" className={claseBoton('primario', 'py-2')}>
                  Crear cuenta
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuAbierto((v) => !v)}
            className="ml-auto rounded-lg p-2 text-zinc-300 hover:bg-zinc-800 sm:hidden"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
          >
            {menuAbierto ? <Cerrar className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        {menuAbierto && (
          <div className="border-t border-zinc-800 px-4 py-3 sm:hidden">
            <nav className="flex flex-col gap-1">
              <NavLink to="/" end className={claseNav}>
                Feed
              </NavLink>
              {user && (
                <NavLink to="/mis-ideas" className={claseNav}>
                  Mis ideas
                </NavLink>
              )}
            </nav>
            <div className="mt-3 border-t border-zinc-800 pt-3">
              {user ? (
                <div className="flex flex-col gap-3">
                  <Link to="/nueva" className={claseBoton('primario')}>
                    <Mas className="size-4" /> Nueva idea
                  </Link>
                  <div className="flex items-center gap-3">
                    <Avatar nombre={nombreVisible} />
                    <span className="min-w-0 flex-1 truncate text-sm text-zinc-300">{nombreVisible}</span>
                    <button
                      type="button"
                      onClick={salir}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                      <Salir className="size-4" /> Salir
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className={claseBoton('secundario')}>
                    Entrar
                  </Link>
                  <Link to="/registro" className={claseBoton('primario')}>
                    Crear cuenta
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="py-8 text-center text-xs text-zinc-600">Mi idev · tus ideas, con sello de autoría</footer>
    </div>
  )
}
