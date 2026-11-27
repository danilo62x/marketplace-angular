import type {
  Category,
  Order,
  OrderItem,
  Payout,
  PeriodSeries,
  Product,
  Review,
  Store,
} from './types'

// ---------------------------------------------------------------------------
// Image helpers — Curated Unsplash sets (IDs verificados). Determinístico.
// ---------------------------------------------------------------------------

// produtos variados: eletrônicos, moda, acessórios, casa
const IMG_PRODUCTS = [
  '1523275335684-37898b6baf30', '1491553895911-0055eca6402d', '1542291026-7eec264c27ff',
  '1585386959984-a4155224a1ad', '1560769629-975ec94e6a86', '1608231387042-66d1773070a5',
  '1441986300917-64674bd600d8', '1526170375885-4d8ecf77b99f', '1572635196237-14b3f281503f',
  '1503341504253-dff4815485f1', '1504204267155-aaad8e81290d',
]
const IMG_PEOPLE = [
  '1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d',
  '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2',
]
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`
}

export function storeLogo(slug: string): string {
  return unsplash(IMG_PEOPLE[imgHash(`mklogo-${slug}`) % IMG_PEOPLE.length], 160, 160)
}
export function storeBanner(slug: string): string {
  return unsplash(IMG_PRODUCTS[imgHash(`mkbanner-${slug}`) % IMG_PRODUCTS.length], 1200, 360)
}
/** Several photos for a product gallery (determinístico por seed + índice). */
export function productImages(seed: string, count = 4): string[] {
  return Array.from({ length: count }, (_, i) =>
    unsplash(IMG_PRODUCTS[imgHash(`${seed}-${i}`) % IMG_PRODUCTS.length], 800, 800)
  )
}
function avatar(seed: string): string {
  return unsplash(IMG_PEOPLE[imgHash(`mkuser-${seed}`) % IMG_PEOPLE.length], 80, 80)
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const CATEGORIES: Category[] = [
  { id: 1, slug: 'eletronicos', name: 'Eletrônicos', icon: 'zap' },
  { id: 2, slug: 'moda', name: 'Moda', icon: 'shopping-bag' },
  { id: 3, slug: 'casa', name: 'Casa & Decoração', icon: 'store' },
  { id: 4, slug: 'beleza', name: 'Beleza', icon: 'star' },
  { id: 5, slug: 'esportes', name: 'Esportes', icon: 'activity' },
  { id: 6, slug: 'livros', name: 'Livros', icon: 'file-text' },
  { id: 7, slug: 'brinquedos', name: 'Brinquedos', icon: 'package' },
  { id: 8, slug: 'pet', name: 'Pet Shop', icon: 'heart' },
]

// ---------------------------------------------------------------------------
// Stores / sellers
// ---------------------------------------------------------------------------

interface StoreSeed {
  slug: string
  name: string
  owner: string
  tagline: string
  location: string
  rating: number
  status: Store['status']
  commission: number
}

const STORE_SEEDS: StoreSeed[] = [
  { slug: 'techno-hub', name: 'TechnoHub', owner: 'Rafael Lima', tagline: 'Gadgets e eletrônicos premium', location: 'São Paulo, SP', rating: 4.8, status: 'ativo', commission: 12 },
  { slug: 'moda-viva', name: 'Moda Viva', owner: 'Camila Souza', tagline: 'Tendências que vestem você', location: 'Rio de Janeiro, RJ', rating: 4.6, status: 'ativo', commission: 15 },
  { slug: 'casa-bela', name: 'Casa Bela', owner: 'Patrícia Gomes', tagline: 'Decoração para todos os cantos', location: 'Belo Horizonte, MG', rating: 4.7, status: 'ativo', commission: 14 },
  { slug: 'glow-beauty', name: 'Glow Beauty', owner: 'Larissa Nunes', tagline: 'Beleza que brilha', location: 'Curitiba, PR', rating: 4.9, status: 'ativo', commission: 18 },
  { slug: 'pro-sport', name: 'Pro Sport', owner: 'Diego Martins', tagline: 'Equipamentos para atletas', location: 'Porto Alegre, RS', rating: 4.5, status: 'ativo', commission: 13 },
  { slug: 'livraria-saber', name: 'Livraria Saber', owner: 'Bruno Carvalho', tagline: 'Histórias para todas as idades', location: 'Salvador, BA', rating: 4.8, status: 'ativo', commission: 10 },
  { slug: 'mundo-kids', name: 'Mundo Kids', owner: 'Fernanda Reis', tagline: 'Diversão garantida', location: 'Recife, PE', rating: 4.4, status: 'ativo', commission: 16 },
  { slug: 'amigo-pet', name: 'Amigo Pet', owner: 'Gustavo Pereira', tagline: 'Tudo para seu melhor amigo', location: 'Fortaleza, CE', rating: 4.7, status: 'ativo', commission: 14 },
  { slug: 'nova-loja', name: 'Nova Loja', owner: 'Helena Castro', tagline: 'Aguardando aprovação', location: 'Campinas, SP', rating: 0, status: 'pendente', commission: 15 },
  { slug: 'gadget-express', name: 'Gadget Express', owner: 'Marcos Antunes', tagline: 'Conta suspensa por análise', location: 'Brasília, DF', rating: 3.9, status: 'suspenso', commission: 15 },
]

export const STORES: Store[] = STORE_SEEDS.map((s, i) => ({
  id: i + 1,
  slug: s.slug,
  name: s.name,
  owner: s.owner,
  email: `${s.slug.replace(/-/g, '.')}@market.com`,
  logo: storeLogo(s.slug),
  banner: storeBanner(s.slug),
  tagline: s.tagline,
  description: `${s.name} é uma loja parceira do marketplace, oferecendo produtos selecionados com atendimento dedicado e envio rápido para todo o Brasil.`,
  location: s.location,
  rating: s.rating,
  reviewsCount: s.status === 'ativo' ? 40 + i * 17 : s.status === 'suspenso' ? 22 : 0,
  productCount: 0, // filled after products are built
  sales: 0, // filled after products are built
  status: s.status,
  commission: s.commission,
  joinedAt: `2024-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
}))

// ---------------------------------------------------------------------------
// Products — ~50 spread across active stores and categories
// ---------------------------------------------------------------------------

interface ProductSeed {
  name: string
  storeSlug: string
  categorySlug: string
  price: number
  priceOld?: number
}

const PRODUCT_SEEDS: ProductSeed[] = [
  // TechnoHub — eletronicos
  { name: 'Fone Bluetooth NoiseX', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 349.9, priceOld: 449.9 },
  { name: 'Smartwatch Pulse 5', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 799 },
  { name: 'Caixa de Som Vibe 360', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 259.9 },
  { name: 'Carregador Turbo 65W', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 129.9, priceOld: 159.9 },
  { name: 'Webcam Ultra HD Pro', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 399 },
  { name: 'Teclado Mecânico RGB', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 489.9 },
  { name: 'Mouse Gamer Precision', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 219.9 },
  // Moda Viva — moda
  { name: 'Jaqueta Jeans Urban', storeSlug: 'moda-viva', categorySlug: 'moda', price: 229.9, priceOld: 299.9 },
  { name: 'Tênis Casual Stride', storeSlug: 'moda-viva', categorySlug: 'moda', price: 319.9 },
  { name: 'Camiseta Premium Cotton', storeSlug: 'moda-viva', categorySlug: 'moda', price: 89.9 },
  { name: 'Bolsa Tote Minimal', storeSlug: 'moda-viva', categorySlug: 'moda', price: 199.9 },
  { name: 'Óculos de Sol Aurora', storeSlug: 'moda-viva', categorySlug: 'moda', price: 159.9, priceOld: 219.9 },
  { name: 'Relógio Clássico Steel', storeSlug: 'moda-viva', categorySlug: 'moda', price: 449 },
  // Casa Bela — casa
  { name: 'Luminária de Mesa Nórdica', storeSlug: 'casa-bela', categorySlug: 'casa', price: 179.9 },
  { name: 'Jogo de Panelas Inox 5pç', storeSlug: 'casa-bela', categorySlug: 'casa', price: 539.9, priceOld: 699.9 },
  { name: 'Almofada Decorativa Soft', storeSlug: 'casa-bela', categorySlug: 'casa', price: 69.9 },
  { name: 'Tapete Geométrico 1,5m', storeSlug: 'casa-bela', categorySlug: 'casa', price: 289.9 },
  { name: 'Vaso Cerâmico Artesanal', storeSlug: 'casa-bela', categorySlug: 'casa', price: 119.9 },
  { name: 'Cortina Blackout Premium', storeSlug: 'casa-bela', categorySlug: 'casa', price: 249.9 },
  // Glow Beauty — beleza
  { name: 'Sérum Vitamina C 30ml', storeSlug: 'glow-beauty', categorySlug: 'beleza', price: 149.9 },
  { name: 'Kit Skincare Completo', storeSlug: 'glow-beauty', categorySlug: 'beleza', price: 329.9, priceOld: 429.9 },
  { name: 'Batom Matte Long-Lasting', storeSlug: 'glow-beauty', categorySlug: 'beleza', price: 59.9 },
  { name: 'Paleta de Sombras Sunset', storeSlug: 'glow-beauty', categorySlug: 'beleza', price: 129.9 },
  { name: 'Secador Íon Pro 2200W', storeSlug: 'glow-beauty', categorySlug: 'beleza', price: 379.9 },
  // Pro Sport — esportes
  { name: 'Tênis de Corrida AeroRun', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 459.9, priceOld: 559.9 },
  { name: 'Kit Halteres Ajustáveis', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 699 },
  { name: 'Bola de Futebol Match', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 149.9 },
  { name: 'Garrafa Térmica 1L', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 89.9 },
  { name: 'Tapete de Yoga Eco', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 119.9 },
  { name: 'Mochila Esportiva Trail', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 219.9 },
  // Livraria Saber — livros
  { name: 'O Jardim Secreto da Mente', storeSlug: 'livraria-saber', categorySlug: 'livros', price: 64.9 },
  { name: 'Algoritmos para Curiosos', storeSlug: 'livraria-saber', categorySlug: 'livros', price: 89.9 },
  { name: 'Box Trilogia Fantasia', storeSlug: 'livraria-saber', categorySlug: 'livros', price: 149.9, priceOld: 199.9 },
  { name: 'Histórias da Meia-Noite', storeSlug: 'livraria-saber', categorySlug: 'livros', price: 49.9 },
  { name: 'Cozinha Sem Fronteiras', storeSlug: 'livraria-saber', categorySlug: 'livros', price: 99.9 },
  // Mundo Kids — brinquedos
  { name: 'Blocos de Montar 500pç', storeSlug: 'mundo-kids', categorySlug: 'brinquedos', price: 199.9 },
  { name: 'Quebra-Cabeça 1000pç', storeSlug: 'mundo-kids', categorySlug: 'brinquedos', price: 79.9 },
  { name: 'Carrinho Controle Remoto', storeSlug: 'mundo-kids', categorySlug: 'brinquedos', price: 159.9, priceOld: 199.9 },
  { name: 'Pelúcia Urso Gigante', storeSlug: 'mundo-kids', categorySlug: 'brinquedos', price: 129.9 },
  { name: 'Jogo de Tabuleiro Aventura', storeSlug: 'mundo-kids', categorySlug: 'brinquedos', price: 109.9 },
  // Amigo Pet — pet
  { name: 'Ração Premium Cães 10kg', storeSlug: 'amigo-pet', categorySlug: 'pet', price: 189.9 },
  { name: 'Caminha Pet Confort', storeSlug: 'amigo-pet', categorySlug: 'pet', price: 149.9 },
  { name: 'Kit Brinquedos para Gatos', storeSlug: 'amigo-pet', categorySlug: 'pet', price: 69.9 },
  { name: 'Coleira Ajustável LED', storeSlug: 'amigo-pet', categorySlug: 'pet', price: 49.9 },
  { name: 'Arranhador Torre 3 Andares', storeSlug: 'amigo-pet', categorySlug: 'pet', price: 239.9, priceOld: 289.9 },
  // Cross-category extras to enrich filters
  { name: 'Tablet Slim 10"', storeSlug: 'techno-hub', categorySlug: 'eletronicos', price: 1299, priceOld: 1499 },
  { name: 'Vestido Floral Verão', storeSlug: 'moda-viva', categorySlug: 'moda', price: 179.9 },
  { name: 'Difusor de Aromas Smart', storeSlug: 'casa-bela', categorySlug: 'casa', price: 159.9 },
  { name: 'Esteira de Treino Fold', storeSlug: 'pro-sport', categorySlug: 'esportes', price: 1899, priceOld: 2199 },
  { name: 'Perfume Floral Essence', storeSlug: 'glow-beauty', categorySlug: 'beleza', price: 219.9 },
]

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const storeBySlugMap = new Map(STORES.map((s) => [s.slug, s]))
const categoryBySlugMap = new Map(CATEGORIES.map((c) => [c.slug, c]))

export const PRODUCTS: Product[] = PRODUCT_SEEDS.map((p, i) => {
  const store = storeBySlugMap.get(p.storeSlug)!
  const category = categoryBySlugMap.get(p.categorySlug)!
  const slug = slugify(p.name)
  const rating = Number((4 + ((i * 7) % 11) / 10).toFixed(1))
  return {
    id: i + 1,
    slug,
    name: p.name,
    description: `${p.name} — produto vendido por ${store.name}. Qualidade garantida, com nota fiscal e envio para todo o Brasil. Aproveite as condições especiais do marketplace.`,
    storeId: store.id,
    categoryId: category.id,
    price: p.price,
    priceOld: p.priceOld,
    stock: 5 + ((i * 13) % 60),
    photo: slug,
    rating,
    reviewsCount: 8 + ((i * 5) % 40),
    sales: 20 + ((i * 37) % 480),
    isNew: i % 9 === 0,
    featured: i % 4 === 0,
  }
})

// Backfill denormalized store counters from products.
for (const store of STORES) {
  const owned = PRODUCTS.filter((p) => p.storeId === store.id)
  store.productCount = owned.length
  store.sales = owned.reduce((sum, p) => sum + p.sales, 0)
}

// ---------------------------------------------------------------------------
// Orders — ~30, items grouped by store, with commission + payout computed
// ---------------------------------------------------------------------------

const BUYERS = [
  'Ana Beatriz', 'Carlos Eduardo', 'Mariana Lopes', 'João Pedro', 'Beatriz Rocha',
  'Lucas Almeida', 'Sofia Mendes', 'Pedro Henrique', 'Júlia Ferreira', 'Thiago Barros',
  'Letícia Cardoso', 'Rodrigo Dias', 'Carolina Pinto', 'Felipe Moraes', 'Isabela Cruz',
]
const ORDER_STATUSES: Order['status'][] = ['pago', 'enviado', 'entregue']

const sellableProducts = PRODUCTS.filter((p) => {
  const store = STORES.find((s) => s.id === p.storeId)!
  return store.status === 'ativo'
})

function commissionFor(storeId: number): number {
  return (STORES.find((s) => s.id === storeId)?.commission ?? 15) / 100
}

export const ORDERS: Order[] = Array.from({ length: 30 }, (_, i) => {
  // 1–3 items, possibly from different stores (multi-store orders).
  const itemCount = 1 + ((i * 3) % 3)
  const items: OrderItem[] = []
  for (let j = 0; j < itemCount; j++) {
    const product = sellableProducts[(i * 5 + j * 11) % sellableProducts.length]
    const qty = 1 + ((i + j) % 3)
    items.push({
      productId: product.id,
      storeId: product.storeId,
      name: product.name,
      price: product.price,
      qty,
      photo: product.photo,
    })
  }
  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0)
  const commission = items.reduce((sum, it) => sum + it.price * it.qty * commissionFor(it.storeId), 0)
  const storeIds = [...new Set(items.map((it) => it.storeId))]
  const day = ((i * 7) % 27) + 1
  const month = ((i * 3) % 5) + 1
  return {
    id: `MK-${String(2400 + i).padStart(4, '0')}`,
    buyer: BUYERS[i % BUYERS.length],
    buyerEmail: `${slugify(BUYERS[i % BUYERS.length])}@email.com`,
    items,
    storeIds,
    total: Number(total.toFixed(2)),
    commission: Number(commission.toFixed(2)),
    payout: Number((total - commission).toFixed(2)),
    status: ORDER_STATUSES[i % ORDER_STATUSES.length],
    date: `2025-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  }
})

// ---------------------------------------------------------------------------
// Reviews — ~40 across products / stores
// ---------------------------------------------------------------------------

const REVIEW_AUTHORS = BUYERS
const REVIEW_TEXTS = [
  'Produto excelente, chegou antes do prazo!',
  'Qualidade muito boa, recomendo a loja.',
  'Atendeu minhas expectativas, voltarei a comprar.',
  'Bom custo-benefício, embalagem caprichada.',
  'Entrega rápida e produto conforme descrito.',
  'Gostei bastante, só achei o frete um pouco caro.',
  'Superou as expectativas, nota máxima!',
  'Produto ok, mas demorou um pouco para chegar.',
]

export const REVIEWS: Review[] = Array.from({ length: 40 }, (_, i) => {
  const product = PRODUCTS[(i * 7) % PRODUCTS.length]
  const rating = 3 + ((i * 3) % 3) // 3..5
  return {
    id: i + 1,
    productId: product.id,
    storeId: product.storeId,
    author: REVIEW_AUTHORS[i % REVIEW_AUTHORS.length],
    rating,
    comment: REVIEW_TEXTS[i % REVIEW_TEXTS.length],
    date: `2025-0${((i % 5) + 1)}-${String(((i * 5) % 27) + 1).padStart(2, '0')}`,
    reply: i % 4 === 0 ? 'Obrigado pela avaliação! Ficamos felizes que tenha gostado. 💙' : undefined,
  }
})

export const REVIEW_AVATAR = avatar

// ---------------------------------------------------------------------------
// Payouts — aggregated per active seller
// ---------------------------------------------------------------------------

export const PAYOUTS: Payout[] = STORES.filter((s) => s.status === 'ativo').map((store, i) => {
  // Sum the seller's slice of every order they appear in.
  let sales = 0
  let commission = 0
  for (const order of ORDERS) {
    for (const it of order.items) {
      if (it.storeId === store.id) {
        const line = it.price * it.qty
        sales += line
        commission += line * (store.commission / 100)
      }
    }
  }
  const amount = sales - commission
  return {
    id: `PO-${String(100 + i).padStart(3, '0')}`,
    storeId: store.id,
    sales: Number(sales.toFixed(2)),
    commission: Number(commission.toFixed(2)),
    amount: Number(amount.toFixed(2)),
    status: i % 3 === 0 ? 'pago' : 'pendente',
    period: '2025-05',
    date: `2025-05-${String((i % 27) + 1).padStart(2, '0')}`,
  }
})

// ---------------------------------------------------------------------------
// Dashboard period series (sales / commission / orders over the last 7 months)
// ---------------------------------------------------------------------------

export const SALES_SERIES: PeriodSeries = {
  categories: ['Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai'],
  sales: [42000, 51000, 47800, 58200, 63400, 71000, 78600],
  commission: [5880, 7140, 6692, 8148, 8876, 9940, 11004],
  orders: [128, 156, 142, 178, 194, 221, 248],
}
