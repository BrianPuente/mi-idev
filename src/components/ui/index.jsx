import { useId, useState } from 'react'
import { Ojo, OjoTachado } from '../Iconos.jsx'

export function Spinner({ className = 'size-5' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function CargandoPagina() {
  return (
    <div className="flex justify-center py-20 text-violet-400" role="status" aria-label="Cargando">
      <Spinner className="size-8" />
    </div>
  )
}

const VARIANTES = {
  primario: 'bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-900/30',
  secundario: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700 ring-1 ring-inset ring-zinc-700',
  fantasma: 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white',
  peligro: 'bg-red-600/90 text-white hover:bg-red-500',
}

// Clases de botón para usar también en <Link>
export function claseBoton(variante = 'primario', extra = '') {
  return `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]} ${extra}`
}

export function Boton({
  variante = 'primario',
  cargando = false,
  className = '',
  type = 'button',
  disabled,
  children,
  ...props
}) {
  return (
    <button type={type} disabled={disabled || cargando} className={claseBoton(variante, className)} {...props}>
      {cargando && <Spinner className="size-4" />}
      {children}
    </button>
  )
}

export function Campo({
  label,
  ayuda,
  exito,
  error,
  multilinea = false,
  type = 'text',
  className = '',
  id: idProp,
  ...props
}) {
  const idAuto = useId()
  const id = idProp || idAuto
  const [ver, setVer] = useState(false)
  const esPassword = type === 'password'
  const anillo = error ? 'ring-red-500/60' : exito ? 'ring-emerald-500/50' : 'ring-zinc-800'
  const clase = `block w-full rounded-xl bg-zinc-900/80 px-3.5 py-2.5 text-base text-zinc-100 ring-1 ring-inset ${anillo} placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 sm:text-sm ${esPassword ? 'pr-11' : ''}`
  const idMensaje = `${id}-mensaje`
  const mensaje = error || exito || ayuda

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-300">
          {label}
        </label>
      )}
      <div className="relative">
        {multilinea ? (
          <textarea id={id} className={`${clase} min-h-32 resize-y`} aria-invalid={!!error} aria-describedby={mensaje ? idMensaje : undefined} {...props} />
        ) : (
          <input
            id={id}
            type={esPassword && ver ? 'text' : type}
            className={clase}
            aria-invalid={!!error}
            aria-describedby={mensaje ? idMensaje : undefined}
            {...props}
          />
        )}
        {esPassword && (
          <button
            type="button"
            onClick={() => setVer((v) => !v)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-zinc-500 hover:text-zinc-300"
            aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {ver ? <OjoTachado className="size-4" /> : <Ojo className="size-4" />}
          </button>
        )}
      </div>
      {mensaje && (
        <p
          id={idMensaje}
          className={`mt-1.5 text-xs ${error ? 'text-red-400' : exito ? 'text-emerald-400' : 'text-zinc-500'}`}
        >
          {mensaje}
        </p>
      )}
    </div>
  )
}

const TONOS_ALERTA = {
  error: 'bg-red-500/10 text-red-300 ring-red-500/30',
  exito: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30',
  info: 'bg-violet-500/10 text-violet-200 ring-violet-500/30',
}

export function Alerta({ tipo = 'info', className = '', children }) {
  if (!children) return null
  return (
    <div
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 text-sm ring-1 ring-inset ${TONOS_ALERTA[tipo]} ${className}`}
    >
      {children}
    </div>
  )
}

export function Tarjeta({ className = '', children }) {
  return <div className={`rounded-2xl bg-zinc-900/60 p-5 ring-1 ring-zinc-800 ${className}`}>{children}</div>
}

export function Vacio({ titulo, children, accion }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-800 px-6 py-14 text-center">
      <p className="font-semibold text-zinc-200">{titulo}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-zinc-500">{children}</p>}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  )
}

// Segmented control: opciones = [{ valor, etiqueta }]
export function Pestanas({ opciones, valor, onCambio, className = '' }) {
  return (
    <div role="tablist" className={`inline-flex rounded-xl bg-zinc-900 p-1 ring-1 ring-zinc-800 ${className}`}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          aria-selected={valor === o.valor}
          onClick={() => onCambio(o.valor)}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
            valor === o.valor ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {o.etiqueta}
        </button>
      ))}
    </div>
  )
}
