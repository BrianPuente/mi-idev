// Mismos límites que los CHECK de la base de datos
export const LIMITES = {
  titulo: { min: 3, max: 120 },
  descripcion: { min: 10, max: 5000 },
  categorias: 3,
  aporte: 2000,
}

export const REGEX_GITHUB = /^https?:\/\/(www\.)?github\.com\/.+/

// Cuenta caracteres como Postgres (code points, no unidades UTF-16)
export function largo(texto) {
  return [...(texto ?? '')].length
}

// El título va en una sola línea (el salto de línea es el separador del hash)
export function limpiarTitulo(titulo) {
  return (titulo ?? '').replace(/[\r\n]+/g, ' ').trim()
}

export function validarGithubUrl(url) {
  const v = (url ?? '').trim()
  if (!v) return ''
  return REGEX_GITHUB.test(v) ? '' : 'Debe ser un link de GitHub (https://github.com/usuario/repo).'
}

export function validarIdea({ titulo, descripcion, github_url, categorias = [] }) {
  const errores = {}
  const t = largo(limpiarTitulo(titulo))
  const d = largo((descripcion ?? '').trim())
  if (t < LIMITES.titulo.min) errores.titulo = `El título debe tener al menos ${LIMITES.titulo.min} caracteres.`
  else if (t > LIMITES.titulo.max) errores.titulo = `El título puede tener como máximo ${LIMITES.titulo.max} caracteres.`
  if (d < LIMITES.descripcion.min)
    errores.descripcion = `La descripción debe tener al menos ${LIMITES.descripcion.min} caracteres.`
  else if (d > LIMITES.descripcion.max)
    errores.descripcion = `La descripción puede tener como máximo ${LIMITES.descripcion.max} caracteres.`
  const g = validarGithubUrl(github_url)
  if (g) errores.github_url = g
  if (categorias.length > LIMITES.categorias)
    errores.categorias = `Puedes elegir como máximo ${LIMITES.categorias} categorías.`
  return errores
}
