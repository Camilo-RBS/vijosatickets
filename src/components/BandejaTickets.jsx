import { ESTADOS, PRIORIDADES, TIPOS_TICKET, CLASE_ESTADO, CLASE_PRIORIDAD, diasDesde, estaVencido } from '../models/ticketModel'
import styles from './BandejaTickets.module.css'

const TicketCard = ({ ticket, seleccionado, onClick }) => {
  const dias = diasDesde(ticket.fecha)
  const vencido = estaVencido(ticket)

  return (
    <div
      className={`${styles.card} ${seleccionado ? styles.seleccionado : ''} ${vencido ? styles.vencido : ''}`}
      onClick={() => onClick(ticket)}
    >
      {/* Fila 1: código + badges */}
      <div className={styles.cardTop}>
        <div className={styles.badges}>
          <span className={styles.codigo}>{ticket.codigo}</span>
          <span className={`badge ${CLASE_PRIORIDAD[ticket.prioridad]}`}>{ticket.prioridad}</span>
          <span className={`badge ${CLASE_ESTADO[ticket.estado]}`}>{ticket.estado}</span>
          {ticket.ponderacion && <span className="badge badge-cerrado">★ {ticket.ponderacion}/5</span>}
          {vencido && <span className={styles.vencidoTag}>⚠ Vencido</span>}
        </div>
        <span className={`${styles.dias} ${dias > 3 ? styles.diasAlerta : ''}`}>
          {dias === 0 ? 'Hoy' : `Hace ${dias}d`}
        </span>
      </div>

      {/* Fila 2: título */}
      <p className={styles.titulo}>{ticket.titulo}</p>

      {/* Fila 3: descripción */}
      <p className={styles.descripcion}>
        {ticket.descripcion.slice(0, 100)}{ticket.descripcion.length > 100 ? '…' : ''}
      </p>

      {/* Fila 4: meta con labels en negrita */}
      <div className={styles.meta}>
        <span><strong>Sede:</strong> {ticket.sede}</span>
        <span className={styles.sep}>·</span>
        <span><strong>Solicitante:</strong> {ticket.solicitante}</span>
        <span className={styles.sep}>·</span>
        <span><strong>Área:</strong> {ticket.area}</span>
        <span className={styles.sep}>·</span>
        <span><strong>Equipo:</strong> {ticket.equipo}</span>
      </div>

      {/* Fila 5: especialista + tipo */}
      <div className={styles.metaSecundaria}>
        <span>
          <strong>Especialista:</strong>{' '}
          <span className={ticket.especialista ? styles.espNombre : styles.sinAsignar}>
            {ticket.especialista || 'Sin asignar'}
          </span>
        </span>
        <span className={styles.tipoTag}>{ticket.tipo}</span>
      </div>
    </div>
  )
}

export default function BandejaTickets({ tickets, ticketSeleccionado, filtros, setFiltros, onSeleccionar }) {
  const handleFiltro = (campo, valor) => setFiltros((f) => ({ ...f, [campo]: valor }))

  return (
    <div className={styles.bandeja}>
      {/* Encabezado */}
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Bandeja de tickets</h2>
          <p className={styles.sub}>Busca, filtra y consulta el estado de cada solicitud.</p>
        </div>
        <span className={styles.conteo}>{tickets.length} resultado{tickets.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Filtros — todos en una fila */}
      <div className={styles.filtros}>
        <input
          type="text"
          placeholder="Buscar por código, sede, solicitante…"
          className={`input-base ${styles.buscador}`}
          value={filtros.busqueda}
          onChange={(e) => handleFiltro('busqueda', e.target.value)}
        />
        <select className={`input-base ${styles.select}`} value={filtros.estado} onChange={(e) => handleFiltro('estado', e.target.value)}>
          <option value="Todos">Todos los estados</option>
          {Object.values(ESTADOS).map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
        <select className={`input-base ${styles.select}`} value={filtros.prioridad} onChange={(e) => handleFiltro('prioridad', e.target.value)}>
          <option value="Todas">Todas las prioridades</option>
          {Object.values(PRIORIDADES).map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className={`input-base ${styles.select}`} value={filtros.tipo} onChange={(e) => handleFiltro('tipo', e.target.value)}>
          <option value="Todos">Todos los tipos</option>
          {TIPOS_TICKET.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Lista */}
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
