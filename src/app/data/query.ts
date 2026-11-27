import type { Order, OrderStatus, Payout, Product, Review, Store } from './types'
import { CATEGORIES, STORES } from './mock'

// ---------------------------------------------------------------------------
// Product filtering / search
// ---------------------------------------------------------------------------

export interface ProductFilters {
  query?: string
  categoryId?: number | null
  storeId?: number | null
  minPrice?: number | null
  maxPrice?: number | null
  /** minimum rating, e.g. 4 = 4 stars & up */
  minRating?: number | null
}

export type ProductSort = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'sales' | 'newest'

export function searchProducts(list: Product[], query: string): Product[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      storeName(p.storeId).toLowerCase().includes(q)
  )
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  let out = list
  if (f.query) out = searchProducts(out, f.query)
  if (f.categoryId) out = out.filter((p) => p.categoryId === f.categoryId)
  if (f.storeId) out = out.filter((p) => p.storeId === f.storeId)
  if (f.minPrice != null) out = out.filter((p) => p.price >= f.minPrice!)
  if (f.maxPrice != null) out = out.filter((p) => p.price <= f.maxPrice!)
  if (f.minRating != null) out = out.filter((p) => p.rating >= f.minRating!)
  return out
}

export function sortProducts(list: Product[], sort: ProductSort): Product[] {
  const out = [...list]
  switch (sort) {
    case 'price-asc':
      return out.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return out.sort((a, b) => b.price - a.price)
    case 'rating':
      return out.sort((a, b) => b.rating - a.rating)
    case 'sales':
      return out.sort((a, b) => b.sales - a.sales)
    case 'newest':
      return out.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id)
    default:
      return out
  }
}

export function productBySlug(list: Product[], slug: string): Product | undefined {
  return list.find((p) => p.slug === slug)
}

/** Related products: same category, different product, capped. */
export function relatedProducts(list: Product[], product: Product, limit = 4): Product[] {
  return list
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, limit)
}

export function featuredProducts(list: Product[], limit = 8): Product[] {
  return list.filter((p) => p.featured).slice(0, limit)
}

// ---------------------------------------------------------------------------
// Stores
// ---------------------------------------------------------------------------

export function storeBySlug(slug: string): Store | undefined {
  return STORES.find((s) => s.slug === slug)
}

export function storeById(id: number): Store | undefined {
  return STORES.find((s) => s.id === id)
}

export function storeName(id: number): string {
  return STORES.find((s) => s.id === id)?.name ?? '—'
}

/** Products belonging to a given store. */
export function productsByStore(list: Product[], storeId: number): Product[] {
  return list.filter((p) => p.storeId === storeId)
}

/** Featured / top-rated active stores for the storefront. */
export function featuredStores(limit = 6): Store[] {
  return STORES.filter((s) => s.status === 'ativo')
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit)
}

export function categoryName(id: number): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? '—'
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export interface OrderFilters {
  query?: string
  status?: OrderStatus | ''
  /** ISO date lower bound (inclusive) */
  from?: string
  /** ISO date upper bound (inclusive) */
  to?: string
}

export function filterOrders(list: Order[], f: OrderFilters): Order[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((o) => o.id.toLowerCase().includes(q) || o.buyer.toLowerCase().includes(q))
  }
  if (f.status) out = out.filter((o) => o.status === f.status)
  if (f.from) out = out.filter((o) => o.date >= f.from!)
  if (f.to) out = out.filter((o) => o.date <= f.to!)
  return out
}

export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}

export function totalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize))
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export function reviewsByProduct(list: Review[], productId: number): Review[] {
  return list.filter((r) => r.productId === productId)
}

export function reviewsByStore(list: Review[], storeId: number): Review[] {
  return list.filter((r) => r.storeId === storeId)
}

// ---------------------------------------------------------------------------
// Dashboard metrics — the marketplace-wide financial picture
// ---------------------------------------------------------------------------

export interface DashboardMetrics {
  /** gross merchandise value across all orders */
  sales: number
  /** marketplace commission earned */
  commission: number
  /** number of orders */
  orders: number
  /** amount still owed to sellers (pending payouts) */
  toPayout: number
}

export function computeMetrics(orders: Order[], payouts: Payout[]): DashboardMetrics {
  return {
    sales: orders.reduce((s, o) => s + o.total, 0),
    commission: orders.reduce((s, o) => s + o.commission, 0),
    orders: orders.length,
    toPayout: payouts.filter((p) => p.status === 'pendente').reduce((s, p) => s + p.amount, 0),
  }
}

export interface RankedStore {
  store: Store
  revenue: number
  units: number
}

/** Top stores by revenue derived from order items. */
export function topStores(orders: Order[], limit = 5): RankedStore[] {
  const map = new Map<number, { revenue: number; units: number }>()
  for (const o of orders) {
    for (const it of o.items) {
      const cur = map.get(it.storeId) ?? { revenue: 0, units: 0 }
      cur.revenue += it.price * it.qty
      cur.units += it.qty
      map.set(it.storeId, cur)
    }
  }
  return [...map.entries()]
    .map(([storeId, v]) => ({ store: storeById(storeId)!, revenue: v.revenue, units: v.units }))
    .filter((r) => r.store)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
}

export interface RankedProduct {
  productId: number
  name: string
  revenue: number
  units: number
}

/** Top products by revenue derived from order items. */
export function topProducts(orders: Order[], limit = 5): RankedProduct[] {
  const map = new Map<number, RankedProduct>()
  for (const o of orders) {
    for (const it of o.items) {
      const cur = map.get(it.productId) ?? { productId: it.productId, name: it.name, revenue: 0, units: 0 }
      cur.revenue += it.price * it.qty
      cur.units += it.qty
      map.set(it.productId, cur)
    }
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit)
}

/** Net payout owed per active seller (pending only). */
export function payoutsBySeller(payouts: Payout[]): Payout[] {
  return [...payouts].sort((a, b) => b.amount - a.amount)
}
