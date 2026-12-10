// Chips de multi-selección. opciones = [{ valor, etiqueta }]
export default function Chips({ opciones, seleccion, onCambio, max, todas, desplazable = false }) {
  const lleno = max != null && seleccion.length >= max

  function alternar(valor) {
    if (seleccion.includes(valor)) onCambio(seleccion.filter((v) => v !== valor))
    else if (!lleno) onCambio([...seleccion, valor])
  }

  function clase(activo, deshabilitado) {
    return `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-inset transition ${
      activo
        ? 'bg-violet-600 text-white ring-violet-500 shadow-md shadow-violet-900/30'
        : 'bg-zinc-900 text-zinc-300 ring-zinc-800 hover:bg-zinc-800 hover:text-white'
    } ${deshabilitado ? 'cursor-not-allowed opacity-40' : ''}`
  }

  return (
    <div
      className={
        desplazable
          ? '-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0'
          : 'flex flex-wrap gap-2'
      }
    >
      {todas && (
        <button
          type="button"
          aria-pressed={seleccion.length === 0}
          onClick={() => onCambio([])}
          className={clase(seleccion.length === 0, false)}
        >
          {todas}
        </button>
      )}
      {opciones.map((o) => {
        const activo = seleccion.includes(o.valor)
        const deshabilitado = !activo && lleno
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={activo}
            disabled={deshabilitado}
            onClick={() => alternar(o.valor)}
            className={clase(activo, deshabilitado)}
          >
            {o.etiqueta}
          </button>
        )
      })}
    </div>
  )
}
