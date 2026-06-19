import { useState } from 'react'
import { ROLES } from '../models/ticketModel'

const USUARIOS_POR_ROL = {
  [ROLES.SOLICITANTE]: 'Operador de línea',
  [ROLES.COORDINADOR]: 'Coordinador',
  [ROLES.ESPECIALISTA]: 'Mecánico de línea',
  [ROLES.ING_MEJORA]: 'Ing. Mejora',
}

export const useRol = () => {
  const [rolActual, setRolActual] = useState(ROLES.COORDINADOR)

  const usuarioActual = USUARIOS_POR_ROL[rolActual]

  const cambiarRol = (nuevoRol) => setRolActual(nuevoRol)

  const esCoordinador = rolActual === ROLES.COORDINADOR
  const esEspecialista = rolActual === ROLES.ESPECIALISTA
  const esSolicitante = rolActual === ROLES.SOLICITANTE
  const esIngMejora = rolActual === ROLES.ING_MEJORA

  return {
    rolActual,
    usuarioActual,
    cambiarRol,
    esCoordinador,
    esEspecialista,
    esSolicitante,
    esIngMejora,
    ROLES,
  }
}
