import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { fechaLarga, fechaRelativa } from '../lib/formato.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Alerta, CargandoPagina } from '../components/ui/index.jsx'
import Certificado from '../components/Certificado.jsx'
import BotonVoto from '../components/BotonVoto.jsx'
import Aportes from '../components/Aportes.jsx'
import InvitarPanel from '../components/InvitarPanel.jsx'
import Colaboradores from '../components/Colaboradores.jsx'
import PanelAutor from '../components/PanelAutor.jsx'
import { InsigniasCategorias, InsigniaVisibilidad } from '../components/IdeaCard.jsx'
import { Github } from '../components/Iconos.jsx'

// key={id} → al cambiar de idea se reinicia todo el estado
export default function IdeaDetalleRuta() {
  const { id } = useParams()
  return <IdeaDetalle key={id} id={id} />
}

function IdeaDetalle({ id }) {
  const { user, cargando: cargandoSesion } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [aviso] = useState(() => location.state ?? {})
  const [estado, setEstado] = useState({ cargando: true, idea: null, error: '' })
  const [version, setVersion] = useState(0)
  const userId = user?.id ?? null

  // Limpia el state (creada / unido) del historial para que no reaparezca al recargar
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])

  // Espera la sesión: con sesión se ven las privadas propias o compartidas
  useEffect(() => {
    if (cargandoSesion) return
    let ignorar = false
    supabase
      .from('ideas_resumen')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (ignorar) return
        if (error && error.code !== '22P02') setEstado({ cargando: false, idea: null, error: mensajeError(error) })
        else setEstado({ cargando: false, idea: data ?? null, error: '' })
      })
    return () => {
      ignorar = true
    }
  }, [id, cargandoSesion, userId, version])

  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  if (estado.cargando) return <CargandoPagina />
  if (estado.error) return <Alerta tipo="error">{estado.error}</Alerta>
  if (!estado.idea) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold">Idea no encontrada</h1>
        <p className="mt-2 text-zinc-400">No existe, fue eliminada o es privada y no tienes acceso.</p>
        <Link to="/" className="mt-6 inline-block font-medium text-violet-400 hover:text-violet-300">
          ← Volver al feed
        </Link>
      </div>
    )
  }

  const idea = estado.idea
  const esAutor = userId === idea.autor_id

  return (
    <div className="space-y-6">
      {aviso.creada && (
        <>
          <Alerta tipo="exito">
            <strong>¡Idea registrada!</strong> El servidor selló la fecha y calculó su hash. Este es tu certificado
            de autoría.
          </Alerta>
          <Certificado idea={idea} destacado />
        </>
      )}
      {aviso.unido && !esAutor && (
        <Alerta tipo="exito">
          <strong>¡Listo!</strong> Ahora colaboras en «{idea.titulo}».
        </Alerta>
      )}

      <div className={userId ? 'grid gap-8 lg:grid-cols-[1fr_20rem]' : ''}>
        <article className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <InsigniaVisibilidad publica={idea.es_publica} />
            <InsigniasCategorias categorias={idea.categorias} />
          </div>

          <div className="mt-4 flex items-start gap-4">
            <BotonVoto idea={idea} />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight break-words sm:text-3xl">{idea.titulo}</h1>
              <p className="mt-2 text-sm text-zinc-500">
                por <span className="text-zinc-300">{idea.autor_nombre}</span>
                {esAutor && ' (tú)'} ·{' '}
                <time dateTime={idea.created_at} title={fechaLarga(idea.created_at)}>
                  {fechaRelativa(idea.created_at)}
                </time>
              </p>
            </div>
          </div>

          <div className="mt-6 leading-relaxed break-words whitespace-pre-wrap text-zinc-300">{idea.descripcion}</div>

          {idea.github_url && (
            <a
              href={idea.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-3.5 py-2 text-sm text-zinc-200 ring-1 ring-zinc-800 hover:ring-violet-500/50"
            >
              <Github className="size-4" /> Ver en GitHub
            </a>
          )}

          {!aviso.creada && <Certificado idea={idea} className="mt-8" />}

          <Aportes idea={idea} />
        </article>

        {userId && (
          <aside className="space-y-4">
            {esAutor && <InvitarPanel idea={idea} />}
            <Colaboradores idea={idea} />
            {esAutor && <PanelAutor idea={idea} onActualizada={recargar} />}
          </aside>
        )}
      </div>
    </div>
  )
}
