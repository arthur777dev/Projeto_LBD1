import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

function fmtDatePtBR(d = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(d)
}

export default function Relatorios() {
  const [tipo, setTipo] = useState('consultas')
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const jsonText = useMemo(() => JSON.stringify(rows, null, 2), [rows])

  async function load() {
    setError('')
    try {
      if (tipo === 'consultas') {
        const data = await api.relatorios.consultas()
        setRows(data)
      }
    } catch (e) {
      setError(String(e.message || e))
    }
  }

  useEffect(() => { load() }, [tipo])

  function exportJson() {
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-${tipo}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page">
      <div className="pageTop">
        <div className="pageTitle">Relatórios</div>
        <div className="pageDate">{fmtDatePtBR()}</div>
      </div>

      {error ? <div className="alert alertError">{error}</div> : null}

      <div className="card">
        <div className="cardHeaderRow">
          <div>
            <div className="cardTitleBig">Relatórios do Sistema</div>
            <div className="muted">Exportação em JSON para demonstrar integração</div>
          </div>
        </div>

        <div className="reportTop">
          <div className="fieldBlock">
            <div className="label">Tipo de Relatório</div>
            <select value={tipo} onChange={e => setTipo(e.target.value)}>
              <option value="consultas">Todas as Consultas</option>
            </select>
          </div>

          <button className="btnGreen" onClick={exportJson}>⬇ Exportar JSON</button>
        </div>
      </div>

      <div className="card">
        <div className="reportResultHeader">
          <div className="cardTitle">Resultado do Relatório</div>
          <div className="muted">{rows.length} registro(s)</div>
        </div>

        <div className="codeBox">
          <pre>{jsonText}</pre>
        </div>
      </div>
    </div>
  )
}
