import React from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Medicos from './pages/Medicos.jsx'
import Pacientes from './pages/Pacientes.jsx'
import Ambulatorios from './pages/Ambulatorios.jsx'
import Funcionarios from './pages/Funcionarios.jsx'
import Consultas from './pages/Consultas.jsx'
import Relatorios from './pages/Relatorios.jsx'

export default function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandDot" />
          <div>
            <div className="brandTitle">Clínica Médica</div>
            <div className="brandSub">CRUD + Relatórios</div>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">⌂</span><span>Dashboard</span>
          </NavLink>
          <NavLink to="/medicos" className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">🩺</span><span>Médicos</span>
          </NavLink>
          <NavLink to="/pacientes" className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">👥</span><span>Pacientes</span>
          </NavLink>
          <NavLink to="/ambulatorios" className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">🏥</span><span>Ambulatórios</span>
          </NavLink>
          <NavLink to="/funcionarios" className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">🧑‍💼</span><span>Funcionários</span>
          </NavLink>
          <NavLink to="/consultas" className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">📅</span><span>Consultas</span>
          </NavLink>
          <NavLink to="/relatorios" className={({ isActive }) => (isActive ? 'navItem active' : 'navItem')}>
            <span className="navIcon">📄</span><span>Relatórios</span>
          </NavLink>
        </nav>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/medicos" element={<Medicos />} />
          <Route path="/pacientes" element={<Pacientes />} />
          <Route path="/ambulatorios" element={<Ambulatorios />} />
          <Route path="/funcionarios" element={<Funcionarios />} />
          <Route path="/consultas" element={<Consultas />} />
          <Route path="/relatorios" element={<Relatorios />} />
</Routes>
      </main>
    </div>
  )
}
