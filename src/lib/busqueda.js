// Arma el filtro .or() de PostgREST para buscar en título y descripción.
// 1) Quita "*" (comodín de PostgREST). 2) Escapa \ % _ para LIKE. 3) Escapa " y \ para el valor entre comillas.
export function filtroBusqueda(texto) {
  const limpio = (texto ?? '').replace(/\*/g, '').trim()
  if (!limpio) return null
  const like = limpio.replace(/[\\%_]/g, (c) => `\\${c}`)
  const valor = like.replace(/["\\]/g, (c) => `\\${c}`)
  return `titulo.ilike."*${valor}*",descripcion.ilike."*${valor}*"`
}
