import { useState } from 'react'
import { SEDES, AREAS, TIPOS_TICKET } from '../models/ticketModel'
import styles from './FormularioTicket.module.css'

const campoVacio = {
  titulo: '', descripcion: '', sede: '', area: '', equipo: '', tipo: 'Correctivo', solicitante: '',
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
    if (!form.equipo.trim()) nuevos.equipo = 'Indica el equipo o sistema'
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
          <div>
            <h2 className={styles.titulo}>Crear nuevo ticket</h2>
            <p className={styles.sub}>Registra una solicitud de atención, soporte o seguimiento.</p>
          </div>
          <button className={styles.cerrar} onClick={onCancelar}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.fila}>
            <div className={styles.grupo}>
              <label className={styles.label}>Nombre del solicitante *</label>
              <input
                className={`input-base ${errores.solicitante ? styles.inputError : ''}`}
                placeholder="Ej. Juan Pérez"
                value={form.solicitante}
                onChange={(e) => set('solicitante', e.target.value)}
              />
              {errores.solicitante && <span className={styles.error}>{errores.solicitante}</span>}
            </div>

            <div className={styles.grupo}>
              <label className={styles.label}>Planta / sede *</label>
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
          </div>

          <div className={styles.fila}>
            <div className={styles.grupo}>
              <label className={styles.label}>Área solicitante *</label>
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

            <div className={styles.grupo}>
              <label className={styles.label}>Tipo</label>
              <select
                className="input-base"
                value={form.tipo}
                onChange={(e) => set('tipo', e.target.value)}
              >
                {TIPOS_TICKET.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.grupo}>
            <label className={styles.label}>Título *</label>
            <input
              className={`input-base ${errores.titulo ? styles.inputError : ''}`}
              placeholder="Ej. Paro por falla de mordaza"
              value={form.titulo}
              onChange={(e) => set('titulo', e.target.value)}
            />
            {errores.titulo && <span className={styles.error}>{errores.titulo}</span>}
          </div>

          <div className={styles.grupo}>
            <label className={styles.label}>Equipo / sistema *</label>
            <input
              className={`input-base ${errores.equipo ? styles.inputError : ''}`}
              placeholder="Ej. Llenadora H-130-D"
              value={form.equipo}
              onChange={(e) => set('equipo', e.target.value)}
            />
            {errores.equipo && <span className={styles.error}>{errores.equipo}</span>}
          </div>

          <div className={styles.grupo}>
            <label className={styles.label}>Descripción *</label>
            <textarea
              className={`input-base ${errores.descripcion ? styles.inputError : ''}`}
              rows={4}
              placeholder="Describe el problema, condición encontrada, evidencia y urgencia…"
              value={form.descripcion}
              onChange={(e) => set('descripcion', e.target.value)}
              style={{ resize: 'vertical' }}
            />
            {errores.descripcion && <span className={styles.error}>{errores.descripcion}</span>}
          </div>

          <p className={styles.nota}>
            La prioridad y fecha de compromiso serán asignadas por el coordinador.
          </p>

          <div className={styles.acciones}>
            <button type="button" className="btn btn-secundario" onClick={onCancelar}>Cancelar</button>
            <button type="submit" className="btn btn-primario">Crear ticket</button>
          </div>
        </form>
      </div>
    </div>
  )
}
