import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../state/auth/guards/auth.guard';
import { CheckoutGuard } from '../state/cart/guards/checkout.guard';

const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  {
    path: 'products',
    loadComponent: () =>
      import('../components/products/products-page/products-page.component').then(
        (m) => m.ProductsPageComponent,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'products/:id',
    loadComponent: () =>
      import('../components/products/product-details/product-details.component').then(
        (m) => m.ProductDetailsComponent,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('../components/cart/cart-page/cart-page.component').then((m) => m.CartPageComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'wishlist',
    loadComponent: () =>
      import('../components/wishlist/wishlist-page/wishlist-page.component').then(
        (m) => m.WishlistPageComponent,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('../components/checkout/checkout-shell/checkout-shell.component').then(
        (m) => m.CheckoutShellComponent,
      ),
    canActivate: [AuthGuard, CheckoutGuard],
  },
  {
    path: 'rating',
    loadComponent: () =>
      import('../components/products/product-rating-page/product-rating-page.component').then(
        (m) => m.ProductRatingPageComponent,
      ),
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ShopModule {}
