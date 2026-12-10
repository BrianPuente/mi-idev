// Traduce errores de Supabase Auth / PostgREST a mensajes en español
export function mensajeError(err) {
  if (!err) return ''
  const original = err.message || String(err)
  const msg = original.toLowerCase()
  const code = err.code || ''

  if (msg.includes('invalid login credentials')) return 'Email o contraseña incorrectos.'
  if (msg.includes('email not confirmed'))
    return 'Tienes que confirmar tu email antes de entrar. Revisa tu correo.'
  if (code === 'user_already_exists' || msg.includes('already registered') || msg.includes('already been registered'))
    return 'Ya existe una cuenta con ese email.'
  if (code === 'weak_password' || msg.includes('password should be at least'))
    return 'La contraseña debe tener al menos 6 caracteres.'
  if (msg.includes('unable to validate email') || msg.includes('invalid email') || code === 'email_address_invalid')
    return 'El email no es válido.'
  if (err.status === 429 || code.includes('rate_limit') || msg.includes('rate limit'))
    return 'Demasiados intentos. Espera un momento y vuelve a intentar.'
  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('network request failed'))
    return 'No hay conexión con el servidor. Revisa tu internet.'
  if (msg.includes('perfiles_nombre_unico')) return 'Ese nombre ya está en uso.'
  if (msg.includes('database error saving new user'))
    return 'No pudimos crear la cuenta. Prueba con otro nombre.'
  if (msg.includes('jwt expired')) return 'Tu sesión expiró. Vuelve a iniciar sesión.'
  if (msg.includes('row-level security') || msg.includes('permission denied'))
    return 'No tienes permiso para hacer esto.'
  if (code === '23505' || msg.includes('duplicate key')) return 'Eso ya existe.'
  return original || 'Ocurrió un error inesperado.'
}
