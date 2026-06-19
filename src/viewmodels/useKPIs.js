import { useMemo } from 'react'
import { ESTADOS, PRIORIDADES } from '../models/ticketModel'

export const useKPIs = (tickets) => {
  const kpis = useMemo(() => {
    const total = tickets.length
    const abiertos = tickets.filter((t) => t.estado !== ESTADOS.CERRADO).length
    const sinAsignar = tickets.filter((t) => t.estado === ESTADOS.NUEVO).length
    const enProceso = tickets.filter((t) => t.estado === ESTADOS.EN_PROCESO).length
    const pendientesCierre = tickets.filter((t) => t.estado === ESTADOS.PENDIENTE_CIERRE).length
    const reabiertos = tickets.filter((t) => t.estado === ESTADOS.REABIERTO).length
    const cerrados = tickets.filter((t) => t.estado === ESTADOS.CERRADO).length

    const porPrioridad = [
      { nombre: 'Alta', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.ALTA).length, color: '#dc2626' },
      { nombre: 'Media', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.MEDIA).length, color: '#d97706' },
      { nombre: 'Baja', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.BAJA).length, color: '#059669' },
    ]

    const distribucionEstados = [
      { nombre: 'Nuevo', valor: sinAsignar, color: '#6366f1' },
      { nombre: 'Asignado', valor: tickets.filter((t) => t.estado === ESTADOS.ASIGNADO).length, color: '#0284c7' },
      { nombre: 'En proceso', valor: enProceso, color: '#d97706' },
      { nombre: 'Pend. cierre', valor: pendientesCierre, color: '#7c3aed' },
      { nombre: 'Reabierto', valor: reabiertos, color: '#dc2626' },
      { nombre: 'Cerrado', valor: cerrados, color: '#059669' },
    ].filter((d) => d.valor > 0)

    // Tickets por sede
    const porSede = Object.entries(
      tickets.reduce((acc, t) => {
        acc[t.sede] = (acc[t.sede] || 0) + 1
        return acc
      }, {})
    ).map(([nombre, valor]) => ({ nombre: nombre.replace('VIJOSA ', ''), valor }))

    // Tiempo promedio de cierre en días
    const cerradosConFecha = tickets.filter((t) => t.estado === ESTADOS.CERRADO && t.fechaCierre)
    const tiempoPromedioCierre =
      cerradosConFecha.length > 0
        ? (
            cerradosConFecha.reduce((sum, t) => {
              return sum + (new Date(t.fechaCierre) - new Date(t.fechaCreacion)) / 86400000
            }, 0) / cerradosConFecha.length
          ).toFixed(1)
        : 0

    // Satisfacción promedio
    const calificados = tickets.filter((t) => t.calificacion !== null)
    const satisfaccionPromedio =
      calificados.length > 0
        ? (calificados.reduce((s, t) => s + t.calificacion, 0) / calificados.length).toFixed(1)
        : null

    // Tasa de reapertura
    const tasaReapertura = total > 0 ? ((reabiertos / total) * 100).toFixed(0) : 0

    return {
      total,
      abiertos,
      sinAsignar,
      enProceso,
      pendientesCierre,
      reabiertos,
      cerrados,
      porPrioridad,
      distribucionEstados,
      porSede,
      tiempoPromedioCierre,
      satisfaccionPromedio,
      tasaReapertura,
    }
  }, [tickets])

  return kpis
}
