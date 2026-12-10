import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Pestanas, Vacio, claseBoton } from '../components/ui/index.jsx'
import ListaIdeas from '../components/ListaIdeas.jsx'
import { Mas } from '../components/Iconos.jsx'

export default function MisIdeas() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'colaboro' ? 'colaboro' : 'creadas'
  const [datos, setDatos] = useState({ cargando: true, error: '', creadas: [], colaboro: [] })

  useEffect(() => {
    let ignorar = false
    async function cargar() {
      const [creadas, colab] = await Promise.all([
        supabase.from('ideas_resumen').select('*').eq('autor_id', user.id).order('created_at', { ascending: false }),
        supabase.from('colaboradores').select('idea_id').eq('user_id', user.id),
      ])
      if (ignorar) return
      const error = creadas.error || colab.error
      if (error) return setDatos({ cargando: false, error: mensajeError(error), creadas: [], colaboro: [] })

      const ids = colab.data.map((c) => c.idea_id)
      let colaboro = []
      if (ids.length) {
        const res = await supabase
          .from('ideas_resumen')
          .select('*')
          .in('id', ids)
          .order('created_at', { ascending: false })
        if (ignorar) return
        if (res.error) return setDatos({ cargando: false, error: mensajeError(res.error), creadas: [], colaboro: [] })
        colaboro = res.data
      }
      setDatos({ cargando: false, error: '', creadas: creadas.data, colaboro })
    }
    cargar()
    return () => {
      ignorar = true
    }
  }, [user.id])

  const vacioCreadas = (
    <Vacio
      titulo="Aún no registras ideas"
      accion={
        <Link to="/nueva" className={claseBoton('primario')}>
          <Mas className="size-4" /> Registrar mi primera idea
        </Link>
      }
    >
      Registra una idea y obtén su certificado de autoría al instante.
    </Vacio>
  )

  const vacioColaboro = (
    <Vacio titulo="Todavía no colaboras en ninguna idea">
      Cuando alguien te comparta un link o QR de invitación, la idea aparecerá aquí.
    </Vacio>
  )

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl">Mis ideas</h1>
        <Pestanas
          opciones={[
            { valor: 'creadas', etiqueta: `Creadas (${datos.creadas.length})` },
            { valor: 'colaboro', etiqueta: `Colaboro (${datos.colaboro.length})` },
          ]}
          valor={tab}
          onCambio={(v) => setParams(v === 'colaboro' ? { tab: 'colaboro' } : {}, { replace: true })}
        />
      </div>
      <div className="mt-6">
        <ListaIdeas
          ideas={tab === 'creadas' ? datos.creadas : datos.colaboro}
          cargando={datos.cargando}
          error={datos.error}
          vacio={tab === 'creadas' ? vacioCreadas : vacioColaboro}
          esColaboracion={tab === 'colaboro'}
        />
      </div>
    </div>
  )
}
