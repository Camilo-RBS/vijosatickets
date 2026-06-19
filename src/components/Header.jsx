import { NavLink } from 'react-router-dom'
import { ROLES } from '../models/ticketModel'
import styles from './Header.module.css'

const ICONOS_ROL = {
  [ROLES.SOLICITANTE]: '👤',
  [ROLES.COORDINADOR]: '🔧',
  [ROLES.ESPECIALISTA]: '⚙️',
  [ROLES.ING_MEJORA]: '📊',
}

const TABS = [
  { to: '/',            label: 'Vista general',    end: true },
  { to: '/coordinador', label: 'Coordinador' },
  { to: '/especialista',label: 'Especialista' },
  { to: '/solicitante', label: 'Solicitante' },
  { to: '/kpis',        label: 'Indicadores KPI' },
]

export default function Header({ rolActual, usuarioActual, cambiarRol }) {
  return (
    <header className={styles.header}>
      <div className={styles.top}>
        <div className={styles.marca}>
          <div className={styles.logo}>V</div>
          <div>
            <span className={styles.nombre}>Sistema de Tickets</span>
            <span className={styles.empresa}>Laboratorios Vijosa</span>
          </div>
        </div>

        <div className={styles.rolSelector}>
          <span className={styles.rolLabel}>Sesión como:</span>
          <div className={styles.roles}>
            {Object.values(ROLES).map((rol) => (
              <button
                key={rol}
                className={`${styles.rolBtn} ${rolActual === rol ? styles.rolActivo : ''}`}
                onClick={() => cambiarRol(rol)}
                title={rol}
              >
                {ICONOS_ROL[rol]} {rol}
              </button>
            ))}
          </div>
          <span className={styles.usuario}>{usuarioActual}</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `${styles.tab} ${isActive ? styles.tabActivo : ''}`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
