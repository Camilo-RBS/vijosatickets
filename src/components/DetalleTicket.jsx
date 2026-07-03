import { useState } from 'react'
import { ESTADOS, ESPECIALISTAS, PRIORIDADES, CLASE_ESTADO, CLASE_PRIORIDAD, ESTADOS_ESPECIALISTA } from '../models/ticketModel'
import styles from './DetalleTicket.module.css'

const Campo = ({ label, valor }) => (
  <div className={styles.campo}>
    <span className={styles.campoLabel}>{label}:</span>
    <span className={styles.campoValor}>{valor || '—'}</span>
  </div>
)

const Historial = ({ entradas }) => (
  <div className={styles.historial}>
    <p className={styles.historialTitulo}>Historial de eventos</p>
    <div className={styles.timeline}>
      {[...entradas].reverse().map((e, i) => (
        <div key={i} className={styles.entrada}>
          <div className={styles.dot} />
          <div className={styles.entradaInfo}>
            <span className={styles.entradaAccion}>{e.estado}</span>
            <span className={styles.entradaMeta}>
              {e.especialista || 'Sistema'} · {e.fecha}
              {e.motivo && <em> — {e.motivo}</em>}
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
)

export default function DetalleTicket({ ticket, rol, usuarioActual, vm, onEliminar }) {
  const [especialista, setEspecialista] = useState('')
  const [prioridad, setPrioridad] = useState(PRIORIDADES.MEDIA)
  const [resultadoTecnico, setResultadoTecnico] = useState('')
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [ponderacion, setPonderacion] = useState(0)
  const [comentario, setComentario] = useState('')
  const [motivoReactivacion, setMotivoReactivacion] = useState('')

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

  const imprimirTicket = () => {
    const w = window.open('', '_blank')
    w.document.write(`<html><head><title>${ticket.codigo}</title>
      <style>body{font-family:Arial;padding:24px}h1{color:#123c69}.row{margin-bottom:8px}strong{min-width:160px;display:inline-block}</style>
      </head><body><h1>${ticket.codigo} — ${ticket.titulo}</h1>
      <div class="row"><strong>Sede:</strong> ${ticket.sede}</div>
      <div class="row"><strong>Solicitante:</strong> ${ticket.solicitante}</div>
      <div class="row"><strong>Área:</strong> ${ticket.area}</div>
      <div class="row"><strong>Equipo:</strong> ${ticket.equipo}</div>
      <div class="row"><strong>Tipo:</strong> ${ticket.tipo}</div>
      <div class="row"><strong>Prioridad:</strong> ${ticket.prioridad}</div>
      <div class="row"><strong>Estado:</strong> ${ticket.estado}</div>
      <div class="row"><strong>Especialista:</strong> ${ticket.especialista || 'Sin asignar'}</div>
      <div class="row"><strong>Reportado:</strong> ${ticket.fecha}</div>
      <div class="row"><strong>Compromiso:</strong> ${ticket.compromiso || '—'}</div>
      <div class="row"><strong>Descripción:</strong><br>${ticket.descripcion}</div>
      ${ticket.resultadoTecnico ? `<div class="row"><strong>Resultado técnico:</strong><br>${ticket.resultadoTecnico}</div>` : ''}
      ${ticket.ponderacion ? `<div class="row"><strong>Calificación:</strong> ${ticket.ponderacion}/5</div>` : ''}
      </body></html>`)
    w.document.close()
    w.print()
  }

  return (
    <div className={styles.detalle}>
      <div className={styles.header}>
        <h3 className={styles.headerTitulo}>Detalle del ticket</h3>
      </div>

      <div className={styles.cuerpo}>
        {/* Badges */}
        <div className={styles.badges}>
          <span className={styles.codigo}>{ticket.codigo}</span>
          <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
          <span className={`badge ${CLASE_ESTADO[ticket.estado]}`}>{ticket.estado}</span>
        </div>

        {/* Título y descripción */}
        <h4 className={styles.titulo}>{ticket.titulo}</h4>
        <p className={styles.descripcion}>{ticket.descripcion}</p>

        <div className={styles.divider} />

        {/* Campos: label: valor en filas */}
        <div className={styles.campos}>
          <Campo label="Sede" valor={ticket.sede} />
          <Campo label="Solicitante" valor={ticket.solicitante} />
          <Campo label="Área" valor={ticket.area} />
          <Campo label="Equipo" valor={ticket.equipo} />
          <Campo label="Tipo" valor={ticket.tipo} />
          <Campo label="Especialista" valor={ticket.especialista || 'Sin asignar'} />
          <Campo label="Reportado" valor={ticket.fecha} />
          <Campo label="Compromiso" valor={ticket.compromiso} />
          {ticket.fechaAsignacion && <Campo label="Fecha asignación" valor={ticket.fechaAsignacion} />}
          {ticket.fechaTerminado && <Campo label="Terminado" valor={ticket.fechaTerminado} />}
          {ticket.fechaCierre && <Campo label="Fecha cierre" valor={ticket.fechaCierre} />}
        </div>

        {/* Resultado técnico */}
        {ticket.resultadoTecnico && (
          <>
            <div className={styles.divider} />
            <div className={styles.bloque}>
              <p className={styles.bloqueLabel}>🔧 Resultado técnico</p>
              <p className={styles.bloqueTexto}>{ticket.resultadoTecnico}</p>
            </div>
          </>
        )}

        {/* Calificación */}
        {ticket.ponderacion && (
          <div className={styles.calificacion}>
            <span className={styles.estrellas}>{'⭐'.repeat(ticket.ponderacion)}</span>
            <span className={styles.calNum}>{ticket.ponderacion}/5</span>
            {ticket.comentarioCalificacion && (
              <p className={styles.calComentario}>"{ticket.comentarioCalificacion}"</p>
            )}
          </div>
        )}

        <div className={styles.divider} />

        {/* ACCIONES POR ROL */}

        {esCoordinador && [ESTADOS.NUEVO, ESTADOS.EN_REVISION, ESTADOS.REACTIVADO].includes(ticket.estado) && (
          <div className={styles.accion}>
            <p className={styles.accionLabel}>Asignar especialista y prioridad</p>
            <select className="input-base" value={especialista} onChange={(e) => setEspecialista(e.target.value)}>
              <option value="">Seleccionar especialista…</option>
              {ESPECIALISTAS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
            <select className="input-base" value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
              {[PRIORIDADES.BAJA, PRIORIDADES.MEDIA, PRIORIDADES.ALTA, PRIORIDADES.CRITICA].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <div className={styles.accionBotones}>
              <button className="btn btn-primario" onClick={() => vm.asignarTicket(ticket.id, especialista, prioridad, usuarioActual)} disabled={!especialista}>Asignar</button>
              <button className="btn btn-peligro btn-sm" onClick={() => vm.cancelarTicket(ticket.id, usuarioActual)}>Cancelar ticket</button>
            </div>
          </div>
        )}

        {esCoordinador && [ESTADOS.ASIGNADO, ESTADOS.EN_PROCESO, ESTADOS.EN_ESPERA].includes(ticket.estado) && (
          <div className={styles.accion}>
            <p className={styles.accionLabel}>Reasignar / escalar a otro técnico</p>
            <p className={styles.accionSub}>Actual: <strong>{ticket.especialista}</strong></p>
            <select className="input-base" value={especialista} onChange={(e) => setEspecialista(e.target.value)}>
              <option value="">Seleccionar nuevo especialista…</option>
              {ESPECIALISTAS.filter((e) => e !== ticket.especialista).map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
            <div className={styles.accionBotones}>
              <button
                className="btn btn-acento"
                onClick={() => { if (especialista) vm.asignarTicket(ticket.id, especialista, ticket.prioridad, usuarioActual) }}
                disabled={!especialista}
              >
                Reasignar
              </button>
              <button className="btn btn-peligro btn-sm" onClick={() => vm.cancelarTicket(ticket.id, usuarioActual)}>Cancelar ticket</button>
            </div>
          </div>
        )}

        {esEspecialista && ESTADOS_ESPECIALISTA.includes(ticket.estado) && (
          <div className={styles.accion}>
            <p className={styles.accionLabel}>Actualizar estado</p>
            <div className={styles.accionBotones}>
              <select className="input-base" value={nuevoEstado || ticket.estado} onChange={(e) => setNuevoEstado(e.target.value)}>
                {ESTADOS_ESPECIALISTA.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
              <button className="btn btn-acento btn-sm" onClick={() => vm.cambiarEstado(ticket.id, nuevoEstado || ticket.estado, usuarioActual)}>Aplicar</button>
            </div>
            <p className={styles.accionLabel} style={{ marginTop: 8 }}>Terminar trabajo técnico</p>
            <textarea className="input-base" rows={3} placeholder="Trabajo realizado, repuestos, condición final…" value={resultadoTecnico} onChange={(e) => setResultadoTecnico(e.target.value)} style={{ resize: 'vertical' }} />
            <button className="btn btn-acento" onClick={() => { if (!resultadoTecnico.trim()) return; vm.terminarTecnicamente(ticket.id, resultadoTecnico, usuarioActual); setResultadoTecnico('') }} disabled={!resultadoTecnico.trim()}>Terminar trabajo</button>
          </div>
        )}

        {esSolicitante && ticket.estado === ESTADOS.PENDIENTE_CALIFICACION && (
          <div className={styles.accion}>
            <p className={styles.accionLabel}>Calificar trabajo realizado</p>
            <div className={styles.estrellasBtns}>
              {[1,2,3,4,5].map((n) => (
                <button key={n} className={`${styles.estrella} ${ponderacion >= n ? styles.estrellaActiva : ''}`} onClick={() => setPonderacion(n)}>★</button>
              ))}
            </div>
            <textarea className="input-base" rows={2} placeholder="Comentario de evaluación…" value={comentario} onChange={(e) => setComentario(e.target.value)} style={{ resize: 'vertical' }} />
            <button className="btn btn-primario" onClick={() => { if (!ponderacion || !comentario.trim()) return; vm.calificarTicket(ticket.id, ponderacion, comentario, usuarioActual) }} disabled={!ponderacion || !comentario.trim()}>Calificar y cerrar</button>
          </div>
        )}

        {esSolicitante && ticket.estado === ESTADOS.CERRADO && (
          <div className={styles.accion}>
            <p className={styles.accionLabel}>Reabrir ticket</p>
            <input className="input-base" placeholder="Motivo de reapertura…" value={motivoReactivacion} onChange={(e) => setMotivoReactivacion(e.target.value)} />
            <button className="btn btn-peligro" onClick={() => { if (!motivoReactivacion.trim()) return; vm.reactivarTicket(ticket.id, motivoReactivacion, usuarioActual); setMotivoReactivacion('') }} disabled={!motivoReactivacion.trim()}>Reabrir ticket</button>
          </div>
        )}

        {/* Botones generales */}
        <div className={styles.botonesGen}>
          <button className="btn btn-secundario btn-sm" onClick={imprimirTicket}>Imprimir</button>
          {esCoordinador && (
            <button className="btn btn-peligro btn-sm" onClick={() => onEliminar?.(ticket.id)}>Eliminar</button>
          )}
        </div>

        <div className={styles.divider} />
        <Historial entradas={ticket.historicoEventos || []} />
      </div>
    </div>
  )
}
