/* api.js — fetch layer */

const API = {
  BASE: '/api',

  _token() { return localStorage.getItem('freshly_token'); },

  _headers(extra = {}) {
    const h = { 'Content-Type': 'application/json', ...extra };
    const t = this._token();
    if (t) h['Authorization'] = `Bearer ${t}`;
    return h;
  },

  async _req(path, opts = {}) {
    const res = await fetch(`${this.BASE}${path}`, {
      headers: this._headers(opts.headers),
      ...opts,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error ?? data?.message ?? `Error ${res.status}`);
    return data;
  },

  async getProducts({ page = 1, limit = 100, search } = {}) {
    const p = new URLSearchParams({ page, limit });
    if (search) p.set('search', search);
    return this._req(`/products?${p}`);
  },

  async getCategories() { return this._req('/categories'); },

  async login(email, password) {
    const data = await this._req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (data.data?.token) {
      localStorage.setItem('freshly_token', data.data.token);
      localStorage.setItem('freshly_user', JSON.stringify(data.data.user));
    }
    return data;
  },

  async register(name, email, password) {
    const data = await this._req('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    if (data.data?.token) {
      localStorage.setItem('freshly_token', data.data.token);
      localStorage.setItem('freshly_user', JSON.stringify(data.data.user));
    }
    return data;
  },

  logout() { localStorage.removeItem('freshly_token'); localStorage.removeItem('freshly_user'); },
  currentUser() { try { return JSON.parse(localStorage.getItem('freshly_user') || 'null'); } catch { return null; } },
  isLoggedIn() { return !!this._token(); },

  async createOrder(items) {
    return this._req('/orders', {
      method: 'POST',
      body: JSON.stringify({ items: items.map(i => ({ productId: i.id, quantity: i.quantity })) }),
    });
  },

  async getMyOrders() { return this._req('/orders'); },
};
