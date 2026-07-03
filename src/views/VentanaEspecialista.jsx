import { useState } from 'react'
import { ESTADOS, CLASE_PRIORIDAD, ESPECIALISTAS, diasDesde, estaVencido } from '../models/ticketModel'
import DetalleTicket from '../components/DetalleTicket'
import styles from './VentanaEspecialista.module.css'

const COLUMNAS = [
  { estado: ESTADOS.ASIGNADO, label: 'Asignado', color: 'var(--estado-asignado)' },
  { estado: ESTADOS.EN_PROCESO, label: 'En proceso', color: 'var(--estado-proceso)' },
  { estado: ESTADOS.EN_ESPERA, label: 'En espera', color: 'var(--estado-espera)' },
  { estado: ESTADOS.REACTIVADO, label: 'Reactivado', color: 'var(--estado-reactivado)' },
]

function TarjetaKanban({ ticket, onClick }) {
  const dias = diasDesde(ticket.fecha)
  const vencido = estaVencido(ticket)
  return (
    <div
      className={`${styles.tarjeta} ${vencido ? styles.tarjetaVencida : ''}`}
      onClick={() => onClick(ticket)}
    >
      <div className={styles.tarjetaTop}>
        <span className={styles.tarjetaCode}>{ticket.codigo}</span>
        <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
      </div>
      <p className={styles.tarjetaTitulo}>{ticket.titulo}</p>
      <div className={styles.tarjetaMeta}>
        <span>{ticket.sede?.replace('VIJOSA ', '')}</span>
        <span>·</span>
        <span>{ticket.equipo}</span>
      </div>
      <div className={styles.tarjetaFooter}>
        <span className={styles.tarjetaArea}>{ticket.area}</span>
        <span className={`${styles.tarjetaDias} ${dias > 3 ? styles.diasAlerta : ''}`}>
          {vencido ? '⚠ Vencido' : dias === 0 ? 'Hoy' : `${dias}d`}
        </span>
      </div>
    </div>
  )
}

export default function VentanaEspecialista({ vm, usuarioActual, especialistaFijo }) {
  const [especialistaVisto, setEspecialistaVisto] = useState(especialistaFijo || usuarioActual || ESPECIALISTAS[0])
  const [ticketActivo, setTicketActivo] = useState(null)

  const misTickets = vm.tickets.filter(
    (t) => t.especialista === especialistaVisto && ![ESTADOS.CERRADO, ESTADOS.CANCELADO].includes(t.estado)
  )

  const ticketActualizado = ticketActivo ? vm.tickets.find((t) => t.id === ticketActivo.id) : null

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Vista de especialista</h2>
          <p className={styles.sub}>Trabajo activo por técnico</p>
        </div>
        {!especialistaFijo ? (
          <div className={styles.selectorWrap}>
            <label className={styles.selectorLabel}>Especialista</label>
            <select
              className={`input-base ${styles.selector}`}
              value={especialistaVisto}
              onChange={(e) => { setEspecialistaVisto(e.target.value); setTicketActivo(null) }}
            >
              {ESPECIALISTAS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
        ) : (
          <div className={styles.selectorFijo}>
            <span className={styles.selectorLabel}>Técnico:</span>
            <strong>{especialistaFijo}</strong>
          </div>
        )}
      </div>

      {/* Resumen */}
      <div className={styles.resumen}>
        {COLUMNAS.map((c) => {
          const count = misTickets.filter((t) => t.estado === c.estado).length
          return (
            <div key={c.estado} className={`card ${styles.resumenCard}`}>
              <span className={styles.resumenNum} style={{ color: c.color }}>{count}</span>
              <span className={styles.resumenLabel}>{c.label}</span>
            </div>
          )
        })}
      </div>

      {/* Columnas Kanban */}
      {misTickets.length === 0 ? (
        <div className={`card ${styles.vacio}`}>
          <span>✅</span>
          <p>No hay tickets activos para {especialistaVisto}</p>
        </div>
      ) : (
        <div className={styles.columnas}>
          {COLUMNAS.map((c) => {
            const tkts = misTickets.filter((t) => t.estado === c.estado)
            return (
              <div key={c.estado} className={styles.columna}>
                <div className={styles.columnaHeader} style={{ borderTopColor: c.color }}>
                  <span className={styles.columnaTitulo}>{c.label}</span>
                  <span className={styles.columnaCount} style={{ color: c.color }}>{tkts.length}</span>
                </div>
                <div className={styles.columnaBody}>
                  {tkts.length === 0 ? (
                    <p className={styles.columnaVacio}>—</p>
                  ) : (
                    tkts.map((t) => (
                      <TarjetaKanban key={t.id} ticket={t} onClick={setTicketActivo} />
                    ))
                  )}
                </div>
              </div>
            )
          })}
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
            <div className={styles.modalCuerpo}>
              <DetalleTicket
                ticket={ticketActualizado || ticketActivo}
                rol="Especialista"
                usuarioActual={especialistaVisto}
                vm={vm}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
