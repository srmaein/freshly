/* cart.js — localStorage-backed cart */

const Cart = (() => {
  const KEY = 'freshly_cart';
  const _listeners = [];

  const _load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const _save = items => { localStorage.setItem(KEY, JSON.stringify(items)); _emit(); };
  const _emit = () => { const s = Cart.summary(); _listeners.forEach(fn => fn(s)); };

  return {
    onChange(fn) { _listeners.push(fn); fn(this.summary()); },
    items() { return _load(); },

    add(product, qty = 1) {
      const items = _load();
      const idx = items.findIndex(i => i.id === product.id);
      if (idx > -1) { items[idx].quantity += qty; }
      else items.push({
        id:       product.id,
        name:     product.name,
        price:    product.price,
        emoji:    product.imageUrl || product.emoji || '🛒',
        unit:     product.unit || 'each',
        quantity: qty,
      });
      _save(items);
    },

    remove(id) { _save(_load().filter(i => i.id !== id)); },

    setQty(id, qty) {
      if (qty < 1) return this.remove(id);
      const items = _load();
      const idx = items.findIndex(i => i.id === id);
      if (idx > -1) { items[idx].quantity = qty; _save(items); }
    },

    clear() { _save([]); },
    count() { return _load().reduce((s, i) => s + i.quantity, 0); },
    total() { return _load().reduce((s, i) => s + Number(i.price) * i.quantity, 0); },

    summary() {
      const items = _load();
      return {
        items,
        count: items.reduce((s, i) => s + i.quantity, 0),
        total: items.reduce((s, i) => s + Number(i.price) * i.quantity, 0),
      };
    },
  };
})();
