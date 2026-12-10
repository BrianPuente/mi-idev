import { Link } from 'react-router'
import { useCategorias } from '../hooks/useCategorias.js'
import { fechaLarga, fechaRelativa, plural } from '../lib/formato.js'
import { Comentario, Github, Voto } from './Iconos.jsx'

const TONOS = {
  emerald: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30',
  amber: 'bg-amber-500/10 text-amber-300 ring-amber-500/30',
  violet: 'bg-violet-500/10 text-violet-300 ring-violet-500/30',
  zinc: 'bg-zinc-800 text-zinc-300 ring-zinc-700',
}

export function Insignia({ tono = 'zinc', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONOS[tono]}`}
    >
      {children}
    </span>
  )
}

export function InsigniaVisibilidad({ publica }) {
  return publica ? <Insignia tono="emerald">🌐 Pública</Insignia> : <Insignia tono="amber">🔒 Privada</Insignia>
}

export function InsigniasCategorias({ categorias }) {
  const { nombreDe } = useCategorias()
  if (!categorias?.length) return null
  return categorias.map((c) => <Insignia key={c}>{nombreDe(c)}</Insignia>)
}

export default function IdeaCard({ idea, colaboras = false }) {
  return (
    <article className="relative flex flex-col rounded-2xl bg-zinc-900/60 p-5 ring-1 ring-zinc-800 transition hover:bg-zinc-900 hover:ring-violet-500/40">
      <div className="flex flex-wrap gap-1.5">
        {colaboras && <Insignia tono="violet">👥 Colaboras</Insignia>}
        <InsigniaVisibilidad publica={idea.es_publica} />
        <InsigniasCategorias categorias={idea.categorias} />
      </div>
      <h3 className="mt-3 text-lg leading-snug font-semibold break-words text-white">
        <Link to={`/idea/${idea.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus:outline-none">
          {idea.titulo}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm break-words text-zinc-400">{idea.descripcion}</p>
      <div className="mt-auto flex items-center gap-3 pt-4 text-xs text-zinc-500">
        <span className="min-w-0 truncate">
          <span className="text-zinc-300">{idea.autor_nombre}</span> ·{' '}
          <time dateTime={idea.created_at} title={fechaLarga(idea.created_at)}>
            {fechaRelativa(idea.created_at)}
          </time>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-3">
          {idea.github_url && (
            <a
              href={idea.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 text-zinc-500 hover:text-white"
              aria-label="Ver en GitHub"
            >
              <Github className="size-4" />
            </a>
          )}
          <span className="flex items-center gap-0.5" title={plural(idea.votos_count, 'voto')}>
            <Voto className="size-4" />
            {idea.votos_count}
          </span>
          <span className="flex items-center gap-1" title={plural(idea.aportes_count, 'aporte')}>
            <Comentario className="size-3.5" />
            {idea.aportes_count}
          </span>
        </span>
      </div>
    </article>
  )
}
