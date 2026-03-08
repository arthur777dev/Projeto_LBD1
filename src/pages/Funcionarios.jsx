import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

const empty = { nome: '', cargo: '', setor: '' }

export default function Funcionarios() {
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
      [r.nome, r.cargo, r.setor].filter(Boolean).some(v => String(v).toLowerCase().includes(s))
    )
  }, [rows, q])

  async function load() {
    setError('')
    try {
      const data = await api.funcionarios.list()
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
    setForm({ nome: r.nome ?? '', cargo: r.cargo ?? '', setor: r.setor ?? '' })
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
        await api.funcionarios.update(editingId, { id: editingId, ...form })
      } else {
        await api.funcionarios.create({ ...form })
      }
      close()
      await load()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function remove(id) {
    if (!confirm('Remover funcionário?')) return
    setError('')
    try {
      await api.funcionarios.remove(id)
      await load()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  return (
    <div className="page">
      <div className="pageTop">
        <div className="pageTitle">Funcionários</div>
        <div className="pageDate">{new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date())}</div>
      </div>

      {error ? <div className="alert alertError">{error}</div> : null}

      <div className="toolbar">
        <div className="search">
          <span className="icon">🔎</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar funcionários..." />
        </div>

        <button className="btnPrimary" onClick={startNew}>
          <span className="plus">＋</span> Novo Funcionário
        </button>
      </div>

      <div className="card">
        <table className="tableLight">
          <thead>
            <tr>
              <th style={{ width: 90 }}>CÓDIGO</th>
              <th>NOME</th>
              <th style={{ width: 220 }}>CARGO</th>
              <th style={{ width: 220 }}>SETOR</th>
              <th style={{ width: 120, textAlign: 'right' }}>AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.nome}</td>
                <td>{r.cargo}</td>
                <td>{r.setor}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="iconBtn" title="Editar" onClick={() => startEdit(r)}>✎</button>
                  <button className="iconBtn danger" title="Remover" onClick={() => remove(r.id)}>🗑</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="muted">Nenhum funcionário encontrado.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {open ? (
        <div className="modalOverlay" onMouseDown={close}>
          <div className="modal" onMouseDown={e => e.stopPropagation()}>
            <div className="modalHeader">
              <div className="modalTitle">{editingId ? 'Editar Funcionário' : 'Novo Funcionário'}</div>
              <button className="iconBtn" onClick={close}>✕</button>
            </div>

            <form onSubmit={save} className="modalBody">
              <div className="formGrid">
                <label>
                  <div className="label">Nome</div>
                  <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required />
                </label>
                <label>
                  <div className="label">Cargo</div>
                  <input value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} />
                </label>
                <label>
                  <div className="label">Setor</div>
                  <input value={form.setor} onChange={e => setForm({ ...form, setor: e.target.value })} />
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
