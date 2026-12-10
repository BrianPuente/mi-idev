import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useNombreDisponible, normalizarNombre } from '../hooks/useNombreDisponible.js'
import { mensajeError } from '../lib/errores.js'
import { rutaSegura } from '../lib/rutas.js'
import { Alerta, Boton, Campo, CargandoPagina, Tarjeta } from '../components/ui/index.jsx'
import { EncabezadoAuth } from './Login.jsx'

export default function Registro() {
  const { user, cargando, registrarse } = useAuth()
  const [params] = useSearchParams()
  const next = rutaSegura(params.get('next'))
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const estadoNombre = useNombreDisponible(nombre)
  const limpio = normalizarNombre(nombre)

  if (cargando) return <CargandoPagina />
  if (user) return <Navigate to={next} replace />

  if (confirmar) {
    return (
      <div className="mx-auto max-w-sm py-4">
        <EncabezadoAuth titulo="Revisa tu correo" />
        <Tarjeta className="text-center text-sm text-zinc-300">
          Te enviamos un enlace a <strong className="text-white">{email.trim()}</strong>. Ábrelo para confirmar tu
          cuenta y luego{' '}
          <Link to="/login" className="font-medium text-violet-400 hover:text-violet-300">
            inicia sesión
          </Link>
          .
        </Tarjeta>
      </div>
    )
  }

  async function enviar(e) {
    e.preventDefault()
    setError('')
    if (limpio.length < 2) return setError('El nombre debe tener al menos 2 caracteres.')
    if (limpio.length > 60) return setError('El nombre puede tener como máximo 60 caracteres.')
    if (estadoNombre === 'en-uso') return setError('Ese nombre ya está en uso.')
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.')
    setEnviando(true)
    try {
      const { necesitaConfirmar } = await registrarse(limpio, email, password)
      if (necesitaConfirmar) {
        setConfirmar(true)
        setEnviando(false)
      }
    } catch (err) {
      setError(mensajeError(err))
      setEnviando(false)
    }
  }

  const mensajesNombre = {
    inactivo: { ayuda: 'Mínimo 2 caracteres. Así te verá la comunidad.' },
    comprobando: { ayuda: 'Comprobando…' },
    disponible: { exito: `✓ «${limpio}» está disponible` },
    'en-uso': { error: '✗ Ese nombre ya está en uso' },
    error: { ayuda: 'No pudimos comprobar el nombre ahora.' },
  }[estadoNombre]

  const sufijo = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''

  return (
    <div className="mx-auto max-w-sm py-4">
      <EncabezadoAuth titulo="Crea tu cuenta" subtitulo="Registra tus ideas con sello de autoría." />
      <form onSubmit={enviar} className="space-y-4">
        <Alerta tipo="error">{error}</Alerta>
        <Campo
          label="Nombre visible"
          autoComplete="nickname"
          required
          maxLength={60}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Ana Dev"
          {...mensajesNombre}
        />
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
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          ayuda="Mínimo 6 caracteres."
        />
        <Boton type="submit" cargando={enviando} disabled={estadoNombre === 'en-uso'} className="w-full">
          Crear cuenta
        </Boton>
      </form>
      <p className="mt-6 text-center text-sm text-zinc-400">
        ¿Ya tienes cuenta?{' '}
        <Link to={`/login${sufijo}`} className="font-medium text-violet-400 hover:text-violet-300">
          Entrar
        </Link>
      </p>
    </div>
  )
}
