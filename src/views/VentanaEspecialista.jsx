import { useState } from 'react'
import { ESTADOS, CLASE_ESTADO, CLASE_PRIORIDAD, diasDesde, formatFecha } from '../models/ticketModel'
import DetalleTicket from '../components/DetalleTicket'
import styles from './VentanaEspecialista.module.css'

export default function VentanaEspecialista({ vm, usuarioActual }) {
  const [ticketActivo, setTicketActivo] = useState(null)

  // Tickets asignados al especialista actual
  const misTickets = vm.tickets.filter(
    (t) =>
      t.especialista?.toLowerCase() === usuarioActual.toLowerCase() &&
      t.estado !== ESTADOS.CERRADO
  )

  const asignados = misTickets.filter((t) => t.estado === ESTADOS.ASIGNADO)
  const enProceso = misTickets.filter((t) => t.estado === ESTADOS.EN_PROCESO)
  const pendientesCierre = misTickets.filter((t) => t.estado === ESTADOS.PENDIENTE_CIERRE)

  const ticketActualizado = ticketActivo
    ? vm.tickets.find((t) => t.id === ticketActivo.id)
    : null

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <h2 className={styles.titulo}>Mi carga de trabajo</h2>
        <p className={styles.sub}>Tickets asignados a {usuarioActual}</p>
      </div>

      {/* Resumen */}
      <div className={styles.resumen}>
        <div className={`card ${styles.resumenCard}`}>
          <span className={styles.resumenNum} style={{ color: 'var(--estado-asignado)' }}>{asignados.length}</span>
          <span className={styles.resumenLabel}>Por iniciar</span>
        </div>
        <div className={`card ${styles.resumenCard}`}>
          <span className={styles.resumenNum} style={{ color: 'var(--estado-proceso)' }}>{enProceso.length}</span>
          <span className={styles.resumenLabel}>En reparación</span>
        </div>
        <div className={`card ${styles.resumenCard}`}>
          <span className={styles.resumenNum} style={{ color: 'var(--estado-pendiente)' }}>{pendientesCierre.length}</span>
          <span className={styles.resumenLabel}>Pend. aprobación</span>
        </div>
      </div>

      {misTickets.length === 0 ? (
        <div className={`card ${styles.vacio}`}>
          <span>✅</span>
          <p>No tienes tickets asignados pendientes</p>
        </div>
      ) : (
        <div className={styles.columnas}>
          <Columna
            titulo="Por iniciar"
            color="var(--estado-asignado)"
            tickets={asignados}
            onClick={setTicketActivo}
          />
          <Columna
            titulo="En reparación"
            color="var(--estado-proceso)"
            tickets={enProceso}
            onClick={setTicketActivo}
          />
          <Columna
            titulo="Pendiente aprobación"
            color="var(--estado-pendiente)"
            tickets={pendientesCierre}
            onClick={setTicketActivo}
          />
        </div>
      )}

      {/* Modal detalle */}
      {ticketActivo && (
        <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && setTicketActivo(null)}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <span className={styles.modalCode}>{ticketActivo.codigo}</span>
              <button className={styles.cerrar} onClick={() => setTicketActivo(null)}>✕</button>
            </div>
            <DetalleTicket
              ticket={ticketActualizado || ticketActivo}
              rol="Especialista"
              usuarioActual={usuarioActual}
              vm={vm}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function Columna({ titulo, color, tickets, onClick }) {
  return (
    <div className={styles.columna}>
      <div className={styles.columnaHeader} style={{ borderTopColor: color }}>
        <span className={styles.columnaTitulo}>{titulo}</span>
        <span className={styles.columnaCount} style={{ color }}>{tickets.length}</span>
      </div>
      <div className={styles.columnaBody}>
        {tickets.length === 0 ? (
          <p className={styles.columnaVacio}>Sin tickets</p>
        ) : (
          tickets.map((t) => {
            const dias = diasDesde(t.fechaCreacion)
            return (
              <div key={t.id} className={styles.tarjeta} onClick={() => onClick(t)}>
                <div className={styles.tarjetaTop}>
                  <span className={styles.codigo}>{t.codigo}</span>
                  <span className={`badge ${CLASE_PRIORIDAD[t.prioridad]}`}>{t.prioridad}</span>
                </div>
                <p className={styles.tarjetaTitulo}>{t.titulo}</p>
                <div className={styles.tarjetaMeta}>
                  <span>{t.sede.replace('VIJOSA ', '')}</span>
                  <span>·</span>
                  <span>{t.equipo}</span>
                  <span>·</span>
                  <span className={dias > 5 ? styles.diasAlerta : ''}>{dias}d</span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
