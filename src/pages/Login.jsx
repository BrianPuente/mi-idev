import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { mensajeError } from '../lib/errores.js'
import { rutaSegura } from '../lib/rutas.js'
import { Alerta, Boton, Campo, CargandoPagina } from '../components/ui/index.jsx'
import { Logo } from '../components/Iconos.jsx'

export function EncabezadoAuth({ titulo, subtitulo }) {
  return (
    <div className="mb-8 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-900/30">
        <Logo className="size-7" />
      </span>
      <h1 className="mt-4 text-2xl font-bold">{titulo}</h1>
      {subtitulo && <p className="mt-1 text-sm text-zinc-400">{subtitulo}</p>}
    </div>
  )
}

export default function Login() {
  const { user, cargando, iniciarSesion } = useAuth()
  const [params] = useSearchParams()
  const next = rutaSegura(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  if (cargando) return <CargandoPagina />
  if (user) return <Navigate to={next} replace />

  async function enviar(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await iniciarSesion(email, password)
    } catch (err) {
      setError(mensajeError(err))
      setEnviando(false)
    }
  }

  const sufijo = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''

  return (
    <div className="mx-auto max-w-sm py-4">
      <EncabezadoAuth titulo="Bienvenido de vuelta" subtitulo="Entra para registrar y compartir tus ideas." />
      <form onSubmit={enviar} className="space-y-4">
        <Alerta tipo="error">{error}</Alerta>
        <Campo
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
        />
        <Campo
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Boton type="submit" cargando={enviando} className="w-full">
          Entrar
        </Boton>
      </form>
      <p className="mt-6 text-center text-sm text-zinc-400">
        ¿No tienes cuenta?{' '}
        <Link to={`/registro${sufijo}`} className="font-medium text-violet-400 hover:text-violet-300">
          Crear cuenta
        </Link>
      </p>
    </div>
  )
}
