import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { DevIndexComponent } from './dev/dev-index.component';
import { DevAuthComponent } from './dev/dev-auth.component';
import { DevProductsComponent } from './dev/dev-products.component';
import { DevProductRatingComponent } from './dev/dev-product-rating.component';
import { AppPlaceholderComponent } from './app-placeholder.component';
import { AppLandingComponent } from './app-landing.component';
import { LoginPageComponent } from './components/auth/login-page/login-page.component';
import { ProductsPageComponent } from './components/products/products-page/products-page.component';
import { ProductRatingPageComponent } from './components/products/product-rating-page/product-rating-page.component';
import { AuthGuard } from './state/auth/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'dev', component: DevIndexComponent },
  { path: 'dev/auth', component: DevAuthComponent },
  { path: 'dev/products', component: DevProductsComponent },
  { path: 'dev/products/:id/rating', component: DevProductRatingComponent },
  // { path: 'app', component: AppPlaceholderComponent },
  // { path: '**', redirectTo: '' },
  {
    path: 'app',
    component: AppPlaceholderComponent,
    children: [
      { path: '', component: AppLandingComponent },
      { path: 'login', component: LoginPageComponent },
      {
        path: 'shop',
        loadChildren: () => import('./shop/shop.module').then((m) => m.ShopModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'account',
        loadChildren: () => import('./account/account.module').then((m) => m.AccountModule),
        canActivate: [AuthGuard],
      },
      { path: 'shop/rating', component: ProductRatingPageComponent, canActivate: [AuthGuard] },
      {
        path: 'admin',
        loadChildren: () => import('./admin/admin.module').then((m) => m.AdminModule),
        canActivate: [AuthGuard],
      },
      // admin dashboard (read-only)
      // { path: '', redirectTo: 'shop/products', pathMatch: 'full' }
    ],
  },
  // top-level admin route removed; admin dashboard now available under /app/admin/dashboard
  // redirect legacy /admin/dashboard to the nested admin route under /app
  { path: 'admin/dashboard', redirectTo: '/app/admin/dashboard', pathMatch: 'full' },
];
