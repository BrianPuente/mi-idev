import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

// Caché a nivel módulo: el catálogo se pide una sola vez por sesión del navegador
let cache = null
let promesa = null

function cargarCategorias() {
  if (!promesa) {
    promesa = supabase
      .from('categorias')
      .select('slug, nombre, orden')
      .order('orden')
      .then(({ data, error }) => {
        if (error) {
          promesa = null
          throw error
        }
        cache = data
        return data
      })
  }
  return promesa
}

export function useCategorias() {
  const [categorias, setCategorias] = useState(cache ?? [])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (cache) return
    let activo = true
    cargarCategorias()
      .then((data) => activo && setCategorias(data))
      .catch((e) => activo && setError(e))
    return () => {
      activo = false
    }
  }, [])

  const nombreDe = useCallback((slug) => categorias.find((c) => c.slug === slug)?.nombre ?? slug, [categorias])

  return { categorias, nombreDe, error }
}
