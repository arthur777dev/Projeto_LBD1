import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

function fmtDatePtBR(d = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(d)
}

const empty = { numeroSala: 0, andar: '' }

export default function Ambulatorios() {
  const [rows, setRows] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(empty)

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter(r =>
      [r.numeroSala, r.andar].filter(v => v !== undefined && v !== null).some(v => String(v).toLowerCase().includes(s))
    )
  }, [rows, q])

  async function load() {
    setError('')
    try {
      const data = await api.ambulatorios.list()
      setRows(data)
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  useEffect(() => { load() }, [])

  function startNew() {
    setEditingId(null)
    setForm(empty)
    setOpen(true)
  }

  function startEdit(r) {
    setEditingId(r.id)
    setForm({ numeroSala: r.numeroSala ?? 0, andar: r.andar ?? '' })
    setOpen(true)
  }

  function close() {
    setOpen(false)
    setForm(empty)
    setEditingId(null)
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    try {
      if (editingId) {
        await api.ambulatorios.update(editingId, { id: editingId, ...form })
      } else {
        await api.ambulatorios.create({ ...form })
      }
      close()
      await load()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function remove(id) {
    if (!confirm('Remover ambulatório?')) return
    setError('')
    try {
      await api.ambulatorios.remove(id)
      await load()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  return (
    <div className="page">
      <div className="pageTop">
        <div className="pageTitle">Ambulatórios</div>
        <div className="pageDate">{fmtDatePtBR()}</div>
      </div>

      {error ? <div className="alert alertError">{error}</div> : null}

      <div className="toolbar">
        <div className="search">
          <span className="icon">🔎</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar ambulatórios..." />
        </div>

        <button className="btnPrimary" onClick={startNew}>
          <span className="plus">＋</span> Novo Ambulatório
        </button>
      </div>

      <div className="card">
        <table className="tableLight">
          <thead>
            <tr>
              <th style={{ width: 90 }}>CÓDIGO</th>
              <th style={{ width: 180 }}>SALA</th>
              <th>ANDAR</th>
              <th style={{ width: 120, textAlign: 'right' }}>AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>Sala {r.numeroSala}</td>
                <td>{r.andar}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="iconBtn" title="Editar" onClick={() => startEdit(r)}>✎</button>
                  <button className="iconBtn danger" title="Remover" onClick={() => remove(r.id)}>🗑</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr><td colSpan={4} className="muted">Nenhum ambulatório encontrado.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {open ? (
        <div className="modalOverlay" onMouseDown={close}>
          <div className="modal" onMouseDown={e => e.stopPropagation()}>
            <div className="modalHeader">
              <div className="modalTitle">{editingId ? 'Editar Ambulatório' : 'Novo Ambulatório'}</div>
              <button className="iconBtn" onClick={close}>✕</button>
            </div>

            <form onSubmit={save} className="modalBody">
              <div className="formGrid">
                <label>
                  <div className="label">Número da Sala</div>
                  <input type="number" min="0" value={form.numeroSala} onChange={e => setForm({ ...form, numeroSala: Number(e.target.value) })} />
                </label>
                <label>
                  <div className="label">Andar</div>
                  <input value={form.andar} onChange={e => setForm({ ...form, andar: e.target.value })} />
                </label>
              </div>

              <div className="modalActions">
                <button type="button" className="btnGhost" onClick={close}>Cancelar</button>
                <button className="btnPrimary" type="submit">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
