import { useState, useCallback } from 'react'
import { cargarUsuarios, guardarUsuarios, fabricarUsuario } from '../models/userModel'

export const useUsers = () => {
  const [usuarios, setUsuarios] = useState(cargarUsuarios)

  const sync = (fn) => {
    setUsuarios((prev) => {
      const next = fn(prev)
      guardarUsuarios(next)
      return next
    })
  }

  const crearUsuario = useCallback((datos) => {
    const nuevo = fabricarUsuario(datos)
    sync((prev) => [...prev, nuevo])
    return nuevo
  }, [])

  const actualizarUsuario = useCallback((id, datos) => {
    sync((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...datos } : u))
    )
  }, [])

  const eliminarUsuario = useCallback((id) => {
    sync((prev) => prev.filter((u) => u.id !== id))
  }, [])

  const toggleActivo = useCallback((id) => {
    sync((prev) =>
      prev.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u))
    )
  }, [])

  return { usuarios, crearUsuario, actualizarUsuario, eliminarUsuario, toggleActivo }
}
