import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import styles from './IndicadoresKPI.module.css'

const KpiCard = ({ titulo, valor, unidad, color, descripcion }) => (
  <div className={`card ${styles.kpiCard}`}>
    <span className={styles.kpiTitulo}>{titulo}</span>
    <div className={styles.kpiValorRow}>
      <span className={styles.kpiValor} style={{ color }}>{valor ?? '—'}</span>
      {unidad && <span className={styles.kpiUnidad}>{unidad}</span>}
    </div>
    {descripcion && <span className={styles.kpiDesc}>{descripcion}</span>}
  </div>
)

const TooltipPersonalizado = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipLabel}>{label || payload[0].name}</span>
      <span className={styles.tooltipValor}>{payload[0].value}</span>
    </div>
  )
}

export default function IndicadoresKPI({ kpis }) {
  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <h2 className={styles.titulo}>Indicadores KPI</h2>
        <p className={styles.sub}>Panel de seguimiento en tiempo real</p>
      </div>

      {/* KPIs principales */}
      <div className={styles.kpiGrid}>
        <KpiCard
          titulo="Tiempo promedio de cierre"
          valor={kpis.tiempoPromedioCierre}
          unidad="días"
          color="var(--primario)"
          descripcion="Desde creación hasta cierre aprobado"
        />
        <KpiCard
          titulo="Satisfacción del servicio"
          valor={kpis.satisfaccionPromedio}
          unidad="/ 5"
          color="var(--media)"
          descripcion="Promedio de calificaciones recibidas"
        />
        <KpiCard
          titulo="Tasa de reapertura"
          valor={`${kpis.tasaReapertura}%`}
          color={kpis.tasaReapertura > 20 ? 'var(--alta)' : 'var(--baja)'}
          descripcion="% de tickets que debieron reabrirse"
        />
        <KpiCard
          titulo="Total registrado"
          valor={kpis.total}
          unidad="tickets"
          color="var(--texto)"
          descripcion="Acumulado del período"
        />
      </div>

      {/* Gráficas */}
      <div className={styles.graficas}>
        {/* Distribución por estado */}
        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Distribución por estado</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={kpis.distribucionEstados}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="valor"
                nameKey="nombre"
              >
                {kpis.distribucionEstados.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<TooltipPersonalizado />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(v) => <span style={{ fontSize: 11, color: 'var(--texto-suave)' }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Tickets por prioridad */}
        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Tickets por prioridad</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={kpis.porPrioridad} barSize={36}>
              <XAxis dataKey="nombre" tick={{ fontSize: 12, fill: 'var(--texto-suave)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--texto-claro)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<TooltipPersonalizado />} cursor={{ fill: 'var(--fondo)' }} />
              <Bar dataKey="valor" radius={[4, 4, 0, 0]}>
                {kpis.porPrioridad.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tickets por sede */}
        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Tickets por sede</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={kpis.porSede} barSize={32} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--texto-claro)' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="nombre" type="category" tick={{ fontSize: 12, fill: 'var(--texto-suave)' }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<TooltipPersonalizado />} cursor={{ fill: 'var(--fondo)' }} />
              <Bar dataKey="valor" fill="var(--primario)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabla resumen por prioridad */}
      <div className={`card ${styles.tabla}`}>
        <h3 className={styles.graficaTitulo}>Resumen por prioridad</h3>
        <table className={styles.tableBase}>
          <thead>
            <tr>
              <th>Prioridad</th>
              <th>Total</th>
              <th>Abiertos</th>
              <th>Cerrados</th>
            </tr>
          </thead>
          <tbody>
            {kpis.porPrioridad.map((p) => (
              <tr key={p.nombre}>
                <td><span className={`badge badge-${p.nombre.toLowerCase()}`}>{p.nombre}</span></td>
                <td>{p.valor}</td>
                <td>—</td>
                <td>—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
