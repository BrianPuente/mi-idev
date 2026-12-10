const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
const UNIDADES = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
]

export function fechaRelativa(fecha) {
  const segundos = (new Date(fecha).getTime() - Date.now()) / 1000
  if (Math.abs(segundos) < 45) return 'justo ahora'
  for (const [unidad, s] of UNIDADES) {
    if (Math.abs(segundos) >= s) return rtf.format(Math.round(segundos / s), unidad)
  }
  return rtf.format(Math.round(segundos / 60), 'minute')
}

const largaFmt = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'medium' })
export function fechaLarga(fecha) {
  return largaFmt.format(new Date(fecha))
}

export function plural(n, singular, pluralForma = `${singular}s`) {
  return `${n} ${n === 1 ? singular : pluralForma}`
}
