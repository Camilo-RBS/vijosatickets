import { useState } from 'react'
import { ESTADOS, CLASE_ESTADO, CLASE_PRIORIDAD, ESPECIALISTAS, diasDesde } from '../models/ticketModel'
import DetalleTicket from '../components/DetalleTicket'
import styles from './VentanaCoordinador.module.css'

const SECCIONES = [
  { id: 'pendientes', label: 'Por asignar', estado: ESTADOS.NUEVO, color: 'var(--estado-nuevo)' },
  { id: 'reabiertos', label: 'Reabiertos', estado: ESTADOS.REABIERTO, color: 'var(--alta)' },
  { id: 'proceso', label: 'En proceso', estado: ESTADOS.EN_PROCESO, color: 'var(--estado-proceso)' },
  { id: 'cierre', label: 'Pendientes cierre', estado: ESTADOS.PENDIENTE_CIERRE, color: 'var(--estado-pendiente)' },
]

const FilaTicket = ({ ticket, onClick }) => {
  const dias = diasDesde(ticket.fechaCreacion)
  return (
    <div className={`${styles.fila} ${dias > 5 ? styles.filaAlerta : ''}`} onClick={() => onClick(ticket)}>
      <span className={styles.codigo}>{ticket.codigo}</span>
      <div className={styles.filaInfo}>
        <span className={styles.filaTitulo}>{ticket.titulo}</span>
        <span className={styles.filaMeta}>{ticket.sede} · {ticket.area}</span>
      </div>
      <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
      <span className={styles.filaDias} title="Días desde creación">{dias}d</span>
      {ticket.especialista
        ? <span className={styles.especialistaTag}>{ticket.especialista}</span>
        : <span className={styles.sinAsignar}>Sin asignar</span>
      }
    </div>
  )
}

export default function VentanaCoordinador({ vm, usuarioActual }) {
  const [seccionActiva, setSeccionActiva] = useState('pendientes')
  const [ticketActivo, setTicketActivo] = useState(null)

  const seccion = SECCIONES.find((s) => s.id === seccionActiva)
  const ticketsFiltrados = vm.tickets.filter((t) => t.estado === seccion.estado)

  const cerrarDetalle = () => setTicketActivo(null)

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <h2 className={styles.titulo}>Panel del Coordinador</h2>
        <p className={styles.sub}>Asigna, revisa y autoriza el cierre de tickets</p>
      </div>

      {/* Tabs de sección */}
      <div className={styles.tabs}>
        {SECCIONES.map((s) => {
          const count = vm.tickets.filter((t) => t.estado === s.estado).length
          return (
            <button
              key={s.id}
              className={`${styles.tab} ${seccionActiva === s.id ? styles.tabActivo : ''}`}
              onClick={() => setSeccionActiva(s.id)}
              style={seccionActiva === s.id ? { borderBottomColor: s.color } : {}}
            >
              {s.label}
              <span className={styles.tabCount} style={{ background: count > 0 ? s.color : 'var(--borde)', color: count > 0 ? '#fff' : 'var(--texto-claro)' }}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <div className={styles.contenido}>
        {/* Lista */}
        <div className={`card ${styles.lista}`}>
          {ticketsFiltrados.length === 0 ? (
            <div className="estado-vacio">
              <span>✅</span>
              <p>No hay tickets en esta categoría</p>
            </div>
          ) : (
            ticketsFiltrados.map((t) => (
              <FilaTicket
                key={t.id}
                ticket={t}
                onClick={(ticket) => setTicketActivo(ticket)}
              />
            ))
          )}
        </div>

        {/* Detalle lateral */}
        {ticketActivo && (
          <div className={`card ${styles.detalle}`}>
            <div className={styles.detalleHeader}>
              <span className={styles.detalleTitle}>{ticketActivo.codigo}</span>
              <button className={styles.cerrar} onClick={cerrarDetalle}>✕</button>
            </div>
            <DetalleTicket
              ticket={vm.tickets.find((t) => t.id === ticketActivo.id) || ticketActivo}
              rol="Coordinador"
              usuarioActual={usuarioActual}
              vm={{ ...vm, seleccionar: setTicketActivo }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
