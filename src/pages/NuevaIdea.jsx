import { useState } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { LIMITES, largo, limpiarTitulo, validarIdea } from '../lib/validacion.js'
import { useCategorias } from '../hooks/useCategorias.js'
import { Alerta, Boton, Campo } from '../components/ui/index.jsx'
import Chips from '../components/Chips.jsx'
import { Candado, Globo, Sello } from '../components/Iconos.jsx'

const VISIBILIDADES = [
  {
    valor: false,
    titulo: 'Privada',
    descripcion: 'Solo tú y quienes invites por link o QR.',
    icono: Candado,
    color: 'text-amber-400',
  },
  {
    valor: true,
    titulo: 'Pública',
    descripcion: 'Aparece en el feed: la comunidad puede votar y aportar.',
    icono: Globo,
    color: 'text-emerald-400',
  },
]

export default function NuevaIdea() {
  const navigate = useNavigate()
  const { categorias } = useCategorias()
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [github, setGithub] = useState('')
  const [seleccion, setSeleccion] = useState([])
  const [esPublica, setEsPublica] = useState(false)
  const [intentado, setIntentado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const errores = validarIdea({ titulo, descripcion, github_url: github, categorias: seleccion })
  const mostrar = (campo) => (intentado ? errores[campo] : undefined)

  async function enviar(e) {
    e.preventDefault()
    setIntentado(true)
    setError('')
    if (Object.keys(errores).length > 0) return
    setEnviando(true)
    const { data, error: err } = await supabase
      .rpc('crear_idea', {
        p_titulo: limpiarTitulo(titulo),
        p_descripcion: descripcion.trim(),
        p_github_url: github.trim() || null,
        p_es_publica: esPublica,
        p_categorias: seleccion,
      })
      .single()
    if (err) {
      setError(mensajeError(err))
      setEnviando(false)
      return
    }
    navigate(`/idea/${data.id}`, { state: { creada: true } })
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold sm:text-3xl">Registrar una idea</h1>
      <p className="mt-1 text-zinc-400">Descríbela bien: el título y la descripción quedan sellados.</p>

      <form onSubmit={enviar} className="mt-8 space-y-6" noValidate>
        <Alerta tipo="error">{error}</Alerta>

        <Campo
          label="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value.replace(/[\r\n]+/g, ' '))}
          maxLength={LIMITES.titulo.max}
          placeholder="Ej: App para dividir gastos entre amigos con IA"
          error={mostrar('titulo')}
          ayuda={`${largo(titulo)} / ${LIMITES.titulo.max}`}
        />

        <Campo
          label="Descripción"
          multilinea
          rows={7}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="¿Qué problema resuelve? ¿Cómo funciona? ¿Para quién es?"
          error={mostrar('descripcion')}
          ayuda={`${largo(descripcion)} / ${LIMITES.descripcion.max}`}
        />

        <Campo
          label="Repositorio en GitHub (opcional)"
          type="url"
          inputMode="url"
          value={github}
          onChange={(e) => setGithub(e.target.value)}
          placeholder="https://github.com/usuario/repo"
          error={mostrar('github_url')}
        />

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-sm font-medium text-zinc-300">Categorías</span>
            <span className="text-xs text-zinc-500">
              {seleccion.length} / {LIMITES.categorias}
            </span>
          </div>
          <Chips
            opciones={categorias.map((c) => ({ valor: c.slug, etiqueta: c.nombre }))}
            seleccion={seleccion}
            onCambio={setSeleccion}
            max={LIMITES.categorias}
          />
          {mostrar('categorias') && <p className="mt-1.5 text-xs text-red-400">{errores.categorias}</p>}
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-zinc-300">Visibilidad</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {VISIBILIDADES.map((v) => {
              const activa = esPublica === v.valor
              const Icono = v.icono
              return (
                <label
                  key={v.titulo}
                  className={`flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition has-focus-visible:ring-2 has-focus-visible:ring-violet-500 ${
                    activa ? 'bg-violet-500/10 ring-violet-500' : 'bg-zinc-900/60 ring-zinc-800 hover:ring-zinc-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="visibilidad"
                    className="sr-only"
                    checked={activa}
                    onChange={() => setEsPublica(v.valor)}
                  />
                  <Icono className={`mt-0.5 size-5 shrink-0 ${v.color}`} />
                  <span>
                    <span className="block font-semibold text-white">{v.titulo}</span>
                    <span className="mt-0.5 block text-sm text-zinc-400">{v.descripcion}</span>
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex gap-3 rounded-xl bg-emerald-500/5 p-4 text-sm text-zinc-300 ring-1 ring-inset ring-emerald-500/20">
          <Sello className="mt-0.5 size-5 shrink-0 text-emerald-400" />
          <p>
            Al registrarla, el servidor sella la fecha y calcula un hash SHA-256 del título y la descripción. Ese
            es tu certificado de autoría: después no podrás editarlos.
          </p>
        </div>

        <Boton type="submit" cargando={enviando} className="w-full sm:w-auto">
          Registrar idea
        </Boton>
      </form>
    </div>
  )
}
