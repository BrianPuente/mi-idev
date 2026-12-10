import { useState } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { validarGithubUrl } from '../lib/validacion.js'
import { Alerta, Boton, Campo, Tarjeta } from './ui/index.jsx'

export default function PanelAutor({ idea, onActualizada }) {
  const navigate = useNavigate()
  const [github, setGithub] = useState(idea.github_url ?? '')
  const [ocupado, setOcupado] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const errorGithub = validarGithubUrl(github)
  const githubCambio = github.trim() !== (idea.github_url ?? '')

  async function actualizar(cambios, clave, mensaje) {
    setOcupado(clave)
    setError('')
    setOk('')
    const { error: err } = await supabase.from('ideas').update(cambios).eq('id', idea.id)
    setOcupado('')
    if (err) return setError(mensajeError(err))
    setOk(mensaje)
    onActualizada?.()
  }

  async function eliminar() {
    if (!window.confirm('¿Eliminar esta idea para siempre? Se borran su certificado, votos, aportes y equipo.')) return
    setOcupado('eliminar')
    const { error: err } = await supabase.from('ideas').delete().eq('id', idea.id)
    if (err) {
      setOcupado('')
      return setError(mensajeError(err))
    }
    navigate('/mis-ideas', { replace: true })
  }

  return (
    <Tarjeta>
      <h3 className="font-semibold">Ajustes del autor</h3>
      <div className="mt-3 space-y-2">
        <Alerta tipo="error">{error}</Alerta>
        <Alerta tipo="exito">{ok}</Alerta>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="text-sm">
          <p className="text-zinc-200">{idea.es_publica ? '🌐 Pública' : '🔒 Privada'}</p>
          <p className="text-xs text-zinc-500">
            {idea.es_publica ? 'Visible en el feed.' : 'Solo tú y tu equipo.'}
          </p>
        </div>
        <Boton
          variante="secundario"
          className="py-2"
          cargando={ocupado === 'visibilidad'}
          onClick={() =>
            actualizar(
              { es_publica: !idea.es_publica },
              'visibilidad',
              idea.es_publica ? 'Ahora la idea es privada.' : '¡Publicada en el feed!',
            )
          }
        >
          {idea.es_publica ? 'Hacer privada' : 'Publicar'}
        </Boton>
      </div>

      <form
        className="mt-5 border-t border-zinc-800 pt-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (errorGithub || !githubCambio) return
          actualizar({ github_url: github.trim() || null }, 'github', 'Link de GitHub guardado.')
        }}
      >
        <Campo
          label="GitHub"
          type="url"
          value={github}
          onChange={(e) => setGithub(e.target.value)}
          placeholder="https://github.com/usuario/repo"
          error={github.trim() ? errorGithub : ''}
        />
        <Boton
          type="submit"
          variante="secundario"
          className="mt-2 w-full py-2"
          disabled={!!errorGithub || !githubCambio}
          cargando={ocupado === 'github'}
        >
          Guardar GitHub
        </Boton>
      </form>

      <div className="mt-5 border-t border-zinc-800 pt-4">
        <Boton variante="peligro" className="w-full py-2" cargando={ocupado === 'eliminar'} onClick={eliminar}>
          Eliminar idea
        </Boton>
        <p className="mt-2 text-xs text-zinc-500">El título, la descripción y el certificado no se pueden editar.</p>
      </div>
    </Tarjeta>
  )
}
