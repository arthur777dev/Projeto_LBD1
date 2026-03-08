import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

function fmtDatePtBR(d = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(d)
}

function Kpi({ title, value, icon, tone }) {
  return (
    <div className="kpiCard">
      <div className="kpiTop">
        <div className="kpiTitle">{title}</div>
        <div className={`kpiIcon ${tone || ''}`}>{icon}</div>
      </div>
      <div className="kpiValue">{value ?? '—'}</div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const d = await api.dashboard()
      setData(d)
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="page">
      <div className="pageTop">
        <div className="pageTitle">Dashboard</div>
        <div className="pageDate">{fmtDatePtBR()}</div>
      </div>

      {error ? (
        <div className="alert alertError">
          <b>Não consegui falar com a API.</b><br />
          {error}<br />
          <span className="muted">Confere se o backend está rodando e se o VITE_API_ORIGIN está certo no .env</span>
        </div>
      ) : null}

      <div className="welcome">
        <div className="welcomeTitle">Bem-vindo ao Sistema</div>
        <div className="welcomeSub">Visão geral da clínica médica</div>
      </div>

      <div className="kpiGrid">
        <Kpi title="Total de Médicos" value={data?.totalMedicos} icon="🩺" tone="tBlue" />
        <Kpi title="Total de Pacientes" value={data?.totalPacientes} icon="👥" tone="tGreen" />
        <Kpi title="Ambulatórios" value={data?.totalAmbulatorios} icon="🏥" tone="tPurple" />
        <Kpi title="Funcionários" value={data?.totalFuncionarios} icon="🧑‍💼" tone="tOrange" />
        <Kpi title="Consultas Agendadas" value={data?.totalConsultasAgendadas} icon="📅" tone="tPink" />
        <Kpi title="Consultas Hoje" value={data?.totalConsultasHoje} icon="📈" tone="tCyan" />
      </div>

      <div className="card">
        <div className="cardTitle">Próximas Consultas</div>

        <div className="nextList">
          {(data?.proximasConsultas || []).map((c) => (
            <div key={c.id} className="nextRow">
              <div className="nextLeft">
                <div className="nextLine">
                  <span className="muted">{c.data}</span>
                  <span className="muted">às</span>
                  <span className="muted">{c.hora}</span>
                </div>
                <div className="nextLine">
                  <span className="muted">Médico:</span> <b>{c.medico}</b>
                  <span className="spacer" />
                  <span className="muted">Paciente:</span> <b>{c.paciente}</b>
                </div>
              </div>
              <div className="pill">Sala {c.sala}</div>
            </div>
          ))}

          {(!data?.proximasConsultas || data.proximasConsultas.length === 0) ? (
            <div className="muted">Sem consultas cadastradas.</div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
