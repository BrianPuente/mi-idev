import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Alerta, Tarjeta } from './ui/index.jsx'
import { Usuarios } from './Iconos.jsx'

function Persona({ nombre, etiqueta, accion }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-violet-500 to-emerald-500 text-sm font-bold text-white uppercase">
        {(nombre || '?').charAt(0)}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">{nombre}</span>
      {etiqueta}
      {accion}
    </li>
  )
}

export default function Colaboradores({ idea }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const navigate = useNavigate()
  const esAutor = userId === idea.autor_id
  const [lista, setLista] = useState([])
  const [cargado, setCargado] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignorar = false
    supabase
      .from('colaboradores')
      .select('user_id, created_at, perfiles(nombre)')
      .eq('idea_id', idea.id)
      .order('created_at')
      .then(({ data, error: err }) => {
        if (ignorar) return
        if (err) setError(mensajeError(err))
        else setLista(data)
        setCargado(true)
      })
    return () => {
      ignorar = true
    }
  }, [idea.id, userId])

  const soyColaborador = lista.some((c) => c.user_id === userId)
  if (!cargado || (!esAutor && !soyColaborador)) return null

  async function quitar(uid, nombre) {
    const yo = uid === userId
    const pregunta = yo ? '¿Salir del equipo de esta idea?' : `¿Quitar a ${nombre} del equipo?`
    if (!window.confirm(pregunta)) return
    const { error: err } = await supabase.from('colaboradores').delete().eq('idea_id', idea.id).eq('user_id', uid)
    if (err) return setError(mensajeError(err))
    if (yo) navigate('/mis-ideas?tab=colaboro')
    else setLista((l) => l.filter((c) => c.user_id !== uid))
  }

  const etiqueta = (texto) => (
    <span className="rounded-full bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300 ring-1 ring-violet-500/30 ring-inset">
      {texto}
    </span>
  )

  return (
    <Tarjeta>
      <h3 className="flex items-center gap-2 font-semibold">
        <Usuarios className="size-5 text-violet-400" /> Equipo{' '}
        <span className="text-sm font-normal text-zinc-500">({lista.length + 1})</span>
      </h3>
      <Alerta tipo="error" className="mt-3">
        {error}
      </Alerta>
      <ul className="mt-2 divide-y divide-zinc-800">
        <Persona nombre={idea.autor_nombre} etiqueta={etiqueta(esAutor ? 'autor · tú' : 'autor')} />
        {lista.map((c) => {
          const nombre = c.perfiles?.nombre ?? 'Usuario'
          const yo = c.user_id === userId
          return (
            <Persona
              key={c.user_id}
              nombre={nombre}
              etiqueta={yo ? etiqueta('tú') : null}
              accion={
                esAutor || yo ? (
                  <button
                    type="button"
                    onClick={() => quitar(c.user_id, nombre)}
                    className="text-xs text-zinc-500 hover:text-red-400"
                  >
                    {yo ? 'Salir' : 'Quitar'}
                  </button>
                ) : null
              }
            />
          )
        })}
      </ul>
      {lista.length === 0 && (
        <p className="mt-2 text-xs text-zinc-500">Aún no hay colaboradores. Comparte el link o el QR.</p>
      )}
    </Tarjeta>
  )
}
