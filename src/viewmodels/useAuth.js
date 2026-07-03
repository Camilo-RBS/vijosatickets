import { useState, useCallback } from 'react'
import { cargarUsuarios, cargarSesion, guardarSesion } from '../models/userModel'

export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState(() => cargarSesion())

  const login = useCallback((usuario, password) => {
    const users = cargarUsuarios()
    const found = users.find(
      (u) => u.usuario === usuario.trim() && u.password === password && u.activo
    )
    if (!found) return { ok: false, error: 'Usuario o contraseña incorrectos' }

    const sesion = {
      id: found.id,
      nombre: found.nombre,
      usuario: found.usuario,
      rol: found.rol,
      especialista: found.especialista,
    }
    guardarSesion(sesion)
    setCurrentUser(sesion)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    guardarSesion(null)
    setCurrentUser(null)
  }, [])

  return {
    currentUser,
    login,
    logout,
    isCoordinador: currentUser?.rol === 'coordinador',
    isTecnico: currentUser?.rol === 'tecnico',
    isSolicitante: currentUser?.rol === 'solicitante',
  }
}
