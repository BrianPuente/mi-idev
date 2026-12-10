import IdeaCard from './IdeaCard.jsx'
import { Alerta, Boton } from './ui/index.jsx'

function Esqueleto() {
  return (
    <div className="animate-pulse rounded-2xl bg-zinc-900/60 p-5 ring-1 ring-zinc-800">
      <div className="flex gap-1.5">
        <div className="h-5 w-16 rounded-full bg-zinc-800" />
        <div className="h-5 w-12 rounded-full bg-zinc-800" />
      </div>
      <div className="mt-4 h-5 w-3/4 rounded bg-zinc-800" />
      <div className="mt-3 space-y-2">
        <div className="h-3 rounded bg-zinc-800/70" />
        <div className="h-3 rounded bg-zinc-800/70" />
        <div className="h-3 w-2/3 rounded bg-zinc-800/70" />
      </div>
      <div className="mt-6 h-3 w-1/2 rounded bg-zinc-800/70" />
    </div>
  )
}

export default function ListaIdeas({
  ideas,
  cargando,
  error,
  vacio,
  hayMas = false,
  cargandoMas = false,
  onCargarMas,
  esColaboracion = false,
}) {
  if (error) return <Alerta tipo="error">{error}</Alerta>

  if (cargando) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Esqueleto key={i} />
        ))}
      </div>
    )
  }

  if (!ideas.length) return vacio

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ideas.map((idea) => (
          <IdeaCard key={idea.id} idea={idea} colaboras={esColaboracion} />
        ))}
      </div>
      {hayMas && (
        <div className="mt-8 flex justify-center">
          <Boton variante="secundario" cargando={cargandoMas} onClick={onCargarMas}>
            Cargar más
          </Boton>
        </div>
      )}
    </div>
  )
}
