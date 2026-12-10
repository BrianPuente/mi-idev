import { useCategorias } from '../hooks/useCategorias.js'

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
