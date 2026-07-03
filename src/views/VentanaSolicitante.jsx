import { useState } from 'react'
import { ESTADOS, CLASE_ESTADO, CLASE_PRIORIDAD, formatFecha, estaVencido } from '../models/ticketModel'
import FormularioTicket from '../components/FormularioTicket'
import DetalleTicket from '../components/DetalleTicket'
import styles from './VentanaSolicitante.module.css'

export default function VentanaSolicitante({ vm, usuarioActual }) {
  const [busqueda, setBusqueda] = useState(usuarioActual || '')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [ticketVisto, setTicketVisto] = useState(null)

  const misTickets = vm.tickets.filter((t) =>
    busqueda.trim()
      ? t.solicitante.toLowerCase().includes(busqueda.toLowerCase())
      : true
  )

  const ticketActualizado = ticketVisto ? vm.tickets.find((t) => t.id === ticketVisto.id) : null

  const handleCrear = (datos, usuario) => {
    vm.crearNuevoTicket(datos, usuario)
    setMostrarFormulario(false)
  }

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Mis solicitudes</h2>
          <p className={styles.sub}>Consulta y reporta fallas por nombre de solicitante</p>
        </div>
        <button className="btn btn-primario" onClick={() => setMostrarFormulario(true)}>
          + Reportar falla
        </button>
      </div>

      {/* Buscador */}
      <div className={styles.buscadorWrap}>
        <input
          className={`input-base ${styles.buscador}`}
          placeholder="Escribir nombre del solicitante…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <span className={styles.buscadorCount}>{misTickets.length} ticket{misTickets.length !== 1 ? 's' : ''}</span>
      </div>

      {misTickets.length === 0 ? (
        <div className={`card ${styles.vacio}`}>
          <span>📋</span>
          <p>No hay tickets para "{busqueda}"</p>
          <button className="btn btn-acento" onClick={() => setMostrarFormulario(true)}>
            Reportar primera falla
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {misTickets.map((t) => {
            const vencido = estaVencido(t)
            const pendiente = t.estado === ESTADOS.PENDIENTE_CALIFICACION
            return (
              <div
                key={t.id}
                className={`card ${styles.tarjeta} ${vencido ? styles.tarjetaVencida : ''} ${pendiente ? styles.tarjetaPendiente : ''}`}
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
                <p className={styles.tarjetaDesc}>{t.descripcion.slice(0, 90)}{t.descripcion.length > 90 ? '…' : ''}</p>

                {t.resultadoTecnico && (
                  <p className={styles.resultado}>🔧 {t.resultadoTecnico.slice(0, 80)}…</p>
                )}

                <div className={styles.tarjetaMeta}>
                  <span>{t.sede}</span>
                  <span>·</span>
                  <span>{t.equipo}</span>
                  {t.especialista && <><span>·</span><span className={styles.esp}>{t.especialista}</span></>}
                </div>
                <div className={styles.tarjetaFooter}>
                  <span className={styles.fecha}>{t.fecha}</span>
                  <div className={styles.footerRight}>
                    {vencido && <span className={styles.tagVencido}>⚠ Vencido</span>}
                    {pendiente && <span className={styles.tagCalif}>⭐ Calificar</span>}
                    {t.ponderacion && (
                      <span className={styles.calificado}>{'⭐'.repeat(t.ponderacion)} {t.ponderacion}/5</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal de detalle */}
      {ticketVisto && (
        <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && setTicketVisto(null)}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <span className={styles.modalCode}>{ticketVisto.codigo}</span>
              <button className={styles.cerrar} onClick={() => setTicketVisto(null)}>✕</button>
            </div>
            <div className={styles.modalCuerpo}>
              <DetalleTicket
                ticket={ticketActualizado || ticketVisto}
                rol="Solicitante"
                usuarioActual={busqueda || usuarioActual}
                vm={vm}
              />
            </div>
          </div>
        </div>
      )}

      {mostrarFormulario && (
        <FormularioTicket
          usuarioActual={busqueda || usuarioActual}
          onCrear={handleCrear}
          onCancelar={() => setMostrarFormulario(false)}
        />
      )}
    </div>
  )
}
