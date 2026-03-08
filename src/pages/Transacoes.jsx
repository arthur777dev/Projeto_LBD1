import React, { useState } from "react";
import { api } from '../api/client'

export default function Transacoes() {
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");

  async function run(modo) {
    setErr("");
    setOut("");
    try {
      const data = await api.transacoes.teste(modo);
      setOut(JSON.stringify(data, null, 2));
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="page">
      <h2>Transações (Commit / Rollback)</h2>

      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => run("commit")}>Testar COMMIT</button>
        <button onClick={() => run("rollback")}>Testar ROLLBACK</button>
      </div>

      {err && <pre style={{ color: "crimson", whiteSpace: "pre-wrap" }}>{err}</pre>}

      <pre style={{
        border: "1px solid #ddd",
        borderRadius: 12,
        padding: 12,
        background: "#111",
        color: "#eee",
        maxHeight: 520,
        overflow: "auto"
      }}>
        {out || "Clique em um botão para executar e ver o retorno."}
      </pre>
    </div>
  );
}
