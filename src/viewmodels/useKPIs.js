import { useMemo } from 'react'
import { ESTADOS, PRIORIDADES, estaVencido } from '../models/ticketModel'

// Suma histórica de un estado en todos los tickets
const sumarHistoricoEstado = (tickets, estado) =>
  tickets.reduce((total, t) => {
    const porEvento = (t.historicoEventos || []).filter(
      (ev) => ev.estado === estado || ev.tipo === 'reactivacion'
    ).filter((ev) => ev.estado === estado).length
    return total + Math.max((t.contadoresEstado || {})[estado] || 0, porEvento)
  }, 0)

// Contadores históricos por especialista
export const calcularHistoricoPorEspecialista = (tickets) => {
  const resumen = {}

  const asegurar = (nombre) => {
    const esp = nombre || 'Sin asignar'
    if (!resumen[esp]) {
      resumen[esp] = {
        Asignado: 0, 'En proceso': 0, 'En espera': 0,
        Reactivado: 0, 'Pendiente de calificación': 0, Cerrado: 0,
      }
    }
    return esp
  }

  tickets.forEach((t) => {
    const eventos = t.historicoEventos || []
    eventos.forEach((ev) => {
      const esp = asegurar(ev.especialista || t.especialista || 'Sin asignar')
      if (resumen[esp][ev.estado] !== undefined) resumen[esp][ev.estado] += 1
    })
  })

  return resumen
}

export const useKPIs = (tickets) => {
  const kpis = useMemo(() => {
    const total = tickets.length
    const cancelados = tickets.filter((t) => t.estado === ESTADOS.CANCELADO).length
    const cerrados = tickets.filter((t) => t.estado === ESTADOS.CERRADO).length
    const abiertos = tickets.filter(
      (t) => ![ESTADOS.CERRADO, ESTADOS.CANCELADO].includes(t.estado)
    ).length
    const sinAsignar = tickets.filter(
      (t) => !t.especialista && ![ESTADOS.CERRADO, ESTADOS.CANCELADO].includes(t.estado)
    ).length
    const enProceso = tickets.filter((t) => t.estado === ESTADOS.EN_PROCESO).length
    const pendientesCalif = tickets.filter((t) => t.estado === ESTADOS.PENDIENTE_CALIFICACION).length
    const reabiertos = sumarHistoricoEstado(tickets, ESTADOS.REACTIVADO)
    const vencidos = tickets.filter(estaVencido).length

    const baseCierre = Math.max(total - cancelados, 0)
    const pctCierre = baseCierre ? Math.round((cerrados / baseCierre) * 100) : 0

    const cerradosSinReapertura = tickets.filter(
      (t) => t.estado === ESTADOS.CERRADO && !((t.contadoresEstado || {})[ESTADOS.REACTIVADO])
    ).length
    const pctEfectividad = cerrados ? Math.round((cerradosSinReapertura / cerrados) * 100) : 0

    const calificados = tickets.filter((t) => t.ponderacion)
    const calificacionPromedio =
      calificados.length
        ? (calificados.reduce((s, t) => s + Number(t.ponderacion), 0) / calificados.length).toFixed(1)
        : null

    const porPrioridad = [
      { nombre: 'Sin asignar', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.SIN_ASIGNAR).length, color: '#475467' },
      { nombre: 'Baja', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.BAJA).length, color: '#059669' },
      { nombre: 'Media', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.MEDIA).length, color: '#0284c7' },
      { nombre: 'Alta', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.ALTA).length, color: '#d97706' },
      { nombre: 'Crítica', valor: tickets.filter((t) => t.prioridad === PRIORIDADES.CRITICA).length, color: '#dc2626' },
    ].filter((p) => p.valor > 0)

    const distribucionEstados = Object.values(ESTADOS).map((estado) => ({
      nombre: estado,
      valor: tickets.filter((t) => t.estado === estado).length,
    })).filter((d) => d.valor > 0)

    const porSede = Object.entries(
      tickets.reduce((acc, t) => {
        const sede = (t.sede || 'Sin sede').replace('VIJOSA ', '')
        acc[sede] = (acc[sede] || 0) + 1
        return acc
      }, {})
    ).map(([nombre, valor]) => ({ nombre, valor }))

    // KPI por especialista
    const historicoEsp = calcularHistoricoPorEspecialista(tickets)
    const kpiPorEspecialista = Object.entries(historicoEsp)
      .filter(([nombre]) => nombre !== 'Sin asignar')
      .map(([nombre, r]) => {
        const misTickets = tickets.filter((t) => t.especialista === nombre && t.ponderacion)
        const promRating = misTickets.length
          ? (misTickets.reduce((a, t) => a + Number(t.ponderacion), 0) / misTickets.length).toFixed(1)
          : null
        const terminados = r['Pendiente de calificación']
        const retrabajo = terminados
          ? Math.round((r['Reactivado'] / terminados) * 100)
          : r['Reactivado'] > 0 ? 100 : 0
        return {
          nombre, asignados: r['Asignado'], terminados,
          cerrados: r['Cerrado'], reaperturas: r['Reactivado'],
          pctRetrabajo: retrabajo, calificacion: promRating,
        }
      })

    // Tabla de reaperturas
    const reaperturas = []
    tickets.forEach((t) => {
      ;(t.historicoEventos || []).forEach((ev) => {
        if (ev.tipo === 'reactivacion' || ev.estado === ESTADOS.REACTIVADO) {
          reaperturas.push({
            codigo: t.codigo, titulo: t.titulo,
            fecha: ev.fecha, especialista: ev.especialista || t.especialista || 'Sin asignar',
            motivo: ev.motivo || 'Sin motivo registrado',
          })
        }
      })
    })

    return {
      total, abiertos, sinAsignar, enProceso, pendientesCalif,
      reabiertos, cerrados, cancelados, vencidos,
      pctCierre, pctEfectividad, calificacionPromedio,
      porPrioridad, distribucionEstados, porSede,
      kpiPorEspecialista, reaperturas,
    }
  }, [tickets])

  return kpis
}
