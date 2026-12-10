import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useDebounce } from './useDebounce.js'

export function normalizarNombre(nombre) {
  return (nombre ?? '').trim().replace(/\s+/g, ' ')
}

// Devuelve 'inactivo' | 'comprobando' | 'disponible' | 'en-uso' | 'error'
export function useNombreDisponible(nombre) {
  const limpio = normalizarNombre(nombre)
  const debounced = useDebounce(limpio, 400)
  const [resultado, setResultado] = useState({ nombre: '', estado: 'inactivo' })

  useEffect(() => {
    if (debounced.length < 2) return
    let ignorar = false
    supabase.rpc('nombre_disponible', { p_nombre: debounced }).then(({ data, error }) => {
      if (ignorar) return
      setResultado({ nombre: debounced, estado: error ? 'error' : data ? 'disponible' : 'en-uso' })
    })
    return () => {
      ignorar = true
    }
  }, [debounced])

  if (limpio.length < 2) return 'inactivo'
  if (resultado.nombre !== limpio) return 'comprobando'
  return resultado.estado
}
