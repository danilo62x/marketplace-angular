import { Injectable, effect, signal } from '@angular/core';
import { CATEGORIES, ORDERS, PAYOUTS, PRODUCTS, REVIEWS, STORES } from '@app/data/mock';
import type {
  Category,
  Order,
  OrderStatus,
  Payout,
  Product,
  Review,
  SellerStatus,
  Store,
} from '@app/data/types';

const ORDER_FLOW: OrderStatus[] = ['pago', 'enviado', 'entregue'];
const STORAGE_KEY = 'mk-shop';

interface ShopSnapshot {
  stores: Store[];
  categories: Category[];
  products: Product[];
  orders: Order[];
  reviews: Review[];
  payouts: Payout[];
}

let seq = 5000;
const nextId = () => ++seq;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function defaults(): ShopSnapshot {
  return {
    stores: STORES,
    categories: CATEGORIES,
    products: PRODUCTS,
    orders: ORDERS,
    reviews: REVIEWS,
    payouts: PAYOUTS,
  };
}

function loadPersisted(): ShopSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<ShopSnapshot> } & Partial<ShopSnapshot>;
      const src = parsed.state ?? parsed;
      const d = defaults();
      return {
        stores: src.stores ?? d.stores,
        categories: src.categories ?? d.categories,
        products: src.products ?? d.products,
        orders: src.orders ?? d.orders,
        reviews: src.reviews ?? d.reviews,
        payouts: src.payouts ?? d.payouts,
      };
    }
  } catch {}
  return defaults();
}

@Injectable({ providedIn: 'root' })
export class ShopService {
  private initial = loadPersisted();

  readonly stores = signal<Store[]>(this.initial.stores);
  readonly categories = signal<Category[]>(this.initial.categories);
  readonly products = signal<Product[]>(this.initial.products);
  readonly orders = signal<Order[]>(this.initial.orders);
  readonly reviews = signal<Review[]>(this.initial.reviews);
  readonly payouts = signal<Payout[]>(this.initial.payouts);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            stores: this.stores(),
            categories: this.categories(),
            products: this.products(),
            orders: this.orders(),
            reviews: this.reviews(),
            payouts: this.payouts(),
          })
        );
      } catch {}
    });
  }

  // Products (seller)
  addProduct(p: Omit<Product, 'id' | 'slug' | 'rating' | 'reviewsCount' | 'sales'>): Product {
    const id = nextId();
    const product: Product = {
      ...p,
      id,
      slug: `${slugify(p.name)}-${id}`,
      rating: 0,
      reviewsCount: 0,
      sales: 0,
    };
    this.products.update((arr) => [product, ...arr]);
    return product;
  }

  updateProduct(id: number, patch: Partial<Product>) {
    this.products.update((arr) => arr.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  removeProduct(id: number) {
    this.products.update((arr) => arr.filter((p) => p.id !== id));
  }

  // Orders
  advanceOrderStatus(id: string) {
    this.orders.update((arr) =>
      arr.map((o) => {
        if (o.id !== id) return o;
        const idx = ORDER_FLOW.indexOf(o.status);
        const next = ORDER_FLOW[Math.min(idx + 1, ORDER_FLOW.length - 1)];
        return { ...o, status: next };
      })
    );
  }

  // Sellers (admin)
  approveSeller(storeId: number) {
    this.stores.update((arr) =>
      arr.map((s) => (s.id === storeId ? { ...s, status: 'ativo' as SellerStatus } : s))
    );
  }

  suspendSeller(storeId: number) {
    this.stores.update((arr) =>
      arr.map((s) => (s.id === storeId ? { ...s, status: 'suspenso' as SellerStatus } : s))
    );
  }

  setCommission(storeId: number, commission: number) {
    this.stores.update((arr) => arr.map((s) => (s.id === storeId ? { ...s, commission } : s)));
  }

  // Reviews
  replyReview(reviewId: number, reply: string) {
    this.reviews.update((arr) => arr.map((r) => (r.id === reviewId ? { ...r, reply } : r)));
  }

  reset() {
    const d = defaults();
    this.stores.set(d.stores);
    this.categories.set(d.categories);
    this.products.set(d.products);
    this.orders.set(d.orders);
    this.reviews.set(d.reviews);
    this.payouts.set(d.payouts);
  }
}
