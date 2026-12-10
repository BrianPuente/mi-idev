import { useState } from 'react'
import { verificarCertificado } from '../lib/certificado.js'
import { fechaLarga } from '../lib/formato.js'
import { Boton } from './ui/index.jsx'
import { Sello } from './Iconos.jsx'

function Fila({ etiqueta, children }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-3">
      <dt className="text-xs font-medium tracking-wide text-zinc-500 uppercase sm:pt-0.5">{etiqueta}</dt>
      <dd className="min-w-0 text-sm text-zinc-200">{children}</dd>
    </div>
  )
}

export default function Certificado({ idea, destacado = false, className = '' }) {
  const [verificando, setVerificando] = useState(false)
  const [resultado, setResultado] = useState(null)
  const [copiado, setCopiado] = useState(false)
  const iso = new Date(idea.created_at).toISOString()

  async function copiar() {
    try {
      await navigator.clipboard.writeText(idea.hash)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  async function verificar() {
    setVerificando(true)
    try {
      setResultado(await verificarCertificado(idea))
    } catch (err) {
      setResultado({ error: err.message })
    } finally {
      setVerificando(false)
    }
  }

  const marco = destacado
    ? 'bg-linear-to-br from-emerald-500/10 via-zinc-900/80 to-violet-500/10 ring-emerald-500/40 shadow-xl shadow-emerald-950/40'
    : 'bg-zinc-900/60 ring-zinc-800'

  return (
    <section className={`relative overflow-hidden rounded-2xl p-6 ring-1 sm:p-7 ${marco} ${className}`}>
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-zinc-700/50" />
      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/40">
            <Sello className="size-6" />
          </span>
          <div>
            <h2 className="font-semibold text-white">Certificado de autoría</h2>
            <p className="text-xs text-zinc-400">Sellado por el servidor al registrar la idea</p>
          </div>
        </div>

        <dl className="mt-6 space-y-3">
          <Fila etiqueta="Idea">
            <span className="break-words">{idea.titulo}</span>
          </Fila>
          <Fila etiqueta="Autor">{idea.autor_nombre || '—'}</Fila>
          <Fila etiqueta="Fecha">
            {fechaLarga(idea.created_at)}
            <span className="mt-0.5 block font-mono text-xs text-zinc-500">{iso}</span>
          </Fila>
          <Fila etiqueta="SHA-256">
            <code className="block rounded-lg bg-zinc-950 px-3 py-2 font-mono text-xs break-all text-emerald-300 ring-1 ring-zinc-800">
              {idea.hash}
            </code>
          </Fila>
        </dl>

        <div className="mt-5 flex flex-wrap gap-2">
          <Boton variante="secundario" onClick={copiar} className="py-2">
            {copiado ? '✓ Copiado' : 'Copiar hash'}
          </Boton>
          <Boton variante="secundario" onClick={verificar} cargando={verificando} className="py-2">
            Verificar integridad
          </Boton>
        </div>

        {resultado && (
          <p
            role="status"
            className={`mt-3 rounded-lg px-3 py-2 text-sm ring-1 ring-inset ${
              resultado.valido
                ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30'
                : 'bg-red-500/10 text-red-300 ring-red-500/30'
            }`}
          >
            {resultado.error
              ? `✗ ${resultado.error}`
              : resultado.valido
                ? '✓ Íntegro: el hash calculado en tu navegador coincide con el sellado por el servidor.'
                : '✗ No coincide: el contenido no corresponde al hash sellado.'}
          </p>
        )}

        <details className="mt-4 text-sm text-zinc-400">
          <summary className="cursor-pointer text-zinc-300 hover:text-white">¿Cómo se calcula?</summary>
          <p className="mt-2">
            Es el SHA-256 (UTF-8) del título, la descripción y la fecha ISO en UTC, separados por saltos de línea.
            Cualquiera puede verificarlo en una terminal:
          </p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs text-zinc-300 ring-1 ring-zinc-800">
            {`printf '%s\\n%s\\n%s' "TÍTULO" "DESCRIPCIÓN" "${iso}" | sha256sum`}
          </pre>
        </details>
      </div>
    </section>
  )
}
