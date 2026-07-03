// ===== Modelo central del sistema de tickets Vijosa =====

export const PRIORIDADES = {
  SIN_ASIGNAR: 'Sin asignar',
  BAJA: 'Baja',
  MEDIA: 'Media',
  ALTA: 'Alta',
  CRITICA: 'Crítica',
}

export const ESTADOS = {
  NUEVO: 'Nuevo',
  EN_REVISION: 'En revisión',
  ASIGNADO: 'Asignado',
  EN_PROCESO: 'En proceso',
  EN_ESPERA: 'En espera',
  REACTIVADO: 'Reactivado',
  PENDIENTE_CALIFICACION: 'Pendiente de calificación',
  CERRADO: 'Cerrado',
  CANCELADO: 'Cancelado',
}

export const ROLES = {
  SOLICITANTE: 'Solicitante',
  COORDINADOR: 'Coordinador',
  ESPECIALISTA: 'Especialista',
  ING_MEJORA: 'Ing. Mejora',
}

// Sedes reales de Laboratorios Vijosa
export const SEDES = [
  'VIJOSA Merliot',
  'VIJOSA MEGAPLANTA',
  'VIJOSA Antiguo Cuscatlán',
  'VIJOSA Soyapango',
  'Planta Piloto',
  'Oficinas Administrativas',
]

// Áreas reales de Vijosa
export const AREAS = [
  'Producción',
  'Ingeniería de Planta',
  'Confiabilidad',
  'Calidad',
  'Validaciones',
  'Servicios Generales',
  'Almacén',
]

// Tipos de solicitud
export const TIPOS_TICKET = [
  'Correctivo',
  'Preventivo',
  'Calibración',
  'Calificación',
  'Soporte operativo',
  'Infraestructura',
  'Mejora',
  'Análisis de falla',
]

// Especialistas reales de Vijosa
export const ESPECIALISTAS = [
  'Carlos Bonilla',
  'César Hernández',
  'José Trejo',
  'Mecánico de línea',
  'Técnico de mantenimiento',
  'Electricista',
  'Instrumentista',
  'Especialista de validaciones',
  'Proveedor externo',
]

// Clases CSS por estado
export const CLASE_ESTADO = {
  [ESTADOS.NUEVO]: 'badge-nuevo',
  [ESTADOS.EN_REVISION]: 'badge-revision',
  [ESTADOS.ASIGNADO]: 'badge-asignado',
  [ESTADOS.EN_PROCESO]: 'badge-proceso',
  [ESTADOS.EN_ESPERA]: 'badge-espera',
  [ESTADOS.REACTIVADO]: 'badge-reactivado',
  [ESTADOS.PENDIENTE_CALIFICACION]: 'badge-pendiente',
  [ESTADOS.CERRADO]: 'badge-cerrado',
  [ESTADOS.CANCELADO]: 'badge-cancelado',
}

// Clases CSS por prioridad
export const CLASE_PRIORIDAD = {
  [PRIORIDADES.SIN_ASIGNAR]: 'badge-sin-asignar',
  [PRIORIDADES.BAJA]: 'badge-baja',
  [PRIORIDADES.MEDIA]: 'badge-media',
  [PRIORIDADES.ALTA]: 'badge-alta',
  [PRIORIDADES.CRITICA]: 'badge-critica',
}

// Estados que el especialista puede manejar
export const ESTADOS_ESPECIALISTA = [
  ESTADOS.ASIGNADO,
  ESTADOS.EN_PROCESO,
  ESTADOS.EN_ESPERA,
  ESTADOS.REACTIVADO,
]

// Calcular fecha de compromiso según prioridad (SLA)
export const calcularCompromiso = (prioridad) => {
  const ahora = new Date()
  const d = new Date(ahora)
  if (prioridad === PRIORIDADES.CRITICA) d.setHours(d.getHours() + 2)
  else if (prioridad === PRIORIDADES.ALTA) d.setHours(d.getHours() + 6)
  else if (prioridad === PRIORIDADES.MEDIA) d.setDate(d.getDate() + 1)
  else d.setDate(d.getDate() + 3)
  return formatFecha(d)
}

// Código con formato TK-XXXX
export const generarCodigo = (id) => `TK-${String(id).padStart(4, '0')}`

// Formatear fecha como YYYY-MM-DD HH:mm
export const formatFecha = (fecha) => {
  if (!fecha) return '—'
  if (typeof fecha === 'string') return fecha
  const y = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  const h = String(fecha.getHours()).padStart(2, '0')
  const min = String(fecha.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${h}:${min}`
}

// Días transcurridos desde una fecha
export const diasDesde = (fechaStr) => {
  if (!fechaStr || fechaStr === '—') return 0
  const fecha = new Date(String(fechaStr).replace(' ', 'T'))
  return Math.floor((Date.now() - fecha) / 86400000)
}

// Verificar si un ticket está vencido (abierto y pasó su compromiso)
export const estaVencido = (ticket) => {
  if (!ticket.compromiso || ticket.compromiso === '—') return false
  if ([ESTADOS.CERRADO, ESTADOS.CANCELADO].includes(ticket.estado)) return false
  return new Date(String(ticket.compromiso).replace(' ', 'T')) < new Date()
}

// Fábrica de ticket vacío
export const crearTicket = ({ titulo, descripcion, sede, area, equipo, tipo, solicitante }) => ({
  id: null,
  codigo: null,
  titulo,
  descripcion,
  sede,
  area,
  equipo,
  tipo,
  solicitante,
  prioridad: PRIORIDADES.SIN_ASIGNAR,
  estado: ESTADOS.NUEVO,
  especialista: null,
  fechaAsignacion: null,
  compromiso: null,
  resultadoTecnico: null,
  fechaTerminado: null,
  ponderacion: null,
  comentarioCalificacion: null,
  fechaCierre: null,
  contadoresEstado: { [ESTADOS.NUEVO]: 1 },
  historicoEventos: [],
})
