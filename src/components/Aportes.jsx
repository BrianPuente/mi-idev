import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { fechaLarga, fechaRelativa } from '../lib/formato.js'
import { LIMITES, largo } from '../lib/validacion.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Alerta, Boton, Spinner } from './ui/index.jsx'
import { Comentario } from './Iconos.jsx'

const CAMPOS = 'id, contenido, created_at, user_id, perfiles(nombre)'

export default function Aportes({ idea }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const esAutorIdea = userId === idea.autor_id
  const [aportes, setAportes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [borrando, setBorrando] = useState(null)

  useEffect(() => {
    let ignorar = false
    supabase
      .from('aportes')
      .select(CAMPOS)
      .eq('idea_id', idea.id)
      .order('created_at')
      .then(({ data, error: err }) => {
        if (ignorar) return
        if (err) setError(mensajeError(err))
        else setAportes(data)
        setCargando(false)
      })
    return () => {
      ignorar = true
    }
  }, [idea.id, userId])

  const contenido = texto.trim()
  const n = largo(contenido)
  const valido = n >= 1 && n <= LIMITES.aporte

  async function enviar(e) {
    e?.preventDefault()
    if (!valido || enviando) return
    setEnviando(true)
    setError('')
    const { data, error: err } = await supabase
      .from('aportes')
      .insert({ idea_id: idea.id, contenido })
      .select(CAMPOS)
      .single()
    setEnviando(false)
    if (err) return setError(mensajeError(err))
    setAportes((a) => [...a, data])
    setTexto('')
  }

  async function borrar(id) {
    if (!window.confirm('¿Borrar este aporte?')) return
    setBorrando(id)
    const { error: err } = await supabase.from('aportes').delete().eq('id', id)
    setBorrando(null)
    if (err) return setError(mensajeError(err))
    setAportes((a) => a.filter((x) => x.id !== id))
  }

  function alTeclear(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) enviar(e)
  }

  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Comentario className="size-5 text-violet-400" /> Aportes{' '}
        <span className="text-sm font-normal text-zinc-500">({aportes.length})</span>
      </h2>

      <Alerta tipo="error" className="mt-4">
        {error}
      </Alerta>

      {cargando ? (
        <div className="flex justify-center py-8 text-violet-400">
          <Spinner />
        </div>
      ) : aportes.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">Aún no hay aportes. ¡Sé el primero en sumar algo!</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {aportes.map((a) => {
            const nombre = a.perfiles?.nombre ?? 'Usuario'
            const puedeBorrar = userId && (a.user_id === userId || esAutorIdea)
            return (
              <li key={a.id} className="flex gap-3 rounded-2xl bg-zinc-900/60 p-4 ring-1 ring-zinc-800">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-violet-500 to-emerald-500 text-sm font-bold text-white uppercase">
                  {nombre.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                    <span className="font-medium text-zinc-200">{nombre}</span>
                    {a.user_id === idea.autor_id && (
                      <span className="rounded-full bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300 ring-1 ring-violet-500/30 ring-inset">
                        autor
                      </span>
                    )}
                    <time dateTime={a.created_at} title={fechaLarga(a.created_at)}>
                      {fechaRelativa(a.created_at)}
                    </time>
                    {puedeBorrar && (
                      <button
                        type="button"
                        onClick={() => borrar(a.id)}
                        disabled={borrando === a.id}
                        className="ml-auto text-zinc-500 hover:text-red-400 disabled:opacity-50"
                      >
                        {borrando === a.id ? 'Borrando…' : 'Borrar'}
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm break-words whitespace-pre-wrap text-zinc-300">{a.contenido}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {userId ? (
        <form onSubmit={enviar} className="mt-5">
          <label htmlFor="nuevo-aporte" className="sr-only">
            Escribe un aporte
          </label>
          <textarea
            id="nuevo-aporte"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={alTeclear}
            rows={3}
            maxLength={LIMITES.aporte}
            placeholder="Suma una mejora, una duda o una forma de ayudar…"
            className="block w-full resize-y rounded-xl bg-zinc-900/80 px-3.5 py-2.5 text-base text-zinc-100 ring-1 ring-zinc-800 ring-inset placeholder:text-zinc-500 focus:ring-2 focus:ring-violet-500 focus:outline-none sm:text-sm"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-500">
              {n} / {LIMITES.aporte} · Ctrl/⌘ + Enter para enviar
            </span>
            <Boton type="submit" cargando={enviando} disabled={!valido} className="py-2">
              Aportar
            </Boton>
          </div>
        </form>
      ) : (
        <p className="mt-5 rounded-xl bg-zinc-900/60 p-4 text-sm text-zinc-400 ring-1 ring-zinc-800">
          <Link
            to={`/login?next=${encodeURIComponent(`/idea/${idea.id}`)}`}
            className="font-medium text-violet-400 hover:text-violet-300"
          >
            Inicia sesión
          </Link>{' '}
          para aportar a esta idea.
        </p>
      )}
    </section>
  )
}
