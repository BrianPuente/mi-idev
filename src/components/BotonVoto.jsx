import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Voto } from './Iconos.jsx'

export default function BotonVoto({ idea }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [votado, setVotado] = useState(false)
  const [cuenta, setCuenta] = useState(idea.votos_count ?? 0)
  const [error, setError] = useState('')
  const ocupado = useRef(false)

  // ¿Ya voté?
  useEffect(() => {
    if (!userId) return
    let ignorar = false
    supabase
      .from('votos')
      .select('idea_id')
      .eq('idea_id', idea.id)
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!ignorar) setVotado(!!data)
      })
    return () => {
      ignorar = true
    }
  }, [idea.id, userId])

  async function reconciliar() {
    const { count } = await supabase
      .from('votos')
      .select('*', { count: 'exact', head: true })
      .eq('idea_id', idea.id)
    if (typeof count === 'number') setCuenta(count)
  }

  async function alternar() {
    if (ocupado.current) return
    ocupado.current = true
    setError('')
    const antes = { votado, cuenta }
    // Optimista
    setVotado(!votado)
    setCuenta(cuenta + (votado ? -1 : 1))

    const { error: err } = votado
      ? await supabase.from('votos').delete().eq('idea_id', idea.id).eq('user_id', userId)
      : await supabase.from('votos').insert({ idea_id: idea.id })

    // 23505 = ya había votado (otra pestaña): no es error
    if (err && err.code !== '23505') {
      setVotado(antes.votado)
      setCuenta(antes.cuenta)
      setError('No se pudo registrar el voto.')
    }
    await reconciliar()
    ocupado.current = false
  }

  const clase = `flex w-16 shrink-0 flex-col items-center rounded-2xl px-3 py-2.5 ring-1 transition ${
    votado
      ? 'bg-violet-600 text-white ring-violet-500 shadow-lg shadow-violet-900/40'
      : 'bg-zinc-900 text-zinc-300 ring-zinc-800 hover:text-white hover:ring-violet-500/50'
  }`
  const contenido = (
    <>
      <Voto className="size-6" />
      <span className="text-lg leading-none font-bold tabular-nums">{cuenta}</span>
    </>
  )

  if (!userId) {
    return (
      <Link
        to={`/login?next=${encodeURIComponent(`/idea/${idea.id}`)}`}
        className={clase}
        title="Inicia sesión para votar"
        aria-label={`Votar (${cuenta} votos). Inicia sesión para votar`}
      >
        {contenido}
      </Link>
    )
  }

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={alternar}
        className={clase}
        aria-pressed={votado}
        title={votado ? 'Quitar voto' : 'Votar'}
        aria-label={`${votado ? 'Quitar voto' : 'Votar'} (${cuenta} votos)`}
      >
        {contenido}
      </button>
      {error && <span className="mt-1 max-w-20 text-center text-[11px] text-red-400">{error}</span>}
    </div>
  )
}
