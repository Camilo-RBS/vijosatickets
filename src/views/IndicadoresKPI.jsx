import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { estaVencido } from '../models/ticketModel'
import styles from './IndicadoresKPI.module.css'

const KpiCard = ({ titulo, valor, unidad, color, descripcion, alert }) => (
  <div className={`card ${styles.kpiCard} ${alert ? styles.kpiAlert : ''}`}>
    <span className={styles.kpiTitulo}>{titulo}</span>
    <div className={styles.kpiValorRow}>
      <span className={styles.kpiValor} style={{ color: color || 'var(--texto)' }}>
        {valor ?? '—'}
      </span>
      {unidad && <span className={styles.kpiUnidad}>{unidad}</span>}
    </div>
    {descripcion && <span className={styles.kpiDesc}>{descripcion}</span>}
  </div>
)

const TooltipCustom = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipLabel}>{label || payload[0].name}</span>
      <span className={styles.tooltipValor}>{payload[0].value}</span>
    </div>
  )
}

const COLORES_ESTADO = {
  'Nuevo': 'var(--estado-nuevo)',
  'En revisión': 'var(--estado-revision)',
  'Asignado': 'var(--estado-asignado)',
  'En proceso': 'var(--estado-proceso)',
  'En espera': 'var(--estado-espera)',
  'Reactivado': 'var(--estado-reactivado)',
  'Pendiente de calificación': 'var(--estado-pendiente)',
  'Cerrado': 'var(--estado-cerrado)',
  'Cancelado': 'var(--estado-cancelado)',
}

// ─── Vista del TÉCNICO: solo sus métricas personales ───────────────────────
function IndicadoresTecnico({ kpis, especialistaActual, ticketsPropios }) {
  const activos = (ticketsPropios || []).filter(
    (t) => !['Cerrado', 'Cancelado'].includes(t.estado)
  )
  const proxVencer = activos.filter((t) => {
    if (!t.compromiso) return false
    const diff = new Date(t.compromiso.replace(' ', 'T')) - new Date()
    return diff > 0 && diff < 86400000 * 2
  }).sort((a, b) => new Date(a.compromiso) - new Date(b.compromiso))

  const miEsp = (kpis.kpiPorEspecialista || []).find((e) => e.nombre === especialistaActual)

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Mis indicadores</h2>
          <p className={styles.sub}>{especialistaActual} · resumen de mi gestión</p>
        </div>
      </div>

      {/* KPIs personales */}
      <div className={styles.kpiGrid} style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <KpiCard titulo="Mis tickets activos" valor={kpis.abiertos} color="var(--estado-proceso)" descripcion="Pendientes de cierre" />
        <KpiCard titulo="Mis cerrados" valor={kpis.cerrados} color="var(--secundario)" descripcion="Completados en el período" />
        <KpiCard
          titulo="Vencidos"
          valor={kpis.vencidos}
          color={kpis.vencidos > 0 ? 'var(--critica)' : 'var(--estado-cerrado)'}
          alert={kpis.vencidos > 0}
          descripcion="Superaron su compromiso"
        />
        <KpiCard
          titulo="Mi calificación"
          valor={kpis.calificacionPromedio ? `${kpis.calificacionPromedio} / 5` : null}
          color="#f59e0b"
          descripcion="Promedio de satisfacción"
        />
      </div>

      <div className={styles.graficas}>
        {/* Mis tickets por prioridad */}
        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Mis tickets por prioridad</h3>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={kpis.porPrioridad} barSize={36}>
              <XAxis dataKey="nombre" tick={{ fontSize: 11, fill: 'var(--texto-suave)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--texto-claro)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<TooltipCustom />} cursor={{ fill: 'var(--fondo)' }} />
              <Bar dataKey="valor" radius={[4, 4, 0, 0]}>
                {(kpis.porPrioridad || []).map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución de estados de mis tickets */}
        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Mis tickets por estado</h3>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie
                data={(kpis.distribucionEstados || []).map((d) => ({ ...d, color: COLORES_ESTADO[d.nombre] || '#ccc' }))}
                cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}
                dataKey="valor" nameKey="nombre"
              >
                {(kpis.distribucionEstados || []).map((d, i) => (
                  <Cell key={i} fill={COLORES_ESTADO[d.nombre] || '#ccc'} />
                ))}
              </Pie>
              <Tooltip content={<TooltipCustom />} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: 'var(--texto-suave)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Mis estadísticas detalladas */}
      {miEsp && (
        <div className={`card ${styles.tabla}`}>
          <h3 className={styles.graficaTitulo}>Mi resumen de gestión</h3>
          <table className={styles.tableBase}>
            <thead>
              <tr>
                <th>Asignados</th>
                <th>Terminados</th>
                <th>Cerrados</th>
                <th>Reaperturas</th>
                <th>% Retrabajo</th>
                <th>Calificación</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{miEsp.asignados}</td>
                <td>{miEsp.terminados}</td>
                <td>{miEsp.cerrados}</td>
                <td>{miEsp.reaperturas}</td>
                <td>
                  <span className={`${styles.pct} ${miEsp.pctRetrabajo > 20 ? styles.pctAlto : ''}`}>
                    {miEsp.pctRetrabajo}%
                  </span>
                </td>
                <td>
                  {miEsp.calificacion
                    ? <span className={styles.rating}>⭐ {miEsp.calificacion}</span>
                    : <span className={styles.tablaVacio}>—</span>}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Próximos a vencer */}
      {proxVencer.length > 0 && (
        <div className={`card ${styles.tabla}`}>
          <h3 className={styles.graficaTitulo}>⚠ Próximos a vencer (48h)</h3>
          <table className={styles.tableBase}>
            <thead>
              <tr><th>Código</th><th>Título</th><th>Prioridad</th><th>Compromiso</th></tr>
            </thead>
            <tbody>
              {proxVencer.map((t) => (
                <tr key={t.id}>
                  <td className={styles.tdCode}>{t.codigo}</td>
                  <td>{t.titulo}</td>
                  <td>{t.prioridad}</td>
                  <td className={styles.tdFecha} style={{ color: 'var(--critica)', fontWeight: 600 }}>{t.compromiso}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── Vista del COORDINADOR: métricas globales ───────────────────────────────
export default function IndicadoresKPI({ kpis, rol, especialistaActual, ticketsPropios }) {
  if (rol === 'tecnico') {
    return (
      <IndicadoresTecnico
        kpis={kpis}
        especialistaActual={especialistaActual}
        ticketsPropios={ticketsPropios}
      />
    )
  }

  const dist = (kpis.distribucionEstados || []).map((d) => ({
    ...d, color: COLORES_ESTADO[d.nombre] || '#ccc',
  }))

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <h2 className={styles.titulo}>Indicadores de gestión</h2>
        <p className={styles.sub}>Métricas globales del sistema de tickets</p>
      </div>

      {/* KPIs principales */}
      <div className={styles.kpiGrid}>
        <KpiCard titulo="Total registrados" valor={kpis.total} unidad="tickets" descripcion="Acumulado del período" />
        <KpiCard titulo="Tickets abiertos" valor={kpis.abiertos} color="var(--estado-proceso)" descripcion="Pendientes de cierre" />
        <KpiCard
          titulo="Vencidos"
          valor={kpis.vencidos}
          color={kpis.vencidos > 0 ? 'var(--critica)' : 'var(--estado-cerrado)'}
          descripcion="Superaron su fecha de compromiso"
          alert={kpis.vencidos > 0}
        />
        <KpiCard titulo="% Cumplimiento" valor={`${kpis.pctCierre}%`} color="var(--secundario)" descripcion="Tickets cerrados sobre el total activo" />
        <KpiCard titulo="% Efectividad" valor={`${kpis.pctEfectividad}%`} color="var(--media)" descripcion="Cerrados sin reactivación" />
        <KpiCard
          titulo="Calificación promedio"
          valor={kpis.calificacionPromedio ? `${kpis.calificacionPromedio} / 5` : null}
          color="#f59e0b"
          descripcion="Satisfacción del servicio"
        />
      </div>

      {/* Gráficas */}
      <div className={styles.graficas}>
        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Distribución por estado</h3>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={dist} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="valor" nameKey="nombre">
                {dist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<TooltipCustom />} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: 'var(--texto-suave)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Tickets por prioridad</h3>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={kpis.porPrioridad} barSize={36}>
              <XAxis dataKey="nombre" tick={{ fontSize: 11, fill: 'var(--texto-suave)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--texto-claro)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<TooltipCustom />} cursor={{ fill: 'var(--fondo)' }} />
              <Bar dataKey="valor" radius={[4, 4, 0, 0]}>
                {(kpis.porPrioridad || []).map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`card ${styles.grafica}`}>
          <h3 className={styles.graficaTitulo}>Tickets por sede</h3>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={kpis.porSede} barSize={32} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--texto-claro)' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="nombre" type="category" tick={{ fontSize: 12, fill: 'var(--texto-suave)' }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<TooltipCustom />} cursor={{ fill: 'var(--fondo)' }} />
              <Bar dataKey="valor" fill="var(--primario)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabla KPI por especialista */}
      <div className={`card ${styles.tabla}`}>
        <h3 className={styles.graficaTitulo}>Desempeño por especialista</h3>
        {!kpis.kpiPorEspecialista?.length ? (
          <p className={styles.tablaVacio}>Sin datos de especialistas aún</p>
        ) : (
          <table className={styles.tableBase}>
            <thead>
              <tr>
                <th>Especialista</th>
                <th>Asignados</th>
                <th>Terminados</th>
                <th>Cerrados</th>
                <th>Reaperturas</th>
                <th>% Retrabajo</th>
                <th>Calificación</th>
              </tr>
            </thead>
            <tbody>
              {kpis.kpiPorEspecialista.map((e) => (
                <tr key={e.nombre}>
                  <td className={styles.tdEsp}>{e.nombre}</td>
                  <td>{e.asignados}</td>
                  <td>{e.terminados}</td>
                  <td>{e.cerrados}</td>
                  <td>{e.reaperturas}</td>
                  <td>
                    <span className={`${styles.pct} ${e.pctRetrabajo > 20 ? styles.pctAlto : ''}`}>
                      {e.pctRetrabajo}%
                    </span>
                  </td>
                  <td>
                    {e.calificacion
                      ? <span className={styles.rating}>⭐ {e.calificacion}</span>
                      : <span className={styles.tablaVacio}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Tabla de reaperturas */}
      {kpis.reaperturas?.length > 0 && (
        <div className={`card ${styles.tabla}`}>
          <h3 className={styles.graficaTitulo}>Historial de reaperturas</h3>
          <table className={styles.tableBase}>
            <thead>
              <tr>
                <th>Código</th>
                <th>Título</th>
                <th>Especialista</th>
                <th>Fecha</th>
                <th>Motivo</th>
              </tr>
            </thead>
            <tbody>
              {kpis.reaperturas.map((r, i) => (
                <tr key={i}>
                  <td className={styles.tdCode}>{r.codigo}</td>
                  <td>{r.titulo}</td>
                  <td>{r.especialista}</td>
                  <td className={styles.tdFecha}>{r.fecha}</td>
                  <td className={styles.tdMotivo}>{r.motivo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
