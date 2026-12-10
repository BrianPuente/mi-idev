import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { CargandoPagina, Tarjeta } from '../components/ui/index.jsx'

export default function Unirse() {
  const { codigo } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const iniciado = useRef(false) // StrictMode ejecuta los efectos dos veces en desarrollo

  useEffect(() => {
    if (iniciado.current) return
    iniciado.current = true
    supabase.rpc('unirse_con_codigo', { codigo }).then(({ data, error: err }) => {
      if (err) setError(mensajeError(err))
      else navigate(`/idea/${data}`, { replace: true, state: { unido: true } })
    })
  }, [codigo, navigate])

  if (!error) return <CargandoPagina />

  return (
    <div className="mx-auto max-w-md py-10">
      <Tarjeta className="text-center">
        <p className="text-4xl">🔗</p>
        <h1 className="mt-3 text-xl font-bold">No pudimos unirte</h1>
        <p className="mt-2 text-sm text-zinc-400">{error}</p>
        <p className="mt-1 text-xs text-zinc-500">Pide al autor un link o QR nuevo.</p>
        <Link to="/" className="mt-5 inline-block font-medium text-violet-400 hover:text-violet-300">
          ← Volver al feed
        </Link>
      </Tarjeta>
    </div>
  )
}
