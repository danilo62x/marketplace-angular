import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the public shell
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (seller / admin, guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'produtos', loadComponent: () => import('./pages/app/my-products.component').then((m) => m.MyProductsPageComponent) },
      { path: 'pedidos', loadComponent: () => import('./pages/app/orders.component').then((m) => m.OrdersPageComponent) },
      { path: 'vendedores', loadComponent: () => import('./pages/app/sellers.component').then((m) => m.SellersPageComponent) },
      { path: 'repasses', loadComponent: () => import('./pages/app/payouts.component').then((m) => m.PayoutsPageComponent) },
      { path: 'avaliacoes', loadComponent: () => import('./pages/app/reviews.component').then((m) => m.ReviewsPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public storefront (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'produtos', loadComponent: () => import('./pages/public/products.component').then((m) => m.ProductsPageComponent) },
      { path: 'produtos/:slug', loadComponent: () => import('./pages/public/product-detail.component').then((m) => m.ProductDetailPageComponent) },
      { path: 'lojas', loadComponent: () => import('./pages/public/stores.component').then((m) => m.StoresPageComponent) },
      { path: 'lojas/:slug', loadComponent: () => import('./pages/public/store-detail.component').then((m) => m.StoreDetailPageComponent) },
      { path: 'carrinho', loadComponent: () => import('./pages/public/cart.component').then((m) => m.CartPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
    ],
  },

  { path: '**', loadComponent: () => import('./pages/not-found.component').then((m) => m.NotFoundPageComponent) },
];
