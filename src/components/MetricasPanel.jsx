import styles from './MetricasPanel.module.css'

const Metrica = ({ label, valor, color, sub }) => (
  <div className={styles.metrica}>
    <span className={styles.valor} style={{ color }}>{valor}</span>
    <span className={styles.label}>{label}</span>
    {sub && <span className={styles.sub}>{sub}</span>}
  </div>
)

export default function MetricasPanel({ kpis }) {
  return (
    <div className={styles.panel}>
      <Metrica label="Tickets abiertos" valor={kpis.abiertos} color="var(--texto)" />
      <div className={styles.divisor} />
      <Metrica label="Sin asignar" valor={kpis.sinAsignar} color="var(--estado-nuevo)" />
      <div className={styles.divisor} />
      <Metrica label="En proceso" valor={kpis.enProceso} color="var(--estado-proceso)" />
      <div className={styles.divisor} />
      <Metrica label="Pendientes calificación" valor={kpis.pendientesCalif} color="var(--estado-pendiente)" />
      <div className={styles.divisor} />
      <Metrica label="Vencidos" valor={kpis.vencidos} color={kpis.vencidos > 0 ? 'var(--critica)' : 'var(--texto-claro)'} />
      <div className={styles.divisor} />
      <Metrica label="Reabiertos (histórico)" valor={kpis.reabiertos} color="var(--alta)" />
      <div className={styles.divisor} />
      <Metrica label="Cerrados" valor={kpis.cerrados} color="var(--baja)" />
    </div>
  )
}
