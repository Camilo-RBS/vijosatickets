import { Routes, Route, Navigate } from 'react-router-dom'
import { useTickets } from './viewmodels/useTickets'
import { useKPIs } from './viewmodels/useKPIs'
import { useRol } from './viewmodels/useRol'
import Header from './components/Header'
import VistaGeneral from './views/VistaGeneral'
import VentanaSolicitante from './views/VentanaSolicitante'
import VentanaCoordinador from './views/VentanaCoordinador'
import VentanaEspecialista from './views/VentanaEspecialista'
import IndicadoresKPI from './views/IndicadoresKPI'
import styles from './App.module.css'

export default function App() {
  const vm = useTickets()
  const kpis = useKPIs(vm.tickets)
  const { rolActual, usuarioActual, cambiarRol } = useRol()

  return (
    <div className={styles.app}>
      <Header
        rolActual={rolActual}
        usuarioActual={usuarioActual}
        cambiarRol={cambiarRol}
      />
      <main className={styles.main}>
        <Routes>
          <Route
            path="/"
            element={
              <VistaGeneral
                vm={vm}
                kpis={kpis}
                rol={rolActual}
                usuarioActual={usuarioActual}
              />
            }
          />
          <Route
            path="/coordinador"
            element={
              <VentanaCoordinador
                vm={vm}
                usuarioActual={usuarioActual}
              />
            }
          />
          <Route
            path="/especialista"
            element={
              <VentanaEspecialista
                vm={vm}
                usuarioActual={usuarioActual}
              />
            }
          />
          <Route
            path="/solicitante"
            element={
              <VentanaSolicitante
                vm={vm}
                usuarioActual={usuarioActual}
              />
            }
          />
          <Route
            path="/kpis"
            element={<IndicadoresKPI kpis={kpis} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
