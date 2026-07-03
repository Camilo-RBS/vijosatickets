import { useState, useCallback } from 'react'
import { ticketsMock } from '../models/mockData'
import {
  ESTADOS, crearTicket, generarCodigo, formatFecha, calcularCompromiso
} from '../models/ticketModel'

let contadorId = ticketsMock.length + 1

const ahora = () => formatFecha(new Date())

const agregarEvento = (ticket, estado, tipo, extra = {}) => ({
  ...ticket,
  contadoresEstado: {
    ...ticket.contadoresEstado,
    [estado]: ((ticket.contadoresEstado || {})[estado] || 0) + 1,
  },
  historicoEventos: [
    ...(ticket.historicoEventos || []),
    { estado, especialista: ticket.especialista || '', fecha: ahora(), tipo, ...extra },
  ],
})

export const useTickets = () => {
  const [tickets, setTickets] = useState(ticketsMock)
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null)
  const [filtros, setFiltros] = useState({
    busqueda: '',
    estado: 'Todos',
    prioridad: 'Todas',
    tipo: 'Todos',
  })

  const actualizarTicket = (id, cambios, callback) => {
    let actualizado
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        actualizado = { ...t, ...cambios }
        return actualizado
      })
    )
    setTicketSeleccionado((prev) => {
      if (prev?.id === id) return { ...prev, ...cambios }
      return prev
    })
  }

  const seleccionar = useCallback((ticket) => setTicketSeleccionado(ticket), [])

  // Solicitante crea ticket
  const crearNuevoTicket = useCallback((datos, usuario) => {
    const id = contadorId++
    const nuevo = {
      ...crearTicket(datos),
      id,
      codigo: generarCodigo(id),
      fecha: ahora(),
      historicoEventos: [{ estado: 'Nuevo', especialista: '', fecha: ahora(), tipo: 'creacion' }],
      contadoresEstado: { [ESTADOS.NUEVO]: 1 },
    }
    setTickets((prev) => [nuevo, ...prev])
    setTicketSeleccionado(nuevo)
    return nuevo
  }, [])

  // Coordinador asigna especialista + prioridad
  const asignarTicket = useCallback((ticketId, especialista, prioridad, usuario) => {
    const compromiso = calcularCompromiso(prioridad)
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const base = {
          ...t,
          especialista,
          prioridad,
          estado: ESTADOS.ASIGNADO,
          fechaAsignacion: ahora(),
          compromiso,
        }
        const final = agregarEvento(base, ESTADOS.ASIGNADO, 'asignacion_coordinador', { prioridad })
        setTicketSeleccionado((prev) => prev?.id === ticketId ? final : prev)
        return final
      })
    )
  }, [])

  // Especialista cambia estado (En proceso, En espera)
  const cambiarEstado = useCallback((ticketId, nuevoEstado, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const base = { ...t, estado: nuevoEstado }
        const final = agregarEvento(base, nuevoEstado, 'estado')
        setTicketSeleccionado((prev) => prev?.id === ticketId ? final : prev)
        return final
      })
    )
  }, [])

  // Especialista termina técnicamente el ticket
  const terminarTecnicamente = useCallback((ticketId, resultadoTecnico, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const base = {
          ...t,
          estado: ESTADOS.PENDIENTE_CALIFICACION,
          resultadoTecnico,
          fechaTerminado: ahora(),
        }
        const final = agregarEvento(base, ESTADOS.PENDIENTE_CALIFICACION, 'terminado_tecnico')
        setTicketSeleccionado((prev) => prev?.id === ticketId ? final : prev)
        return final
      })
    )
  }, [])

  // Solicitante califica y cierra el ticket
  const calificarTicket = useCallback((ticketId, ponderacion, comentarioCalificacion, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const base = {
          ...t,
          estado: ESTADOS.CERRADO,
          ponderacion,
          comentarioCalificacion,
          fechaCierre: ahora(),
        }
        const final = agregarEvento(base, ESTADOS.CERRADO, 'calificacion')
        setTicketSeleccionado((prev) => prev?.id === ticketId ? final : prev)
        return final
      })
    )
  }, [])

  // Solicitante reactiva ticket cerrado
  const reactivarTicket = useCallback((ticketId, motivo, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const base = {
          ...t,
          estado: ESTADOS.REACTIVADO,
          ponderacion: null,
          comentarioCalificacion: null,
          fechaCierre: null,
          descripcion: t.descripcion + '\n\nReapertura: ' + motivo,
        }
        const final = agregarEvento(base, ESTADOS.REACTIVADO, 'reactivacion', { motivo })
        setTicketSeleccionado((prev) => prev?.id === ticketId ? final : prev)
        return final
      })
    )
  }, [])

  // Coordinador cancela ticket
  const cancelarTicket = useCallback((ticketId, usuario) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const base = { ...t, estado: ESTADOS.CANCELADO }
        const final = agregarEvento(base, ESTADOS.CANCELADO, 'cancelacion')
        setTicketSeleccionado((prev) => prev?.id === ticketId ? final : prev)
        return final
      })
    )
  }, [])

  // Eliminar ticket
  const eliminarTicket = useCallback((ticketId) => {
    setTickets((prev) => prev.filter((t) => t.id !== ticketId))
    setTicketSeleccionado((prev) => (prev?.id === ticketId ? null : prev))
  }, [])

  // Borrar todos los datos
  const borrarTodo = useCallback(() => {
    setTickets([])
    setTicketSeleccionado(null)
  }, [])

  // Filtrado
  const ticketsFiltrados = tickets.filter((t) => {
    const { busqueda, estado, prioridad, tipo } = filtros
    const q = busqueda.toLowerCase()
    const coincideBusqueda =
      !q ||
      t.codigo?.toLowerCase().includes(q) ||
      t.titulo?.toLowerCase().includes(q) ||
      t.solicitante?.toLowerCase().includes(q) ||
      t.equipo?.toLowerCase().includes(q) ||
      t.sede?.toLowerCase().includes(q) ||
      (t.especialista && t.especialista.toLowerCase().includes(q))
    const coincideEstado = estado === 'Todos' || t.estado === estado
    const coincidePrioridad = prioridad === 'Todas' || t.prioridad === prioridad
    const coincideTipo = tipo === 'Todos' || t.tipo === tipo
    return coincideBusqueda && coincideEstado && coincidePrioridad && coincideTipo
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
    cambiarEstado,
    terminarTecnicamente,
    calificarTicket,
    reactivarTicket,
    cancelarTicket,
    eliminarTicket,
    borrarTodo,
  }
}
