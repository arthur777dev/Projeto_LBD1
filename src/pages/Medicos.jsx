import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

function fmtDatePtBR(d = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(d)
}

const empty = { nome: '', idade: 0, especialidade: '', cpf: '', cidade: '' }

export default function Medicos() {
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
      [r.nome, r.especialidade, r.cpf, r.cidade].filter(Boolean).some(v => String(v).toLowerCase().includes(s))
    )
  }, [rows, q])

  async function load() {
    setError('')
    try {
      const data = await api.medicos.list()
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
    setForm({
      nome: r.nome ?? '',
      idade: r.idade ?? 0,
      especialidade: r.especialidade ?? '',
      cpf: r.cpf ?? '',
      cidade: r.cidade ?? ''
    })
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
        await api.medicos.update(editingId, { id: editingId, ...form })
      } else {
        await api.medicos.create({ ...form })
      }
      close()
      await load()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function remove(id) {
    if (!confirm('Remover médico?')) return
    setError('')
    try {
      await api.medicos.remove(id)
      await load()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  return (
    <div className="page">
      <div className="pageTop">
        <div className="pageTitle">Médicos</div>
        <div className="pageDate">{fmtDatePtBR()}</div>
      </div>

      {error ? <div className="alert alertError">{error}</div> : null}

      <div className="toolbar">
        <div className="search">
          <span className="icon">🔎</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar médicos..." />
        </div>

        <button className="btnPrimary" onClick={startNew}>
          <span className="plus">＋</span> Novo Médico
        </button>
      </div>

      <div className="card">
        <table className="tableLight">
          <thead>
            <tr>
              <th style={{ width: 90 }}>CÓDIGO</th>
              <th>NOME</th>
              <th style={{ width: 110 }}>IDADE</th>
              <th style={{ width: 160 }}>ESPECIALIDADE</th>
              <th style={{ width: 170 }}>CPF</th>
              <th style={{ width: 170 }}>CIDADE</th>
              <th style={{ width: 120, textAlign: 'right' }}>AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.nome}</td>
                <td>{r.idade}</td>
                <td><span className="tag blue">{r.especialidade}</span></td>
                <td>{r.cpf}</td>
                <td>{r.cidade}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="iconBtn" title="Editar" onClick={() => startEdit(r)}>✎</button>
                  <button className="iconBtn danger" title="Remover" onClick={() => remove(r.id)}>🗑</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="muted">Nenhum médico encontrado.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {open ? (
        <div className="modalOverlay" onMouseDown={close}>
          <div className="modal" onMouseDown={e => e.stopPropagation()}>
            <div className="modalHeader">
              <div className="modalTitle">{editingId ? 'Editar Médico' : 'Novo Médico'}</div>
              <button className="iconBtn" onClick={close}>✕</button>
            </div>

            <form onSubmit={save} className="modalBody">
              <div className="formGrid">
                <label>
                  <div className="label">Nome</div>
                  <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required />
                </label>
                <label>
                  <div className="label">Idade</div>
                  <input type="number" min="0" max="130" value={form.idade} onChange={e => setForm({ ...form, idade: Number(e.target.value) })} />
                </label>
                <label>
                  <div className="label">Especialidade</div>
                  <input value={form.especialidade} onChange={e => setForm({ ...form, especialidade: e.target.value })} />
                </label>
                <label>
                  <div className="label">CPF</div>
                  <input value={form.cpf} onChange={e => setForm({ ...form, cpf: e.target.value })} />
                </label>
                <label>
                  <div className="label">Cidade</div>
                  <input value={form.cidade} onChange={e => setForm({ ...form, cidade: e.target.value })} />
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
