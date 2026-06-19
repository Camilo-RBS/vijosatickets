import { ESTADOS, PRIORIDADES, SEDES, CLASE_ESTADO, CLASE_PRIORIDAD, diasDesde } from '../models/ticketModel'
import styles from './BandejaTickets.module.css'

const TicketCard = ({ ticket, seleccionado, onClick }) => {
  const dias = diasDesde(ticket.fechaCreacion)

  return (
    <div
      className={`${styles.card} ${seleccionado ? styles.seleccionado : ''}`}
      onClick={() => onClick(ticket)}
    >
      <div className={styles.cardTop}>
        <span className={styles.codigo}>{ticket.codigo}</span>
        <div className={styles.badges}>
          <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
          <span className={`badge ${CLASE_ESTADO[ticket.estado]}`}>{ticket.estado}</span>
        </div>
      </div>
      <p className={styles.titulo}>{ticket.titulo}</p>
      <div className={styles.cardMeta}>
        <span>{ticket.sede.replace('VIJOSA ', '')}</span>
        <span>·</span>
        <span>{ticket.solicitante}</span>
        {ticket.especialista && (
          <>
            <span>·</span>
            <span className={styles.especialista}>{ticket.especialista}</span>
          </>
        )}
      </div>
      <div className={styles.cardFooter}>
        <span className={styles.area}>{ticket.area}</span>
        <span className={`${styles.dias} ${dias > 5 ? styles.diasAlerta : ''}`}>
          {dias === 0 ? 'Hoy' : `Hace ${dias}d`}
        </span>
      </div>
    </div>
  )
}

export default function BandejaTickets({ tickets, ticketSeleccionado, filtros, setFiltros, onSeleccionar }) {
  const handleFiltro = (campo, valor) => setFiltros((f) => ({ ...f, [campo]: valor }))

  return (
    <div className={styles.bandeja}>
      <div className={styles.encabezado}>
        <h2 className={styles.titulo}>Bandeja de tickets</h2>
        <span className={styles.conteo}>{tickets.length} resultado{tickets.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={styles.filtros}>
        <input
          type="text"
          placeholder="Buscar por código, título, responsable…"
          className={`input-base ${styles.buscador}`}
          value={filtros.busqueda}
          onChange={(e) => handleFiltro('busqueda', e.target.value)}
        />
        <div className={styles.selects}>
          <select
            className={`input-base ${styles.select}`}
            value={filtros.estado}
            onChange={(e) => handleFiltro('estado', e.target.value)}
          >
            <option value="Todos">Todos los estados</option>
            {Object.values(ESTADOS).map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          <select
            className={`input-base ${styles.select}`}
            value={filtros.prioridad}
            onChange={(e) => handleFiltro('prioridad', e.target.value)}
          >
            <option value="Todas">Todas las prioridades</option>
            {Object.values(PRIORIDADES).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select
            className={`input-base ${styles.select}`}
            value={filtros.sede}
            onChange={(e) => handleFiltro('sede', e.target.value)}
          >
            <option value="Todas">Todas las sedes</option>
            {SEDES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.lista}>
        {tickets.length === 0 ? (
          <div className="estado-vacio">
            <span>🔍</span>
            <p>No se encontraron tickets con esos filtros</p>
          </div>
        ) : (
          tickets.map((t) => (
            <TicketCard
              key={t.id}
              ticket={t}
              seleccionado={ticketSeleccionado?.id === t.id}
              onClick={onSeleccionar}
            />
          ))
        )}
      </div>
    </div>
  )
}
