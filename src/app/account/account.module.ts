import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../state/auth/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'profile', pathMatch: 'full' },
  {
    path: 'profile',
    loadComponent: () =>
      import('../components/account/account-profile/account-profile.component').then(
        (m) => m.AccountProfileComponent,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'orders',
    loadComponent: () =>
      import('../components/account/account-orders/account-orders.component').then(
        (m) => m.AccountOrdersComponent,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'orders/:id',
    loadComponent: () =>
      import('../components/account/order-detail/order-detail.component').then(
        (m) => m.OrderDetailComponent,
      ),
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AccountModule {}
