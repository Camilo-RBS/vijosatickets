import { useState } from 'react'
import { PRIORIDADES, SEDES, AREAS, TIPOS_EQUIPO } from '../models/ticketModel'
import styles from './FormularioTicket.module.css'

const campoVacio = {
  titulo: '',
  descripcion: '',
  prioridad: PRIORIDADES.MEDIA,
  sede: '',
  area: '',
  equipo: '',
  solicitante: '',
}

export default function FormularioTicket({ usuarioActual, onCrear, onCancelar }) {
  const [form, setForm] = useState({ ...campoVacio, solicitante: usuarioActual })
  const [errores, setErrores] = useState({})

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: '' }))
  }

  const validar = () => {
    const nuevos = {}
    if (!form.titulo.trim()) nuevos.titulo = 'El título es obligatorio'
    if (!form.descripcion.trim()) nuevos.descripcion = 'La descripción es obligatoria'
    if (!form.sede) nuevos.sede = 'Selecciona una sede'
    if (!form.area) nuevos.area = 'Selecciona un área'
    if (!form.equipo) nuevos.equipo = 'Selecciona el tipo de equipo'
    if (!form.solicitante.trim()) nuevos.solicitante = 'El nombre del solicitante es obligatorio'
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validar()) return
    onCrear(form, form.solicitante)
    setForm({ ...campoVacio, solicitante: usuarioActual })
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onCancelar()}>
      <div className={styles.modal}>
        <div className={styles.encabezado}>
          <h2 className={styles.titulo}>Nuevo ticket de mantenimiento</h2>
          <button className={styles.cerrar} onClick={onCancelar}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.grupo}>
            <label className={styles.label}>Título de la falla *</label>
            <input
              className={`input-base ${errores.titulo ? styles.inputError : ''}`}
              placeholder="Descripción breve del problema…"
              value={form.titulo}
              onChange={(e) => set('titulo', e.target.value)}
            />
            {errores.titulo && <span className={styles.error}>{errores.titulo}</span>}
          </div>

          <div className={styles.grupo}>
            <label className={styles.label}>Descripción detallada *</label>
            <textarea
              className={`input-base ${errores.descripcion ? styles.inputError : ''}`}
              rows={4}
              placeholder="Describe la falla con el mayor detalle posible: síntomas, cuándo ocurre, frecuencia…"
              value={form.descripcion}
              onChange={(e) => set('descripcion', e.target.value)}
              style={{ resize: 'vertical' }}
            />
            {errores.descripcion && <span className={styles.error}>{errores.descripcion}</span>}
          </div>

          <div className={styles.fila}>
            <div className={styles.grupo}>
              <label className={styles.label}>Sede *</label>
              <select
                className={`input-base ${errores.sede ? styles.inputError : ''}`}
                value={form.sede}
                onChange={(e) => set('sede', e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {SEDES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errores.sede && <span className={styles.error}>{errores.sede}</span>}
            </div>

            <div className={styles.grupo}>
              <label className={styles.label}>Área *</label>
              <select
                className={`input-base ${errores.area ? styles.inputError : ''}`}
                value={form.area}
                onChange={(e) => set('area', e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
              {errores.area && <span className={styles.error}>{errores.area}</span>}
            </div>
          </div>

          <div className={styles.fila}>
            <div className={styles.grupo}>
              <label className={styles.label}>Tipo de equipo *</label>
              <select
                className={`input-base ${errores.equipo ? styles.inputError : ''}`}
                value={form.equipo}
                onChange={(e) => set('equipo', e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {TIPOS_EQUIPO.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errores.equipo && <span className={styles.error}>{errores.equipo}</span>}
            </div>

            <div className={styles.grupo}>
              <label className={styles.label}>Prioridad</label>
              <div className={styles.prioridades}>
                {Object.values(PRIORIDADES).map((p) => (
                  <button
                    type="button"
                    key={p}
                    className={`${styles.prioBtn} ${styles[`prio${p}`]} ${form.prioridad === p ? styles.prioBtnActivo : ''}`}
                    onClick={() => set('prioridad', p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.grupo}>
            <label className={styles.label}>Nombre del solicitante *</label>
            <input
              className={`input-base ${errores.solicitante ? styles.inputError : ''}`}
              value={form.solicitante}
              onChange={(e) => set('solicitante', e.target.value)}
            />
            {errores.solicitante && <span className={styles.error}>{errores.solicitante}</span>}
          </div>

          <div className={styles.acciones}>
            <button type="button" className="btn btn-secundario" onClick={onCancelar}>Cancelar</button>
            <button type="submit" className="btn btn-primario">Crear ticket</button>
          </div>
        </form>
      </div>
    </div>
  )
}
