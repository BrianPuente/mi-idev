// Anti open-redirect: solo rutas internas ("/algo"), nunca "//dominio" ni "/\dominio"
export function rutaSegura(next, porDefecto = '/') {
  if (typeof next !== 'string') return porDefecto
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return porDefecto
  return next
}
