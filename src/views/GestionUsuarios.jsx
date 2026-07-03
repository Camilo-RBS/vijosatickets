import { useState } from 'react'
import { ROLES_USUARIO } from '../models/userModel'
import { ESPECIALISTAS } from '../models/ticketModel'
import styles from './GestionUsuarios.module.css'

const CAMPOS_VACIOS = { nombre: '', usuario: '', password: '', rol: ROLES_USUARIO.TECNICO, especialista: '' }

function ModalUsuario({ inicial, onGuardar, onCerrar }) {
  const esEdicion = !!inicial
  const [form, setForm] = useState(inicial || CAMPOS_VACIOS)
  const [error, setError] = useState('')

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.nombre.trim()) return setError('El nombre es obligatorio')
    if (!form.usuario.trim()) return setError('El usuario es obligatorio')
    if (!esEdicion && !form.password) return setError('La contraseña es obligatoria')
    if (form.rol === ROLES_USUARIO.TECNICO && !form.especialista) return setError('Selecciona el especialista asignado')
    onGuardar(form)
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{esEdicion ? 'Editar usuario' : 'Nuevo usuario'}</h3>
          <button className={styles.cerrar} onClick={onCerrar}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.fila}>
            <div className={styles.grupo}>
              <label className={styles.label}>Nombre completo *</label>
              <input className="input-base" placeholder="Ej. Carlos Bonilla" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} />
            </div>
            <div className={styles.grupo}>
              <label className={styles.label}>Usuario (login) *</label>
              <input className="input-base" placeholder="Ej. carlos.bonilla" value={form.usuario} onChange={(e) => set('usuario', e.target.value)} />
            </div>
          </div>

          <div className={styles.fila}>
            <div className={styles.grupo}>
              <label className={styles.label}>{esEdicion ? 'Nueva contraseña' : 'Contraseña *'}</label>
              <input className="input-base" type="password" placeholder={esEdicion ? 'Dejar vacío para no cambiar' : '••••••••'} value={form.password} onChange={(e) => set('password', e.target.value)} />
            </div>
            <div className={styles.grupo}>
              <label className={styles.label}>Rol *</label>
              <select className="input-base" value={form.rol} onChange={(e) => set('rol', e.target.value)}>
                <option value={ROLES_USUARIO.COORDINADOR}>Coordinador</option>
                <option value={ROLES_USUARIO.TECNICO}>Técnico</option>
                <option value={ROLES_USUARIO.SOLICITANTE}>Solicitante</option>
              </select>
            </div>
          </div>

          {form.rol === ROLES_USUARIO.TECNICO && (
            <div className={styles.grupo}>
              <label className={styles.label}>Especialista asociado *</label>
              <select className="input-base" value={form.especialista} onChange={(e) => set('especialista', e.target.value)}>
                <option value="">Seleccionar…</option>
                {ESPECIALISTAS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
              <span className={styles.ayuda}>El técnico solo verá los tickets asignados a este especialista.</span>
            </div>
          )}

          {error && <p className={styles.errorMsg}>{error}</p>}

          <div className={styles.modalBotones}>
            <button type="button" className="btn btn-secundario" onClick={onCerrar}>Cancelar</button>
            <button type="submit" className="btn btn-primario">{esEdicion ? 'Guardar cambios' : 'Crear usuario'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function GestionUsuarios({ usersVM }) {
  const [modalAbierto, setModalAbierto] = useState(false)
  const [usuarioEditando, setUsuarioEditando] = useState(null)
  const [confirmEliminar, setConfirmEliminar] = useState(null)

  const { usuarios, crearUsuario, actualizarUsuario, eliminarUsuario, toggleActivo } = usersVM

  const abrirNuevo = () => { setUsuarioEditando(null); setModalAbierto(true) }
  const abrirEditar = (u) => { setUsuarioEditando(u); setModalAbierto(true) }

  const handleGuardar = (form) => {
    if (usuarioEditando) {
      const datos = { nombre: form.nombre, usuario: form.usuario, rol: form.rol, especialista: form.especialista || null }
      if (form.password) datos.password = form.password
      actualizarUsuario(usuarioEditando.id, datos)
    } else {
      crearUsuario(form)
    }
    setModalAbierto(false)
  }

  const handleEliminar = (id) => {
    eliminarUsuario(id)
    setConfirmEliminar(null)
  }

  const coordinadores = usuarios.filter((u) => u.rol === ROLES_USUARIO.COORDINADOR)
  const tecnicos      = usuarios.filter((u) => u.rol === ROLES_USUARIO.TECNICO)
  const solicitantes  = usuarios.filter((u) => u.rol === ROLES_USUARIO.SOLICITANTE)

  return (
    <div className={styles.pagina}>
      <div className={styles.encabezado}>
        <div>
          <h2 className={styles.titulo}>Gestión de usuarios</h2>
          <p className={styles.sub}>Administra quién puede acceder al sistema y con qué rol</p>
        </div>
        <button className="btn btn-primario" onClick={abrirNuevo}>+ Nuevo usuario</button>
      </div>

      {[
        { titulo: 'Coordinadores', lista: coordinadores },
        { titulo: 'Técnicos', lista: tecnicos },
        { titulo: 'Solicitantes', lista: solicitantes },
      ].map(({ titulo, lista }) => (
        <div key={titulo} className={`card ${styles.seccion}`}>
          <h3 className={styles.seccionTitulo}>{titulo} <span className={styles.badge}>{lista.length}</span></h3>
          {lista.length === 0 ? (
            <p className={styles.vacio}>No hay {titulo.toLowerCase()} registrados</p>
          ) : (
            <table className={styles.tabla}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  {titulo === 'Técnicos' && <th>Especialista asoc.</th>}

                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((u) => (
                  <tr key={u.id} className={!u.activo ? styles.filaInactiva : ''}>
                    <td className={styles.tdNombre}>{u.nombre}</td>
                    <td className={styles.tdUsuario}>{u.usuario}</td>
                    {titulo === 'Técnicos' && <td>{u.especialista || '—'}</td>}
                    <td>
                      <span className={`${styles.estadoBadge} ${u.activo ? styles.estadoActivo : styles.estadoInactivo}`}>
                        {u.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.acciones}>
                        <button className="btn btn-secundario btn-sm" onClick={() => abrirEditar(u)}>Editar</button>
                        <button className="btn btn-secundario btn-sm" onClick={() => toggleActivo(u.id)}>
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                        <button className="btn btn-peligro btn-sm" onClick={() => setConfirmEliminar(u)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}

      {modalAbierto && (
        <ModalUsuario
          inicial={usuarioEditando}
          onGuardar={handleGuardar}
          onCerrar={() => setModalAbierto(false)}
        />
      )}

      {confirmEliminar && (
        <div className={styles.overlay} onClick={() => setConfirmEliminar(null)}>
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <p className={styles.confirmTxt}>¿Eliminar a <strong>{confirmEliminar.nombre}</strong>?</p>
            <p className={styles.confirmSub}>Esta acción no se puede deshacer.</p>
            <div className={styles.confirmBtns}>
              <button className="btn btn-secundario" onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button className="btn btn-peligro" onClick={() => handleEliminar(confirmEliminar.id)}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
