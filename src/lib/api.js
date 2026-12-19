// Запросы к серверу FoodZero (Express + PostgreSQL). В режиме разработки Vite проксирует /api на сервер.

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Сервер недоступен. Проверьте, что он запущен.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `Ошибка сервера (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors || [err.message];
    throw err;
  }
  return data;
}

export const api = {
  me: () => request('/auth/me').then((d) => d.user),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }).then((d) => d.user),
  register: (data) => request('/auth/register', { method: 'POST', body: data }).then((d) => d.user),
  logout: () => request('/auth/logout', { method: 'POST' }),

  menu: () => request('/menu'),
  featured: (limit = 4) => request(`/menu/featured?limit=${limit}`),

  myReservations: () => request('/reservations'),
  createReservation: (data) => request('/reservations', { method: 'POST', body: data }),
};
