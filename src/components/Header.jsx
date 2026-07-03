import { NavLink } from 'react-router-dom'
import styles from './Header.module.css'

const TABS_COORDINADOR = [
  { to: '/',           label: 'Vista general', end: true },
  { to: '/coordinador',label: 'Coordinador' },
  { to: '/kpis',       label: 'Indicadores' },
  { to: '/usuarios',   label: 'Usuarios' },
]

const TABS_TECNICO = [
  { to: '/',     label: 'Mi trabajo', end: true },
  { to: '/kpis', label: 'Mis indicadores' },
]

const TABS_SOLICITANTE = [
  { to: '/', label: 'Mis solicitudes', end: true },
]

const LABEL_ROL = {
  coordinador: 'Coordinador',
  tecnico: 'Técnico',
  solicitante: 'Solicitante',
}

export default function Header({ currentUser, isCoordinador, isTecnico, isSolicitante, onLogout }) {
  const tabs = isCoordinador ? TABS_COORDINADOR
    : isTecnico ? TABS_TECNICO
    : TABS_SOLICITANTE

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

        <div className={styles.sesion}>
          <div className={styles.usuarioInfo}>
            <span className={styles.usuarioNombre}>{currentUser.nombre}</span>
            <span className={styles.rolBadge}>
              {LABEL_ROL[currentUser.rol] || currentUser.rol}
            </span>
          </div>
          <button className={styles.logoutBtn} onClick={onLogout} title="Cerrar sesión">
            Salir
          </button>
        </div>
      </div>

      <nav className={styles.nav}>
        {tabs.map((tab) => (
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
