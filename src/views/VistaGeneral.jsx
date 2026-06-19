import { useState } from 'react'
import MetricasPanel from '../components/MetricasPanel'
import BandejaTickets from '../components/BandejaTickets'
import DetalleTicket from '../components/DetalleTicket'
import FormularioTicket from '../components/FormularioTicket'
import styles from './VistaGeneral.module.css'

export default function VistaGeneral({ vm, kpis, rol, usuarioActual }) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  const handleCrear = (datos, usuario) => {
    vm.crearNuevoTicket(datos, usuario)
    setMostrarFormulario(false)
  }

  return (
    <div className={styles.pagina}>
      {/* Barra de acciones */}
      <div className={styles.acciones}>
        <div className={styles.info}>
          <span className={styles.titulo}>Gestión de Tickets</span>
          <span className={styles.sub}>Sistema local de tickets — datos almacenados en sesión</span>
        </div>
        <div className={styles.botones}>
          <button
            className="btn btn-primario"
            onClick={() => setMostrarFormulario(true)}
          >
            + Nuevo ticket
          </button>
          <button className="btn btn-secundario" onClick={() => exportarCSV(vm.tickets)}>
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Métricas */}
      <MetricasPanel kpis={kpis} />

      {/* Layout split: bandeja + detalle */}
      <div className={styles.split}>
        <div className={`card ${styles.bandeja}`}>
          <BandejaTickets
            tickets={vm.ticketsFiltrados}
            ticketSeleccionado={vm.ticketSeleccionado}
            filtros={vm.filtros}
            setFiltros={vm.setFiltros}
            onSeleccionar={vm.seleccionar}
          />
        </div>

        <div className={`card ${styles.detalle}`}>
          <DetalleTicket
            ticket={vm.ticketSeleccionado}
            rol={rol}
            usuarioActual={usuarioActual}
            vm={vm}
          />
        </div>
      </div>

      {mostrarFormulario && (
        <FormularioTicket
          usuarioActual={usuarioActual}
          onCrear={handleCrear}
          onCancelar={() => setMostrarFormulario(false)}
        />
      )}
    </div>
  )
}

// Exportar lista de tickets como CSV
function exportarCSV(tickets) {
  const headers = ['Código', 'Título', 'Prioridad', 'Estado', 'Sede', 'Área', 'Equipo', 'Solicitante', 'Especialista', 'Fecha Creación', 'Fecha Cierre']
  const filas = tickets.map((t) => [
    t.codigo, t.titulo, t.prioridad, t.estado, t.sede, t.area, t.equipo,
    t.solicitante, t.especialista || '', t.fechaCreacion, t.fechaCierre || '',
  ])
  const csv = [headers, ...filas].map((f) => f.map((v) => `"${v}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tickets_vijosa_${new Date().toISOString().slice(0,10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
