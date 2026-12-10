// Texto exacto que el servidor hashea: titulo \n descripcion \n fecha ISO UTC con milisegundos
export function textoCertificado(idea) {
  const iso = new Date(idea.created_at).toISOString()
  return `${idea.titulo}\n${idea.descripcion}\n${iso}`
}

export async function sha256Hex(texto) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Tu navegador no permite calcular el hash aquí (requiere HTTPS).')
  }
  const bytes = new TextEncoder().encode(texto) // UTF-8
  const buffer = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function verificarCertificado(idea) {
  const calculado = await sha256Hex(textoCertificado(idea))
  return { valido: calculado === idea.hash, calculado }
}
