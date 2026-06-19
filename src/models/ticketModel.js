// ===== Modelo central del sistema de tickets Vijosa =====

export const PRIORIDADES = {
  ALTA: 'Alta',
  MEDIA: 'Media',
  BAJA: 'Baja',
}

export const ESTADOS = {
  NUEVO: 'Nuevo',
  ASIGNADO: 'Asignado',
  EN_PROCESO: 'En proceso',
  PENDIENTE_CIERRE: 'Pendiente cierre',
  CERRADO: 'Cerrado',
  REABIERTO: 'Reabierto',
}

export const ROLES = {
  SOLICITANTE: 'Solicitante',
  COORDINADOR: 'Coordinador',
  ESPECIALISTA: 'Especialista',
  ING_MEJORA: 'Ing. Mejora',
}

export const SEDES = [
  'VIJOSA Merlot',
  'VIJOSA Norte',
  'VIJOSA Sur',
  'VIJOSA Central',
]

export const AREAS = [
  'Producción',
  'Calidad',
  'Logística',
  'Mantenimiento',
  'Administración',
]

export const TIPOS_EQUIPO = [
  'Llenadora',
  'Mezcladora',
  'Compresor',
  'Banda transportadora',
  'Caldera',
  'Sistema neumático',
  'Panel eléctrico',
  'Otro',
]

export const ESPECIALISTAS = [
  'Mecánico de línea',
  'Electricista industrial',
  'Técnico neumático',
  'Técnico hidráulico',
]

// Flujo de estados permitidos por rol
export const TRANSICIONES = {
  [ROLES.COORDINADOR]: {
    [ESTADOS.NUEVO]: ESTADOS.ASIGNADO,
    [ESTADOS.PENDIENTE_CIERRE]: ESTADOS.CERRADO,
    [ESTADOS.REABIERTO]: ESTADOS.ASIGNADO,
  },
  [ROLES.ESPECIALISTA]: {
    [ESTADOS.ASIGNADO]: ESTADOS.EN_PROCESO,
    [ESTADOS.EN_PROCESO]: ESTADOS.PENDIENTE_CIERRE,
  },
}

// Colores por estado (clase CSS)
export const CLASE_ESTADO = {
  [ESTADOS.NUEVO]: 'badge-nuevo',
  [ESTADOS.ASIGNADO]: 'badge-asignado',
  [ESTADOS.EN_PROCESO]: 'badge-proceso',
  [ESTADOS.PENDIENTE_CIERRE]: 'badge-pendiente',
  [ESTADOS.CERRADO]: 'badge-cerrado',
  [ESTADOS.REABIERTO]: 'badge-reabierto',
}

export const CLASE_PRIORIDAD = {
  [PRIORIDADES.ALTA]: 'badge-alta',
  [PRIORIDADES.MEDIA]: 'badge-media',
  [PRIORIDADES.BAJA]: 'badge-baja',
}

// Generar código de ticket con formato TK-XXXX
export const generarCodigo = (id) => `TK-${String(id).padStart(4, '0')}`

// Fábrica de ticket vacío
export const crearTicket = ({ titulo, descripcion, prioridad, sede, area, equipo, solicitante }) => ({
  id: null,
  codigo: null,
  titulo,
  descripcion,
  prioridad,
  sede,
  area,
  equipo,
  solicitante,
  especialista: null,
  estado: ESTADOS.NUEVO,
  evidencia: null,
  notaCierre: null,
  calificacion: null,
  fechaCreacion: new Date().toISOString(),
  fechaAsignacion: null,
  fechaCierre: null,
  historial: [],
})

// Formatear fecha legible
export const formatFecha = (isoString) => {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Dias transcurridos desde una fecha
export const diasDesde = (isoString) => {
  if (!isoString) return 0
  return Math.floor((Date.now() - new Date(isoString)) / 86400000)
}
