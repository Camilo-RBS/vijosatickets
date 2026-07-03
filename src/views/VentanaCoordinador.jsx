import { useState } from 'react'
import { ESTADOS, CLASE_ESTADO, CLASE_PRIORIDAD, ESPECIALISTAS, PRIORIDADES, diasDesde, estaVencido } from '../models/ticketModel'
import DetalleTicket from '../components/DetalleTicket'
import styles from './VentanaCoordinador.module.css'

const TABS = [
  { id: 'asignar', label: 'Por asignar', estados: [ESTADOS.NUEVO, ESTADOS.EN_REVISION] },
  { id: 'reactivados', label: 'Reactivados', estados: [ESTADOS.REACTIVADO] },
  { id: 'gestion', label: 'En gestión', estados: [ESTADOS.ASIGNADO, ESTADOS.EN_PROCESO, ESTADOS.EN_ESPERA] },
  { id: 'pendientes', label: 'Pend. calificación', estados: [ESTADOS.PENDIENTE_CALIFICACION] },
  { id: 'cerrados', label: 'Cerrados', estados: [ESTADOS.CERRADO, ESTADOS.CANCELADO] },
]

const FilaTicket = ({ ticket, activo, onClick }) => {
  const vencido = estaVencido(ticket)
  const dias = diasDesde(ticket.fecha)
  return (
    <div
      className={`${styles.fila} ${activo ? styles.filaActiva : ''} ${vencido ? styles.filaVencida : ''}`}
      onClick={() => onClick(ticket)}
    >
      <div className={styles.filaIzq}>
        <span className={styles.filaCode}>{ticket.codigo}</span>
        <div className={styles.filaTextos}>
          <span className={styles.filaTitulo}>{ticket.titulo}</span>
          <span className={styles.filaMeta}>{ticket.sede} · {ticket.area}</span>
        </div>
      </div>
      <div className={styles.filaDer}>
        <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
        <span className={`badge ${CLASE_ESTADO[ticket.estado]}`}>{ticket.estado}</span>
        {ticket.especialista
          ? <span className={styles.esp}>{ticket.especialista}</span>
          : <span className={styles.sinEsp}>Sin asignar</span>}
        <span className={`${styles.dias} ${dias > 3 ? styles.diasAlerta : ''}`}>{dias === 0 ? 'Hoy' : `${dias}d`}</span>
        {vencido && <span className={styles.vencidoTag}>⚠</span>}
      </div>
    </div>
  )
}

export default function VentanaCoordinador({ vm, usuarioActual }) {
  const [tabActiva, setTabActiva] = useState('asignar')
  const [ticketActivo, setTicketActivo] = useState(null)

  const tab = TABS.find((t) => t.id === tabActiva)
  const ticketsFiltrados = vm.tickets.filter((t) => tab.estados.includes(t.estado))
  const ticketActualizado = ticketActivo ? vm.tickets.find((t) => t.id === ticketActivo.id) : null

  const handleSeleccionar = (ticket) => setTicketActivo(ticket)
  const handleEliminar = (id) => { vm.eliminarTicket(id); setTicketActivo(null) }

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Panel del Coordinador</h2>
          <p className={styles.sub}>Asigna especialistas, prioridades y supervisa el avance</p>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {TABS.map((t) => {
          const count = vm.tickets.filter((tk) => t.estados.includes(tk.estado)).length
          return (
            <button
              key={t.id}
              className={`${styles.tab} ${tabActiva === t.id ? styles.tabActivo : ''}`}
              onClick={() => { setTabActiva(t.id); setTicketActivo(null) }}
            >
              {t.label}
              {count > 0 && <span className={styles.tabBadge}>{count}</span>}
            </button>
          )
        })}
      </div>

      <div className={styles.split}>
        {/* Lista */}
        <div className={`card ${styles.lista}`}>
          {ticketsFiltrados.length === 0 ? (
            <div className="estado-vacio">
              <span>✅</span>
              <p>Sin tickets en esta categoría</p>
            </div>
          ) : (
            ticketsFiltrados.map((t) => (
              <FilaTicket
                key={t.id}
                ticket={t}
                activo={ticketActivo?.id === t.id}
                onClick={handleSeleccionar}
              />
            ))
          )}
        </div>

        {/* Detalle lateral */}
        <div className={`card ${styles.detalle}`}>
          <DetalleTicket
            ticket={ticketActualizado || ticketActivo}
            rol="Coordinador"
            usuarioActual={usuarioActual}
            vm={vm}
            onEliminar={handleEliminar}
          />
        </div>
      </div>
    </div>
  )
}
