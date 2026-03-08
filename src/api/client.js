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
    list: (search) => request(search ? `/medicos?search=${encodeURIComponent(search)}` : '/medicos'),
    create: (dto) => request('/medicos', { method: 'POST', body: dto }),
    update: (id, dto) => request(`/medicos/${id}`, { method: 'PUT', body: dto }),
    remove: (id) => request(`/medicos/${id}`, { method: 'DELETE' }),
  },

  funcionarios: {
    list: (search) => request(search ? `/funcionarios?search=${encodeURIComponent(search)}` : '/funcionarios'),
    create: (dto) => request('/funcionarios', { method: 'POST', body: dto }),
    update: (id, dto) => request(`/funcionarios/${id}`, { method: 'PUT', body: dto }),
    remove: (id) => request(`/funcionarios/${id}`, { method: 'DELETE' }),
  },

  pacientes: {
    list: (search) => request(search ? `/pacientes?search=${encodeURIComponent(search)}` : '/pacientes'),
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
    list: (search) => request(search ? `/consultas?search=${encodeURIComponent(search)}` : '/consultas'),
    create: (dto) => request('/consultas', { method: 'POST', body: dto }),
    // Backend usa PUT e o DTO é { novaDataHora }
    remarcar: (id, novaDataHora) => request(`/consultas/${id}/remarcar`, { method: 'PUT', body: { novaDataHora } }),
    // Backend usa PUT sem body
    cancelar: (id) => request(`/consultas/${id}/cancelar`, { method: 'PUT' }),
    remove: (id) => request(`/consultas/${id}`, { method: 'DELETE' }),
  },

  relatorios: {
    consultas: () => request('/relatorios/consultas'),
  },

  transacoes: {
    teste: (modo) => request(`/transacoes/teste?modo=${encodeURIComponent(modo)}`, { method: 'POST' }),
  },

};
