import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { selectIsAuthenticated } from '../../../state/auth/store/auth.selectors';
import { UserAction } from '../../../state/user/store/user.actions';
import { selectUserOrders, selectSelectedOrder } from '../../../state/user/store/user.selectors';
import { RouterModule } from '@angular/router';
import { AccountSidenavComponent } from '../account-sidenav/account-sidenav.component';

@Component({
  standalone: true,
  selector: 'app-account-orders',
  imports: [CommonModule, RouterModule, AccountSidenavComponent],
  templateUrl: './account-orders.component.html',
  styleUrls: ['./account-orders.component.css'],
})
export class AccountOrdersComponent implements OnInit {
  private store = inject(Store);
  orders$ = this.store.select(selectUserOrders as any);
  isAuthenticated$ = this.store.select(selectIsAuthenticated as any);
  selectedOrder$ = this.store.select(selectSelectedOrder as any);
  showModal = false;

  ngOnInit(): void {
    this.isAuthenticated$.subscribe((ok) => {
      if (ok) this.store.dispatch(UserAction.loadOrders());
    });
  }

  openOrder(id: string) {
    if (!id) return;
    this.store.dispatch(UserAction.loadOrder({ id }));
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  print() {
    try {
      window.print();
    } catch (e) {
      // noop in environments without window
    }
  }
}
