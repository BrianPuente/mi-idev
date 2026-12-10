import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '../lib/supabase.js'
import { mensajeError } from '../lib/errores.js'
import { Alerta, Boton, Spinner, Tarjeta } from './ui/index.jsx'
import { Usuarios } from './Iconos.jsx'

export default function InvitarPanel({ idea }) {
  const [codigo, setCodigo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    let ignorar = false
    supabase
      .from('invitaciones')
      .select('codigo')
      .eq('idea_id', idea.id)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (ignorar) return
        if (err) setError(mensajeError(err))
        setCodigo(data?.codigo ?? null)
        setCargando(false)
      })
    return () => {
      ignorar = true
    }
  }, [idea.id])

  const link = codigo ? `${window.location.origin}/unirse/${codigo}` : ''

  async function generar(confirmar = false) {
    if (confirmar && !window.confirm('Se creará un link nuevo y el anterior dejará de funcionar. ¿Continuar?')) return
    setOcupado(true)
    setError('')
    const { data, error: err } = await supabase.rpc('generar_invitacion', { p_idea_id: idea.id })
    setOcupado(false)
    if (err) return setError(mensajeError(err))
    setCodigo(data)
  }

  async function revocar() {
    if (!window.confirm('El link y el QR dejarán de funcionar. Los colaboradores actuales se mantienen. ¿Revocar?')) return
    setOcupado(true)
    setError('')
    const { error: err } = await supabase.from('invitaciones').delete().eq('idea_id', idea.id)
    setOcupado(false)
    if (err) return setError(mensajeError(err))
    setCodigo(null)
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setError('No se pudo copiar. Copia el link a mano.')
    }
  }

  async function compartir() {
    try {
      await navigator.share({ title: `Mi idev · ${idea.titulo}`, text: 'Te invito a colaborar en mi idea', url: link })
    } catch {
      // cancelado por el usuario
    }
  }

  return (
    <Tarjeta>
      <h3 className="flex items-center gap-2 font-semibold">
        <Usuarios className="size-5 text-violet-400" /> Invitar al equipo
      </h3>
      <p className="mt-1 text-sm text-zinc-400">
        Quien abra el link o escanee el QR se une como colaborador y puede ver la idea aunque sea privada.
      </p>

      <Alerta tipo="error" className="mt-3">
        {error}
      </Alerta>

      {cargando ? (
        <div className="flex justify-center py-6 text-violet-400">
          <Spinner />
        </div>
      ) : codigo ? (
        <div className="mt-4">
          <div className="mx-auto w-fit rounded-2xl bg-white p-3">
            <QRCodeSVG value={link} size={176} fgColor="#18181b" bgColor="#ffffff" level="M" />
          </div>
          <input
            readOnly
            value={link}
            onFocus={(e) => e.target.select()}
            aria-label="Link de invitación"
            className="mt-4 block w-full truncate rounded-xl bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-300 ring-1 ring-zinc-800 ring-inset focus:ring-2 focus:ring-violet-500 focus:outline-none"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Boton onClick={copiar} className="py-2">
              {copiado ? '✓ Copiado' : 'Copiar link'}
            </Boton>
            {typeof navigator !== 'undefined' && navigator.share ? (
              <Boton variante="secundario" onClick={compartir} className="py-2">
                Compartir
              </Boton>
            ) : (
              <Boton variante="secundario" onClick={() => generar(true)} cargando={ocupado} className="py-2">
                Regenerar
              </Boton>
            )}
          </div>
          <div className="mt-2 flex justify-between text-xs">
            {navigator.share ? (
              <button type="button" onClick={() => generar(true)} disabled={ocupado} className="text-zinc-400 hover:text-white">
                Regenerar link
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={revocar} disabled={ocupado} className="text-zinc-500 hover:text-red-400">
              Revocar
            </button>
          </div>
        </div>
      ) : (
        <Boton onClick={() => generar(false)} cargando={ocupado} className="mt-4 w-full">
          Generar link + QR
        </Boton>
      )}
    </Tarjeta>
  )
}
