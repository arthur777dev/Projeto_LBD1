import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

function fmtDatePtBR(d = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(d)
}

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0')
  const d = new Date(date)
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}

export default function Consultas() {
  const [rows, setRows] = useState([])
  const [medicos, setMedicos] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [ambulatorios, setAmbulatorios] = useState([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ medicoId: '', pacienteId: '', ambulatorioId: '', dataHora: toLocalInputValue(new Date()) })

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter(r => {
      const medico = r.medico?.nome ?? ''
      const paciente = r.paciente?.nome ?? ''
      const sala = r.ambulatorio?.sala ?? ''
      const andar = r.ambulatorio?.andar ?? ''
      const dh = `${r.data ?? ''} ${r.hora ?? ''}`
      return [medico, paciente, sala, andar, dh].some(v => String(v ?? '').toLowerCase().includes(s))
    })
  }, [rows, q])

  async function loadAll() {
    setError('')
    try {
      const [c, m, p, a] = await Promise.all([
        api.consultas.list(),
        api.medicos.list(),
        api.pacientes.list(),
        api.ambulatorios.list(),
      ])

      setRows(c)
      setMedicos(m)
      setPacientes(p)
      setAmbulatorios(a)

      setForm(prev => ({
        ...prev,
        medicoId: prev.medicoId || (m[0]?.id ?? ''),
        pacienteId: prev.pacienteId || (p[0]?.id ?? ''),
        ambulatorioId: prev.ambulatorioId || (a[0]?.id ?? ''),
      }))
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  useEffect(() => { loadAll() }, [])

  function openNew() {
    setOpen(true)
  }

  function close() {
    setOpen(false)
  }

  async function criar(e) {
    e.preventDefault()
    setError('')

    const payload = {
      medicoId: Number(form.medicoId),
      pacienteId: Number(form.pacienteId),
      ambulatorioId: Number(form.ambulatorioId),
      dataHora: new Date(form.dataHora).toISOString(),
    }

    try {
      await api.consultas.create(payload)
      close()
      await loadAll()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function cancelar(id) {
    if (!confirm('Cancelar consulta?')) return
    setError('')
    try {
      await api.consultas.cancelar(id)
      await loadAll()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function remarcar(id, atualData, atualHora) {
    const novo = prompt('Nova data/hora (YYYY-MM-DDTHH:mm)', `${atualData}T${atualHora}`)
    if (!novo) return
    setError('')
    try {
      await api.consultas.remarcar(id, new Date(novo).toISOString())
      await loadAll()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function removerPorMedico() {
    const medicoId = prompt('Informe o código do médico (ex: 1)')
    if (!medicoId) return
    setError('')
    try {
      const res = await fetch(`${import.meta.env.VITE_API_ORIGIN || 'http://localhost:5055'}/api/consultas/remover-por-medico/${encodeURIComponent(medicoId)}`, { method: 'DELETE' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message || `Erro ${res.status}`)
      alert(`Removidas: ${json.removidas ?? 0}`)
      await loadAll()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  async function removerPorHorario() {
    const hora = prompt('Informe o horário (HH:mm), ex: 10:00')
    if (!hora) return
    setError('')
    try {
      const res = await fetch(`${import.meta.env.VITE_API_ORIGIN || 'http://localhost:5055'}/api/consultas/remover-por-horario?hora=${encodeURIComponent(hora)}`, { method: 'DELETE' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message || `Erro ${res.status}`)
      alert(`Removidas: ${json.removidas ?? 0}`)
      await loadAll()
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  return (
    <div className="page">
      <div className="pageTop">
        <div className="pageTitle">Consultas</div>
        <div className="pageDate">{fmtDatePtBR()}</div>
      </div>

      {error ? <div className="alert alertError">{error}</div> : null}

      <div className="toolbar">
        <div className="search">
          <span className="icon">🔎</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar consultas..." />
        </div>

        <div className="toolbarRight">
          <button className="btnSoft danger" onClick={removerPorMedico}>Remover por Médico</button>
          <button className="btnSoft danger" onClick={removerPorHorario}>Remover por Horário</button>
          <button className="btnPrimary" onClick={openNew}><span className="plus">＋</span> Nova Consulta</button>
        </div>
      </div>

      <div className="cardsGrid">
        {filtered.map(r => (
          <div className="card consultCard" key={r.id}>
            <div className="consultTop">
              <div className="consultDate">
                <span className="cal">📅</span>
                <b>{new Intl.DateTimeFormat('pt-BR').format(new Date(`${r.data}T00:00:00`))}</b>
              </div>
              <div className="consultTime">
                <span className="clock">🕒</span>
                <span>{r.hora}</span>
              </div>
            </div>

            <div className="consultBlock">
              <div className="muted">Médico</div>
              <div className="strong">{r.medico?.nome}</div>
              <div className="muted small">{r.medico?.especialidade}</div>
            </div>

            <div className="consultBlock">
              <div className="muted">Paciente</div>
              <div className="strong">{r.paciente?.nome}</div>
            </div>

            <div className="divider" />

            <div className="consultBottom">
              <div>
                <div className="muted">Ambulatório</div>
                <div className="strong">Sala {r.ambulatorio?.sala}</div>
              </div>
              <div className="muted">{r.ambulatorio?.andar}</div>
            </div>

            <div className="consultActions">
              <button className="btnSoft" onClick={() => remarcar(r.id, r.data, r.hora)}>✎ Remarcar</button>
              <button className="btnSoft danger" onClick={() => cancelar(r.id)}>🗑 Cancelar</button>
            </div>
          </div>
        ))}

        {filtered.length === 0 ? (
          <div className="muted">Nenhuma consulta encontrada.</div>
        ) : null}
      </div>

      {open ? (
        <div className="modalOverlay" onMouseDown={close}>
          <div className="modal" onMouseDown={e => e.stopPropagation()}>
            <div className="modalHeader">
              <div className="modalTitle">Nova Consulta</div>
              <button className="iconBtn" onClick={close}>✕</button>
            </div>

            <form onSubmit={criar} className="modalBody">
              <div className="formGrid">
                <label>
                  <div className="label">Médico</div>
                  <select value={form.medicoId} onChange={e => setForm({ ...form, medicoId: e.target.value })} required>
                    {medicos.map(m => <option key={m.id} value={m.id}>{m.id} - {m.nome} ({m.especialidade})</option>)}
                  </select>
                </label>

                <label>
                  <div className="label">Paciente</div>
                  <select value={form.pacienteId} onChange={e => setForm({ ...form, pacienteId: e.target.value })} required>
                    {pacientes.map(p => <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>)}
                  </select>
                </label>

                <label>
                  <div className="label">Ambulatório</div>
                  <select value={form.ambulatorioId} onChange={e => setForm({ ...form, ambulatorioId: e.target.value })} required>
                    {ambulatorios.map(a => <option key={a.id} value={a.id}>{a.id} - Sala {a.numeroSala} ({a.andar})</option>)}
                  </select>
                </label>

                <label>
                  <div className="label">Data e hora</div>
                  <input type="datetime-local" value={form.dataHora} onChange={e => setForm({ ...form, dataHora: e.target.value })} required />
                </label>
              </div>

              {(medicos.length === 0 || pacientes.length === 0 || ambulatorios.length === 0) ? (
                <div className="alert alertWarn">
                  Você precisa ter pelo menos 1 médico, 1 paciente e 1 ambulatório cadastrados.
                </div>
              ) : null}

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
