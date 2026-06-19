import { useState, useCallback } from 'react'
import { ticketsMock } from '../models/mockData'
import { ESTADOS, crearTicket, generarCodigo } from '../models/ticketModel'

let contadorId = ticketsMock.length + 1

const agregarEntradaHistorial = (ticket, accion, usuario) => ({
  ...ticket,
  historial: [
    ...ticket.historial,
    { fecha: new Date().toISOString(), accion, usuario },
  ],
})

export const useTickets = () => {
  const [tickets, setTickets] = useState(ticketsMock)
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null)
  const [filtros, setFiltros] = useState({
    busqueda: '',
    estado: 'Todos',
    prioridad: 'Todas',
    sede: 'Todas',
  })

  // Sincronizar ticket seleccionado cuando cambia la lista
  const seleccionar = useCallback((ticket) => {
    setTicketSeleccionado(ticket)
  }, [])

  // Crear un nuevo ticket
  const crearNuevoTicket = useCallback((datos, usuario) => {
    const id = contadorId++
    const nuevo = {
      ...crearTicket(datos),
      id,
      codigo: generarCodigo(id),
      historial: [{ fecha: new Date().toISOString(), accion: 'Ticket creado', usuario }],
    }
    setTickets((prev) => [nuevo, ...prev])
    setTicketSeleccionado(nuevo)
    return nuevo
  }, [])

  // Coordinador: asignar especialista
  const asignarTicket = useCallback((ticketId, especialista, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const actualizado = {
          ...t,
          especialista,
          estado: ESTADOS.ASIGNADO,
          fechaAsignacion: new Date().toISOString(),
        }
        const final = agregarEntradaHistorial(actualizado, `Asignado a ${especialista}`, usuario)
        setTicketSeleccionado(final)
        return final
      })
    )
  }, [])

  // Especialista: iniciar proceso de reparación
  const iniciarProceso = useCallback((ticketId, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const actualizado = { ...t, estado: ESTADOS.EN_PROCESO }
        const final = agregarEntradaHistorial(actualizado, 'Inicio de reparación', usuario)
        setTicketSeleccionado(final)
        return final
      })
    )
  }, [])

  // Especialista: adjuntar evidencia y solicitar cierre
  const adjuntarEvidencia = useCallback((ticketId, evidencia, nota, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const actualizado = {
          ...t,
          evidencia,
          notaCierre: nota,
          estado: ESTADOS.PENDIENTE_CIERRE,
        }
        const final = agregarEntradaHistorial(
          actualizado,
          'Evidencia adjunta — pendiente aprobación de cierre',
          usuario
        )
        setTicketSeleccionado(final)
        return final
      })
    )
  }, [])

  // Coordinador: autorizar cierre del ticket
  const cerrarTicket = useCallback((ticketId, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const actualizado = {
          ...t,
          estado: ESTADOS.CERRADO,
          fechaCierre: new Date().toISOString(),
        }
        const final = agregarEntradaHistorial(actualizado, 'Ticket cerrado', usuario)
        setTicketSeleccionado(final)
        return final
      })
    )
  }, [])

  // Coordinador: reabrir ticket rechazando el cierre
  const reabrirTicket = useCallback((ticketId, motivo, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const actualizado = {
          ...t,
          estado: ESTADOS.REABIERTO,
          evidencia: null,
          notaCierre: null,
        }
        const final = agregarEntradaHistorial(
          actualizado,
          `Ticket reabierto — ${motivo || 'reparación no efectiva'}`,
          usuario
        )
        setTicketSeleccionado(final)
        return final
      })
    )
  }, [])

  // Solicitante: calificar el servicio recibido
  const calificarTicket = useCallback((ticketId, calificacion, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const actualizado = { ...t, calificacion }
        const final = agregarEntradaHistorial(
          actualizado,
          `Servicio calificado: ${calificacion}/5`,
          usuario
        )
        setTicketSeleccionado(final)
        return final
      })
    )
  }, [])

  // Aplicar filtros a la lista
  const ticketsFiltrados = tickets.filter((t) => {
    const { busqueda, estado, prioridad, sede } = filtros
    const q = busqueda.toLowerCase()
    const coincideBusqueda =
      !q ||
      t.codigo.toLowerCase().includes(q) ||
      t.titulo.toLowerCase().includes(q) ||
      t.solicitante.toLowerCase().includes(q) ||
      (t.especialista && t.especialista.toLowerCase().includes(q))
    const coincideEstado = estado === 'Todos' || t.estado === estado
    const coincidePrioridad = prioridad === 'Todas' || t.prioridad === prioridad
    const coincideSede = sede === 'Todas' || t.sede === sede
    return coincideBusqueda && coincideEstado && coincidePrioridad && coincideSede
  })

  return {
    tickets,
    ticketsFiltrados,
    ticketSeleccionado,
    filtros,
    setFiltros,
    seleccionar,
    crearNuevoTicket,
    asignarTicket,
    iniciarProceso,
    adjuntarEvidencia,
    cerrarTicket,
    reabrirTicket,
    calificarTicket,
  }
}
