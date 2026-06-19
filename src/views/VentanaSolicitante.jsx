import { useState } from 'react'
import { ESTADOS, CLASE_ESTADO, CLASE_PRIORIDAD, formatFecha } from '../models/ticketModel'
import FormularioTicket from '../components/FormularioTicket'
import DetalleTicket from '../components/DetalleTicket'
import styles from './VentanaSolicitante.module.css'

export default function VentanaSolicitante({ vm, usuarioActual }) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [ticketVisto, setTicketVisto] = useState(null)

  // Solo mostrar tickets del solicitante actual
  const misTickets = vm.tickets.filter(
    (t) => t.solicitante.toLowerCase() === usuarioActual.toLowerCase()
  )

  const handleCrear = (datos, usuario) => {
    vm.crearNuevoTicket(datos, usuario)
    setMostrarFormulario(false)
  }

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Mis solicitudes</h2>
          <p className={styles.sub}>Tickets registrados por {usuarioActual}</p>
        </div>
        <button className="btn btn-primario" onClick={() => setMostrarFormulario(true)}>
          + Reportar falla
        </button>
      </div>

      {misTickets.length === 0 ? (
        <div className={`card ${styles.vacio}`}>
          <span>📋</span>
          <p>No tienes tickets registrados aún.</p>
          <button className="btn btn-acento" onClick={() => setMostrarFormulario(true)}>
            Reportar primera falla
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {misTickets.map((t) => (
            <div
              key={t.id}
              className={`card ${styles.tarjeta}`}
              onClick={() => setTicketVisto(t)}
            >
              <div className={styles.tarjetaTop}>
                <span className={styles.codigo}>{t.codigo}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <span className={`badge ${CLASE_PRIORIDAD[t.prioridad]}`}>{t.prioridad}</span>
                  <span className={`badge ${CLASE_ESTADO[t.estado]}`}>{t.estado}</span>
                </div>
              </div>
              <h4 className={styles.tarjetaTitulo}>{t.titulo}</h4>
              <p className={styles.tarjetaDesc}>{t.descripcion.slice(0, 100)}…</p>
              <div className={styles.tarjetaMeta}>
                <span>{t.sede}</span>
                <span>·</span>
                <span>{t.equipo}</span>
              </div>
              <div className={styles.tarjetaFooter}>
                <span className={styles.fecha}>{formatFecha(t.fechaCreacion)}</span>
                {t.estado === ESTADOS.CERRADO && !t.calificacion && (
                  <span className={styles.pendienteCalif}>⭐ Pendiente calificar</span>
                )}
                {t.calificacion && (
                  <span className={styles.calificado}>{'⭐'.repeat(t.calificacion)} {t.calificacion}/5</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de detalle */}
      {ticketVisto && (
        <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && setTicketVisto(null)}>
          <div className={styles.detalleModal}>
            <div className={styles.detalleHeader}>
              <span className={styles.detalleTitle}>{ticketVisto.codigo}</span>
              <button className={styles.cerrar} onClick={() => setTicketVisto(null)}>✕</button>
            </div>
            <DetalleTicket
              ticket={ticketVisto}
              rol="Solicitante"
              usuarioActual={usuarioActual}
              vm={vm}
            />
          </div>
        </div>
      )}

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
