// ---------------------------------------------------------------------------
// Marketplace domain types. Products belong to stores (sellers); orders group
// their items by store; payouts and commission are computed per seller.
// ---------------------------------------------------------------------------

export type SellerStatus = 'ativo' | 'pendente' | 'suspenso'

export interface Store {
  id: number
  slug: string
  name: string
  /** Owner / seller display name. */
  owner: string
  email: string
  /** curated Unsplash logo url */
  logo: string
  /** curated Unsplash banner url */
  banner: string
  tagline: string
  description: string
  location: string
  rating: number
  reviewsCount: number
  /** number of products in this store (denormalized for cards) */
  productCount: number
  /** total units sold across the store */
  sales: number
  status: SellerStatus
  /** marketplace commission percentage applied to this seller, e.g. 12 = 12% */
  commission: number
  joinedAt: string
}

export interface Category {
  id: number
  slug: string
  name: string
  icon: string
}

export interface Product {
  id: number
  slug: string
  name: string
  description: string
  storeId: number
  categoryId: number
  price: number
  /** original price for showing a discount (optional) */
  priceOld?: number
  stock: number
  /** photo slug/seed; productImages() derives the curated Unsplash urls */
  photo: string
  rating: number
  reviewsCount: number
  /** units sold */
  sales: number
  isNew?: boolean
  featured?: boolean
}

export type OrderStatus = 'pago' | 'enviado' | 'entregue'

export interface OrderItem {
  productId: number
  storeId: number
  name: string
  price: number
  qty: number
  photo: string
}

export interface Order {
  id: string
  buyer: string
  buyerEmail: string
  /** items belong to potentially several stores */
  items: OrderItem[]
  /** distinct store ids present in this order */
  storeIds: number[]
  total: number
  /** marketplace commission charged on this order */
  commission: number
  /** amount owed back to the seller(s) = total - commission */
  payout: number
  status: OrderStatus
  date: string
}

export interface Review {
  id: number
  productId: number
  storeId: number
  author: string
  rating: number
  comment: string
  date: string
  /** seller reply, if any */
  reply?: string
}

export type PayoutStatus = 'pendente' | 'pago'

export interface Payout {
  id: string
  storeId: number
  /** gross sales in the period */
  sales: number
  /** commission withheld by the marketplace */
  commission: number
  /** net amount transferred / to transfer to the seller */
  amount: number
  status: PayoutStatus
  period: string
  date: string
}

export interface PeriodSeries {
  categories: string[]
  /** gross sales per period */
  sales: number[]
  /** marketplace commission per period */
  commission: number[]
  /** number of orders per period */
  orders: number[]
}
