import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { normalizarNombre } from '../hooks/useNombreDisponible.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [perfil, setPerfil] = useState(null)
  const user = session?.user ?? null
  const userId = user?.id ?? null

  // Sesión: getSession + onAuthStateChange (sin llamar a Supabase dentro del callback)
  useEffect(() => {
    let activo = true
    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return
      setSession(data.session)
      setCargando(false)
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, nueva) => {
      setSession(nueva)
      setCargando(false)
    })
    return () => {
      activo = false
      subscription.unsubscribe()
    }
  }, [])

  // Perfil: en otro efecto, cuando cambia el usuario
  useEffect(() => {
    if (!userId) {
      setPerfil(null)
      return
    }
    let ignorar = false
    supabase
      .from('perfiles')
      .select('id, nombre, created_at')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!ignorar) setPerfil(data ?? null)
      })
    return () => {
      ignorar = true
    }
  }, [userId])

  const recargarPerfil = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('perfiles').select('id, nombre, created_at').eq('id', userId).maybeSingle()
    setPerfil(data ?? null)
  }, [userId])

  const iniciarSesion = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
  }, [])

  const registrarse = useCallback(async (nombre, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { nombre: normalizarNombre(nombre) },
        emailRedirectTo: window.location.origin,
      },
    })
    if (error) throw error
    // Con confirmación de email activa, un email existente devuelve usuario sin identities
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('Ya existe una cuenta con ese email.')
    }
    return { necesitaConfirmar: !data.session }
  }, [])

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const nombreVisible = perfil?.nombre || user?.email?.split('@')[0] || ''

  const valor = {
    session,
    user,
    perfil,
    nombreVisible,
    cargando,
    iniciarSesion,
    registrarse,
    cerrarSesion,
    recargarPerfil,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
