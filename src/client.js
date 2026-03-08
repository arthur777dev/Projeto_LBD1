const ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:5055';
export const API_BASE = `${ORIGIN}/api`;

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${method} ${path} -> ${res.status} ${res.statusText}${text ? `\n${text}` : ''}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  dashboard: () => request('/dashboard'),

  medicos: {
    list: () => request('/medicos'),
    create: (dto) => request('/medicos', { method: 'POST', body: dto }),
    update: (id, dto) => request(`/medicos/${id}`, { method: 'PUT', body: dto }),
    remove: (id) => request(`/medicos/${id}`, { method: 'DELETE' }),
  },

  pacientes: {
    list: () => request('/pacientes'),
    create: (dto) => request('/pacientes', { method: 'POST', body: dto }),
    update: (id, dto) => request(`/pacientes/${id}`, { method: 'PUT', body: dto }),
    remove: (id) => request(`/pacientes/${id}`, { method: 'DELETE' }),
  },

  ambulatorios: {
    list: () => request('/ambulatorios'),
    create: (dto) => request('/ambulatorios', { method: 'POST', body: dto }),
    update: (id, dto) => request(`/ambulatorios/${id}`, { method: 'PUT', body: dto }),
    remove: (id) => request(`/ambulatorios/${id}`, { method: 'DELETE' }),
  },

  consultas: {
    list: () => request('/consultas'),
    create: (dto) => request('/consultas', { method: 'POST', body: dto }),
    remarcar: (id, dataHora) => request(`/consultas/${id}/remarcar`, { method: 'PATCH', body: { dataHora } }),
    cancelar: (id) => request(`/consultas/${id}/cancelar`, { method: 'PATCH' }),
    remove: (id) => request(`/consultas/${id}`, { method: 'DELETE' }),
  },

  relatorios: {
    consultas: () => request('/relatorios/consultas'),
  },
  transacoes: {
    teste: (modo) => request(`/transacoes/teste?modo=${encodeURIComponent(modo)}`, { method: "POST" }),
  },

};
