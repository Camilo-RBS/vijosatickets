// ===== Modelo de usuarios del sistema Vijosa =====

export const ROLES_USUARIO = {
  COORDINADOR: 'coordinador',
  TECNICO: 'tecnico',
  SOLICITANTE: 'solicitante',
}

export const STORAGE_USUARIOS = 'vijosa_usuarios'
export const STORAGE_SESION  = 'vijosa_sesion'

// Usuarios iniciales quemados
export const USUARIOS_INICIALES = [
  {
    id: 1,
    nombre: 'Coordinador Vijosa',
    usuario: 'coordinador',
    password: 'coord123',
    rol: ROLES_USUARIO.COORDINADOR,
    especialista: null,
    activo: true,
  },
  {
    id: 2,
    nombre: 'Carlos Bonilla',
    usuario: 'carlos.bonilla',
    password: 'tecnico123',
    rol: ROLES_USUARIO.TECNICO,
    especialista: 'Carlos Bonilla',
    activo: true,
  },
  {
    id: 3,
    nombre: 'César Hernández',
    usuario: 'cesar.hernandez',
    password: 'tecnico123',
    rol: ROLES_USUARIO.TECNICO,
    especialista: 'César Hernández',
    activo: true,
  },
  {
    id: 4,
    nombre: 'José Trejo',
    usuario: 'jose.trejo',
    password: 'tecnico123',
    rol: ROLES_USUARIO.TECNICO,
    especialista: 'José Trejo',
    activo: true,
  },
  {
    id: 5,
    nombre: 'Juan Martínez',
    usuario: 'juan.martinez',
    password: 'sol123',
    rol: ROLES_USUARIO.SOLICITANTE,
    especialista: null,
    activo: true,
  },
  {
    id: 6,
    nombre: 'Ana García',
    usuario: 'ana.garcia',
    password: 'sol123',
    rol: ROLES_USUARIO.SOLICITANTE,
    especialista: null,
    activo: true,
  },
]

// Helpers de localStorage
export const cargarUsuarios = () => {
  try {
    const s = localStorage.getItem(STORAGE_USUARIOS)
    if (!s) return USUARIOS_INICIALES
    const data = JSON.parse(s)
    // Migración: rol 'admin' → 'coordinador' (compatibilidad con versión anterior)
    return data.map((u) => ({ ...u, rol: u.rol === 'admin' ? 'coordinador' : u.rol }))
  } catch {
    return USUARIOS_INICIALES
  }
}

export const guardarUsuarios = (lista) => {
  localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(lista))
}

export const cargarSesion = () => {
  try {
    const s = localStorage.getItem(STORAGE_SESION)
    if (!s) return null
    const sesion = JSON.parse(s)
    // Migración: sesión con rol 'admin' → 'coordinador'
    return { ...sesion, rol: sesion.rol === 'admin' ? 'coordinador' : sesion.rol }
  } catch {
    return null
  }
}

export const guardarSesion = (user) => {
  if (user) localStorage.setItem(STORAGE_SESION, JSON.stringify(user))
  else localStorage.removeItem(STORAGE_SESION)
}

export const fabricarUsuario = ({ nombre, usuario, password, rol, especialista }) => ({
  id: Date.now(),
  nombre: nombre.trim(),
  usuario: usuario.trim().toLowerCase(),
  password,
  rol,
  especialista: rol === ROLES_USUARIO.TECNICO ? (especialista || nombre.trim()) : null,
  activo: true,
})
