import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './viewmodels/useAuth'
import { useUsers } from './viewmodels/useUsers'
import { useTickets } from './viewmodels/useTickets'
import { useKPIs } from './viewmodels/useKPIs'
import Header from './components/Header'
import LoginPage from './views/LoginPage'
import VistaGeneral from './views/VistaGeneral'
import VentanaCoordinador from './views/VentanaCoordinador'
import VentanaEspecialista from './views/VentanaEspecialista'
import VentanaSolicitante from './views/VentanaSolicitante'
import IndicadoresKPI from './views/IndicadoresKPI'
import GestionUsuarios from './views/GestionUsuarios'
import styles from './App.module.css'

export default function App() {
  const auth = useAuth()
  const usersVM = useUsers()
  const vm = useTickets()

  // KPIs globales (para coordinador)
  const kpisGlobal = useKPIs(vm.tickets)

  // KPIs personales (para técnico — filtrado por su especialista)
  const ticketsPropios = (auth.isTecnico && auth.currentUser?.especialista)
    ? vm.tickets.filter((t) => t.especialista === auth.currentUser.especialista)
    : []
  const kpisPersonales = useKPIs(ticketsPropios)

  if (!auth.currentUser) {
    return <LoginPage onLogin={auth.login} />
  }

  const { isCoordinador, isTecnico, isSolicitante, currentUser } = auth

  return (
    <div className={styles.app}>
      <Header
        currentUser={currentUser}
        isCoordinador={isCoordinador}
        isTecnico={isTecnico}
        isSolicitante={isSolicitante}
        onLogout={auth.logout}
      />
      <main className={styles.main}>
        <Routes>
          {isCoordinador && (
            <>
              <Route
                path="/"
                element={
                  <VistaGeneral
                    vm={vm}
                    kpis={kpisGlobal}
                    rol="Coordinador"
                    usuarioActual={currentUser.nombre}
                  />
                }
              />
              <Route
                path="/coordinador"
                element={
                  <VentanaCoordinador
                    vm={vm}
                    usuarioActual={currentUser.nombre}
                  />
                }
              />
              <Route
                path="/kpis"
                element={<IndicadoresKPI kpis={kpisGlobal} rol="coordinador" />}
              />
              <Route
                path="/usuarios"
                element={<GestionUsuarios usersVM={usersVM} />}
              />
            </>
          )}

          {isTecnico && (
            <>
              <Route
                path="/"
                element={
                  <VentanaEspecialista
                    vm={vm}
                    usuarioActual={currentUser.nombre}
                    especialistaFijo={currentUser.especialista}
                  />
                }
              />
              <Route
                path="/kpis"
                element={
                  <IndicadoresKPI
                    kpis={kpisPersonales}
                    rol="tecnico"
                    especialistaActual={currentUser.especialista}
                    ticketsPropios={ticketsPropios}
                  />
                }
              />
            </>
          )}

          {isSolicitante && (
            <Route
              path="/"
              element={
                <VentanaSolicitante
                  vm={vm}
                  usuarioActual={currentUser.nombre}
                />
              }
            />
          )}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
