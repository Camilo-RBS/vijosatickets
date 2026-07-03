import { useState } from 'react'
import MetricasPanel from '../components/MetricasPanel'
import BandejaTickets from '../components/BandejaTickets'
import DetalleTicket from '../components/DetalleTicket'
import FormularioTicket from '../components/FormularioTicket'
import styles from './VistaGeneral.module.css'

export default function VistaGeneral({ vm, kpis, rol, usuarioActual }) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [confirmarBorrar, setConfirmarBorrar] = useState(false)

  const handleCrear = (datos, usuario) => {
    vm.crearNuevoTicket(datos, usuario)
    setMostrarFormulario(false)
  }

  const handleBorrarTodo = () => {
    vm.borrarTodo()
    setConfirmarBorrar(false)
  }

  const handleEliminar = (id) => {
    vm.eliminarTicket(id)
    vm.seleccionar(null)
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
          <button className="btn btn-primario" onClick={() => setMostrarFormulario(true)}>
            + Nuevo ticket
          </button>
          <button className="btn btn-secundario" onClick={() => exportarCSV(vm.tickets)}>
            Exportar CSV
          </button>
          <button className="btn btn-peligro btn-sm" onClick={() => setConfirmarBorrar(true)}>
            Borrar todo
          </button>
        </div>
      </div>

      {/* Métricas */}
      <MetricasPanel kpis={kpis} />

      {/* Split: bandeja izquierda (grande) + detalle derecho (fijo) */}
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
            onEliminar={handleEliminar}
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

      {confirmarBorrar && (
        <div className={styles.overlay} onClick={() => setConfirmarBorrar(false)}>
          <div className={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.confirmTitulo}>¿Borrar todos los tickets?</h3>
            <p className={styles.confirmSub}>Esta acción eliminará todos los datos y no se puede deshacer.</p>
            <div className={styles.confirmBotones}>
              <button className="btn btn-secundario" onClick={() => setConfirmarBorrar(false)}>Cancelar</button>
              <button className="btn btn-peligro" onClick={handleBorrarTodo}>Sí, borrar todo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function exportarCSV(tickets) {
  const headers = ['Código', 'Título', 'Tipo', 'Prioridad', 'Estado', 'Sede', 'Área', 'Equipo', 'Solicitante', 'Especialista', 'Reportado', 'Compromiso', 'Cerrado', 'Calificación']
  const filas = tickets.map((t) => [
    t.codigo, t.titulo, t.tipo, t.prioridad, t.estado, t.sede, t.area, t.equipo,
    t.solicitante, t.especialista || '', t.fecha, t.compromiso || '', t.fechaCierre || '', t.ponderacion || '',
  ])
  const csv = [headers, ...filas].map((f) => f.map((v) => `"${v}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tickets_vijosa_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
