import { useState } from 'react'
import styles from './LoginPage.module.css'

export default function LoginPage({ onLogin }) {
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!usuario.trim() || !password) {
      setError('Ingresa usuario y contraseña')
      return
    }
    setCargando(true)
    // Pequeña pausa para simular validación
    await new Promise((r) => setTimeout(r, 400))
    const result = onLogin(usuario, password)
    setCargando(false)
    if (!result.ok) setError(result.error)
  }

  return (
    <div className={styles.pagina}>
      <div className={styles.card}>
        {/* Logo / marca */}
        <div className={styles.marca}>
          <div className={styles.logo}>V</div>
          <div>
            <h1 className={styles.nombre}>Sistema de Tickets</h1>
            <p className={styles.empresa}>Laboratorios Vijosa</p>
          </div>
        </div>

        <div className={styles.divider} />

        <h2 className={styles.titulo}>Iniciar sesión</h2>
        <p className={styles.sub}>Ingresa tus credenciales para continuar</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.grupo}>
            <label className={styles.label}>Usuario</label>
            <input
              className={`input-base ${error ? styles.inputError : ''}`}
              type="text"
              placeholder="tu.usuario"
              value={usuario}
              onChange={(e) => { setUsuario(e.target.value); setError('') }}
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className={styles.grupo}>
            <label className={styles.label}>Contraseña</label>
            <input
              className={`input-base ${error ? styles.inputError : ''}`}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              autoComplete="current-password"
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={`btn btn-primario ${styles.btnSubmit}`}
            disabled={cargando}
          >
            {cargando ? 'Verificando…' : 'Ingresar'}
          </button>
        </form>

        <div className={styles.hint}>
          <p className={styles.hintTitulo}>Credenciales de demo</p>
          <table className={styles.hintTabla}>
            <thead>
              <tr><th>Rol</th><th>Usuario</th><th>Contraseña</th></tr>
            </thead>
            <tbody>
              <tr><td>Coordinador</td><td>coordinador</td><td>coord123</td></tr>
              <tr><td>Técnico</td><td>carlos.bonilla</td><td>tecnico123</td></tr>
              <tr><td>Técnico</td><td>cesar.hernandez</td><td>tecnico123</td></tr>
              <tr><td>Técnico</td><td>jose.trejo</td><td>tecnico123</td></tr>
              <tr><td>Solicitante</td><td>juan.martinez</td><td>sol123</td></tr>
              <tr><td>Solicitante</td><td>ana.garcia</td><td>sol123</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
