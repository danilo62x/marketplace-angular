import { Injectable, computed, effect, signal } from '@angular/core';

// ---------------------------------------------------------------------------
// Multi-store cart. Each line carries the store it belongs to so the cart can
// be presented grouped by store, with a subtotal per store (marketplace UX).
// ---------------------------------------------------------------------------

export interface CartItem {
  /** unique line id == productId (one line per product) */
  id: number;
  productId: number;
  storeId: number;
  storeName: string;
  slug: string;
  name: string;
  price: number;
  photo: string;
  qty: number;
  stock: number;
}

export interface CartStoreGroup {
  storeId: number;
  storeName: string;
  items: CartItem[];
  subtotal: number;
  count: number;
}

const STORAGE_KEY = 'mk-cart';

function loadPersisted(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { items?: CartItem[] }; items?: CartItem[] };
      return parsed.state?.items ?? parsed.items ?? [];
    }
  } catch {}
  return [];
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(loadPersisted());

  readonly count = computed(() => this.items().reduce((sum, i) => sum + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, i) => sum + i.price * i.qty, 0));

  /** Items grouped by store with a subtotal per store. */
  readonly groups = computed<CartStoreGroup[]>(() => {
    const map = new Map<number, CartStoreGroup>();
    for (const item of this.items()) {
      const group =
        map.get(item.storeId) ??
        { storeId: item.storeId, storeName: item.storeName, items: [], subtotal: 0, count: 0 };
      group.items.push(item);
      group.subtotal += item.price * item.qty;
      group.count += item.qty;
      map.set(item.storeId, group);
    }
    return [...map.values()];
  });

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: this.items() }));
      } catch {}
    });
  }

  addItem(item: Omit<CartItem, 'id' | 'qty'>, qty = 1) {
    const existing = this.items().find((i) => i.productId === item.productId);
    if (existing) {
      const next = Math.min(existing.stock, existing.qty + qty);
      this.items.update((arr) => arr.map((i) => (i.productId === item.productId ? { ...i, qty: next } : i)));
    } else {
      this.items.update((arr) => [...arr, { ...item, id: item.productId, qty: Math.min(item.stock, qty) }]);
    }
  }

  removeItem(id: number) {
    this.items.update((arr) => arr.filter((i) => i.id !== id));
  }

  setQty(id: number, qty: number) {
    this.items.update((arr) =>
      arr.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) } : i))
    );
  }

  increment(id: number) {
    const item = this.items().find((i) => i.id === id);
    if (item) this.setQty(id, item.qty + 1);
  }

  decrement(id: number) {
    const item = this.items().find((i) => i.id === id);
    if (item) this.setQty(id, item.qty - 1);
  }

  clear() {
    this.items.set([]);
  }

  clearStore(storeId: number) {
    this.items.update((arr) => arr.filter((i) => i.storeId !== storeId));
  }
}
