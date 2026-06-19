import { useState } from 'react'
import { ESTADOS, ESPECIALISTAS, CLASE_ESTADO, CLASE_PRIORIDAD, formatFecha } from '../models/ticketModel'
import styles from './DetalleTicket.module.css'

const Campo = ({ label, valor }) => (
  <div className={styles.campo}>
    <span className={styles.campoLabel}>{label}</span>
    <span className={styles.campoValor}>{valor || '—'}</span>
  </div>
)

const Historial = ({ entradas }) => (
  <div className={styles.historial}>
    <h4 className={styles.historialTitulo}>Historial</h4>
    <div className={styles.timeline}>
      {[...entradas].reverse().map((e, i) => (
        <div key={i} className={styles.entrada}>
          <div className={styles.dot} />
          <div className={styles.entradaInfo}>
            <span className={styles.entradaAccion}>{e.accion}</span>
            <span className={styles.entradaMeta}>{e.usuario} · {formatFecha(e.fecha)}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
)

export default function DetalleTicket({ ticket, rol, usuarioActual, vm }) {
  const [especialistaSeleccionado, setEspecialistaSeleccionado] = useState('')
  const [notaEvidencia, setNotaEvidencia] = useState('')
  const [nombreEvidencia, setNombreEvidencia] = useState('')
  const [motivoReapertura, setMotivoReapertura] = useState('')
  const [calificacion, setCalificacion] = useState(0)

  if (!ticket) {
    return (
      <div className={styles.vacio}>
        <span>📋</span>
        <p>Selecciona un ticket para ver su detalle</p>
      </div>
    )
  }

  const esCoordinador = rol === 'Coordinador'
  const esEspecialista = rol === 'Especialista'
  const esSolicitante = rol === 'Solicitante'

  const handleAsignar = () => {
    if (!especialistaSeleccionado) return
    vm.asignarTicket(ticket.id, especialistaSeleccionado, usuarioActual)
    setEspecialistaSeleccionado('')
  }

  const handleEvidencia = () => {
    if (!notaEvidencia) return
    vm.adjuntarEvidencia(ticket.id, nombreEvidencia || 'evidencia.jpg', notaEvidencia, usuarioActual)
    setNotaEvidencia('')
    setNombreEvidencia('')
  }

  const handleReabrir = () => {
    vm.reabrirTicket(ticket.id, motivoReapertura, usuarioActual)
    setMotivoReapertura('')
  }

  return (
    <div className={styles.detalle}>
      {/* Encabezado */}
      <div className={styles.encabezado}>
        <div className={styles.codigoBadges}>
          <span className={styles.codigo}>{ticket.codigo}</span>
          <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
          <span className={`badge ${CLASE_ESTADO[ticket.estado]}`}>{ticket.estado}</span>
        </div>
        <h3 className={styles.titulo}>{ticket.titulo}</h3>
        <p className={styles.descripcion}>{ticket.descripcion}</p>
      </div>

      <div className={styles.divider} />

      {/* Información */}
      <div className={styles.grilla}>
        <Campo label="Sede" valor={ticket.sede} />
        <Campo label="Área" valor={ticket.area} />
        <Campo label="Equipo" valor={ticket.equipo} />
        <Campo label="Solicitante" valor={ticket.solicitante} />
        <Campo label="Especialista" valor={ticket.especialista} />
        <Campo label="Fecha creación" valor={formatFecha(ticket.fechaCreacion)} />
        {ticket.fechaAsignacion && <Campo label="Fecha asignación" valor={formatFecha(ticket.fechaAsignacion)} />}
        {ticket.fechaCierre && <Campo label="Fecha cierre" valor={formatFecha(ticket.fechaCierre)} />}
      </div>

      {/* Nota de cierre y evidencia */}
      {ticket.notaCierre && (
        <>
          <div className={styles.divider} />
          <div className={styles.notaCierre}>
            <span className={styles.notaLabel}>📎 Nota técnica de cierre</span>
            <p>{ticket.notaCierre}</p>
            {ticket.evidencia && (
              <span className={styles.evidenciaTag}>📷 {ticket.evidencia}</span>
            )}
          </div>
        </>
      )}

      {/* Calificación */}
      {ticket.calificacion && (
        <div className={styles.calificacion}>
          {'⭐'.repeat(ticket.calificacion)} <span>{ticket.calificacion}/5</span>
        </div>
      )}

      <div className={styles.divider} />

      {/* ===== Acciones por rol ===== */}

      {/* Coordinador: asignar ticket nuevo o reabierto */}
      {esCoordinador && (ticket.estado === ESTADOS.NUEVO || ticket.estado === ESTADOS.REABIERTO) && (
        <div className={styles.accion}>
          <label className={styles.accionLabel}>Asignar especialista</label>
          <select
            className="input-base"
            value={especialistaSeleccionado}
            onChange={(e) => setEspecialistaSeleccionado(e.target.value)}
          >
            <option value="">Seleccionar especialista…</option>
            {ESPECIALISTAS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
          <button className="btn btn-primario" onClick={handleAsignar} disabled={!especialistaSeleccionado}>
            Asignar
          </button>
        </div>
      )}

      {/* Coordinador: aprobar o rechazar cierre */}
      {esCoordinador && ticket.estado === ESTADOS.PENDIENTE_CIERRE && (
        <div className={styles.accion}>
          <label className={styles.accionLabel}>Revisión de cierre</label>
          <div className={styles.accionFila}>
            <button className="btn btn-acento" onClick={() => vm.cerrarTicket(ticket.id, usuarioActual)}>
              ✓ Autorizar cierre
            </button>
            <div style={{ flex: 1 }}>
              <input
                className="input-base"
                placeholder="Motivo de rechazo…"
                value={motivoReapertura}
                onChange={(e) => setMotivoReapertura(e.target.value)}
              />
            </div>
            <button className="btn btn-peligro" onClick={handleReabrir}>
              Rechazar
            </button>
          </div>
        </div>
      )}

      {/* Especialista: iniciar proceso */}
      {esEspecialista && ticket.estado === ESTADOS.ASIGNADO && (
        <div className={styles.accion}>
          <button className="btn btn-acento" onClick={() => vm.iniciarProceso(ticket.id, usuarioActual)}>
            ▶ Iniciar reparación
          </button>
        </div>
      )}

      {/* Especialista: adjuntar evidencia */}
      {esEspecialista && ticket.estado === ESTADOS.EN_PROCESO && (
        <div className={styles.accion}>
          <label className={styles.accionLabel}>Adjuntar evidencia y nota técnica</label>
          <input
            className="input-base"
            placeholder="Nombre del archivo de evidencia (foto, video…)"
            value={nombreEvidencia}
            onChange={(e) => setNombreEvidencia(e.target.value)}
            style={{ marginBottom: 6 }}
          />
          <textarea
            className="input-base"
            rows={3}
            placeholder="Descripción de la reparación realizada…"
            value={notaEvidencia}
            onChange={(e) => setNotaEvidencia(e.target.value)}
            style={{ resize: 'vertical', marginBottom: 8 }}
          />
          <button className="btn btn-acento" onClick={handleEvidencia} disabled={!notaEvidencia}>
            Solicitar cierre
          </button>
        </div>
      )}

      {/* Solicitante: calificar servicio */}
      {esSolicitante && ticket.estado === ESTADOS.CERRADO && !ticket.calificacion && (
        <div className={styles.accion}>
          <label className={styles.accionLabel}>Calificar servicio recibido</label>
          <div className={styles.estrellas}>
            {[1,2,3,4,5].map((n) => (
              <button
                key={n}
                className={`${styles.estrella} ${calificacion >= n ? styles.estrellaActiva : ''}`}
                onClick={() => setCalificacion(n)}
              >★</button>
            ))}
          </div>
          <button
            className="btn btn-primario"
            onClick={() => vm.calificarTicket(ticket.id, calificacion, usuarioActual)}
            disabled={!calificacion}
          >
            Enviar calificación
          </button>
        </div>
      )}

      <div className={styles.divider} />
      <Historial entradas={ticket.historial} />
    </div>
  )
}
