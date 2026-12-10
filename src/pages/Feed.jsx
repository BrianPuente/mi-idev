import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { filtroBusqueda } from '../lib/busqueda.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCategorias } from '../hooks/useCategorias.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { Boton, Pestanas, Vacio, claseBoton } from '../components/ui/index.jsx'
import Chips from '../components/Chips.jsx'
import ListaIdeas from '../components/ListaIdeas.jsx'
import { Buscar, Globo, Sello, Usuarios } from '../components/Iconos.jsx'

const TAM_PAGINA = 12

export function Hero() {
  const puntos = [
    { icono: Sello, texto: 'Sello de autoría con hash SHA-256' },
    { icono: Usuarios, texto: 'Comparte en privado por link o QR' },
    { icono: Globo, texto: 'Publica y recibe aportes y votos' },
  ]
  return (
    <section className="mb-10 rounded-3xl bg-linear-to-br from-violet-600/20 via-zinc-900/60 to-emerald-600/10 p-6 ring-1 ring-violet-500/20 sm:p-10">
      <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
        Registra tus ideas antes de que alguien más las tenga.
      </h1>
      <p className="mt-4 max-w-2xl text-zinc-400">
        ¿Miedo a que te roben la idea? Mi idev la sella con fecha y un hash SHA-256 verificable por cualquiera.
        Compártela en privado por QR o publícala para recibir votos y aportes.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {puntos.map(({ icono: Icono, texto }) => (
          <li key={texto} className="flex items-center gap-2 text-sm text-zinc-300">
            <Icono className="size-5 shrink-0 text-violet-400" />
            {texto}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/registro" className={claseBoton('primario')}>
          Crear cuenta gratis
        </Link>
        <Link to="/login" className={claseBoton('fantasma', 'ring-1 ring-inset ring-zinc-700')}>
          Ya tengo cuenta
        </Link>
      </div>
    </section>
  )
}

export default function Feed() {
  const { user, cargando: cargandoSesion } = useAuth()
  const { categorias } = useCategorias()
  const [params, setParams] = useSearchParams()

  const orden = params.get('orden') === 'recientes' ? 'recientes' : 'votados'
  const catParam = params.get('cat') ?? ''
  const cats = catParam ? catParam.split(',').filter(Boolean) : []
  const q = params.get('q') ?? ''
  const hayFiltros = cats.length > 0 || q.trim() !== ''

  const [texto, setTexto] = useState(q)
  const debounced = useDebounce(texto, 300)
  const [estado, setEstado] = useState({ ideas: [], cargando: true, error: '', hayMas: false })
  const [cargandoMas, setCargandoMas] = useState(false)
  const peticion = useRef(0)

  function actualizar(cambios) {
    setParams(
      (actual) => {
        const nuevo = new URLSearchParams(actual)
        for (const [clave, valor] of Object.entries(cambios)) {
          if (valor) nuevo.set(clave, valor)
          else nuevo.delete(clave)
        }
        return nuevo
      },
      { replace: true },
    )
  }

  // Búsqueda con debounce → URL
  useEffect(() => {
    const limpio = debounced.trim()
    if (limpio === (params.get('q') ?? '')) return
    actualizar({ q: limpio })
  }, [debounced])

  const consultar = useCallback(
    (desde) => {
      let consulta = supabase.from('ideas_resumen').select('*').eq('es_publica', true)
      const lista = catParam ? catParam.split(',').filter(Boolean) : []
      if (lista.length) consulta = consulta.overlaps('categorias', lista)
      const filtro = filtroBusqueda(q)
      if (filtro) consulta = consulta.or(filtro)
      if (orden === 'recientes') {
        consulta = consulta.order('created_at', { ascending: false })
      } else {
        consulta = consulta.order('votos_count', { ascending: false }).order('created_at', { ascending: false })
      }
      return consulta.order('id').range(desde, desde + TAM_PAGINA - 1)
    },
    [catParam, q, orden],
  )

  // Primera página cada vez que cambian los filtros
  useEffect(() => {
    if (cargandoSesion) return
    const id = ++peticion.current
    setEstado((e) => ({ ...e, cargando: true, error: '' }))
    consultar(0).then(({ data, error }) => {
      if (id !== peticion.current) return
      if (error) setEstado({ ideas: [], cargando: false, error: mensajeError(error), hayMas: false })
      else setEstado({ ideas: data, cargando: false, error: '', hayMas: data.length === TAM_PAGINA })
    })
  }, [consultar, cargandoSesion])

  async function cargarMas() {
    const id = peticion.current
    setCargandoMas(true)
    const { data, error } = await consultar(estado.ideas.length)
    setCargandoMas(false)
    if (id !== peticion.current) return
    if (error) return setEstado((e) => ({ ...e, error: mensajeError(error) }))
    setEstado((e) => {
      const vistos = new Set(e.ideas.map((i) => i.id))
      return {
        ...e,
        ideas: [...e.ideas, ...data.filter((i) => !vistos.has(i.id))],
        hayMas: data.length === TAM_PAGINA,
      }
    })
  }

  function limpiarFiltros() {
    setTexto('')
    actualizar({ q: '', cat: '' })
  }

  const vacio = hayFiltros ? (
    <Vacio titulo="Ninguna idea coincide" accion={<Boton variante="secundario" onClick={limpiarFiltros}>Limpiar filtros</Boton>}>
      Prueba con otras palabras o categorías.
    </Vacio>
  ) : (
    <Vacio
      titulo="Todavía no hay ideas públicas"
      accion={
        <Link to={user ? '/nueva' : '/registro'} className={claseBoton('primario')}>
          Registrar la primera
        </Link>
      }
    >
      Sé la primera persona en compartir una idea con la comunidad.
    </Vacio>
  )

  return (
    <div>
      {!cargandoSesion && !user && <Hero />}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold sm:text-2xl">Ideas de la comunidad</h2>
        <Pestanas
          opciones={[
            { valor: 'votados', etiqueta: 'Más votadas' },
            { valor: 'recientes', etiqueta: 'Recientes' },
          ]}
          valor={orden}
          onCambio={(v) => actualizar({ orden: v === 'recientes' ? 'recientes' : '' })}
        />
      </div>

      <div className="relative mt-5">
        <Buscar className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar ideas por título o descripción…"
          aria-label="Buscar ideas"
          className="block w-full rounded-xl bg-zinc-900/80 py-2.5 pr-3.5 pl-10 text-base text-zinc-100 ring-1 ring-zinc-800 ring-inset placeholder:text-zinc-500 focus:ring-2 focus:ring-violet-500 focus:outline-none sm:text-sm"
        />
      </div>

      <div className="mt-4">
        <Chips
          opciones={categorias.map((c) => ({ valor: c.slug, etiqueta: c.nombre }))}
          seleccion={cats}
          onCambio={(nuevas) => actualizar({ cat: nuevas.join(',') })}
          todas="Todas"
          desplazable
        />
      </div>

      <div className="mt-6">
        <ListaIdeas
          ideas={estado.ideas}
          cargando={estado.cargando}
          error={estado.error}
          vacio={vacio}
          hayMas={estado.hayMas}
          cargandoMas={cargandoMas}
          onCargarMas={cargarMas}
        />
      </div>
    </div>
  )
}
